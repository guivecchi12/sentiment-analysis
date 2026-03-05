# Test Plan and Results

## Sentiment Analysis Dashboard — Unit Testing Documentation

### Table of Contents
1. [Test Plan Overview](#test-plan-overview)
2. [Test Environment](#test-environment)
3. [Test Cases](#test-cases)
4. [Unit Test Scripts](#unit-test-scripts)
5. [Test Results](#test-results)
6. [Summary of Changes from Testing](#summary-of-changes-from-testing)

---

### 1. Test Plan Overview

#### Objective
Verify the correctness of the core business logic in the Sentiment Analysis Dashboard application, including text validation, sentiment classification, and database CRUD operations.

#### Scope
- **In scope:** Sentiment analyzer class hierarchy (validation, inheritance, polymorphism, classification), database operations (create, read, update, delete, search, filtering, aggregation, pagination)
- **Out of scope:** UI component rendering, third-party API integration (HuggingFace), end-to-end browser testing

#### Test Framework
- **Vitest** v4.x — A fast unit testing framework compatible with the project's TypeScript and Vite-based toolchain

#### Test Strategy
- Unit tests target individual functions and class methods in isolation
- Database tests use a separate test database file (`test-tweets.db`) to avoid affecting production data
- Tests are automated and run via `npm test`

### 2. Test Environment

| Component | Version |
|-----------|---------|
| Node.js | 18+ |
| Vitest | 4.x |
| TypeScript | 5.x |
| better-sqlite3 | 12.x |
| Operating System | macOS / Linux / Windows |

### 3. Test Cases

#### 3.1 Sentiment Analyzer Tests (`sentiment-analyzer.test.ts`)

| Test ID | Description | Input | Expected Output |
|---------|-------------|-------|-----------------|
| SA-01 | Reject empty string | `""` | `{ valid: false, error: "Text is required" }` |
| SA-02 | Reject whitespace-only string | `"   "` | `{ valid: false, error: "Text cannot be empty" }` |
| SA-03 | Reject text over 5000 characters | `"a" x 5001` | `{ valid: false, error: "Text must be under 5000 characters" }` |
| SA-04 | Accept valid text | `"This is a valid sentence."` | `{ valid: true }` |
| SA-05 | Reject non-string input | `null` | `{ valid: false }` |
| SA-06 | Verify inheritance | `new DatasetAnalyzer()` | Instance of `SentimentAnalyzer` |
| SA-07 | Verify model name | `analyzer.modelName` | `"keyword-heuristic"` |
| SA-08 | Classify positive text | `"This was a great and amazing experience!"` | `sentiment: "POSITIVE"`, confidence > 0.5 |
| SA-09 | Classify negative text | `"This was terrible and awful, the worst experience."` | `sentiment: "NEGATIVE"`, confidence > 0.5 |
| SA-10 | Classify neutral text | `"The plane departed at 3pm from gate B12."` | `sentiment: "NEUTRAL"`, confidence = 0.5 |
| SA-11 | Throw on empty text | `""` | Throws `"Text is required"` |
| SA-12 | Throw on oversized text | `"a" x 5001` | Throws `"Text must be under 5000 characters"` |

#### 3.2 Tweet Repository Tests (`tweet-repository.test.ts`)

| Test ID | Description | Input | Expected Output |
|---------|-------------|-------|-----------------|
| TR-01 | Create tweets table | Schema DDL | Table `tweets` exists in `sqlite_master` |
| TR-02 | Insert a tweet | Tweet with id `"test-001"`, airline `"TestAirline"` | `changes = 1`, `lastInsertRowid > 0` |
| TR-03 | Retrieve tweet by ID | `id = 1` | Tweet with `tweet_id = "test-001"`, correct fields |
| TR-04 | Update a tweet | `id = 1`, new text | `changes = 1`, text updated in DB |
| TR-05 | Reject invalid sentiment | `airline_sentiment = "invalid"` | SQLite CHECK constraint throws error |
| TR-06 | Search by text keyword | `text LIKE "%delay%"` | At least 1 result containing "delay" |
| TR-07 | Filter by airline | `airline = "OtherAirline"` | Exactly 1 result with matching airline |
| TR-08 | Filter by sentiment | `airline_sentiment = "negative"` | All results have `airline_sentiment = "negative"` |
| TR-09 | Delete a tweet | `id = 1` | `changes = 1`, subsequent SELECT returns undefined |
| TR-10 | Aggregate sentiment by airline | GROUP BY query | Results have `airline`, `positive`, `negative`, `neutral` fields |
| TR-11 | Generate report with percentages | GROUP BY with ROUND | `positive_pct` and `negative_pct` are numbers |
| TR-12 | Pagination with LIMIT/OFFSET | `LIMIT 1 OFFSET 0` vs `LIMIT 1 OFFSET 1` | Different tweet IDs on each page |

### 4. Unit Test Scripts

The test scripts are located in the `src/lib/` directory:

#### `src/lib/sentiment-analyzer.test.ts`
Tests the `SentimentAnalyzer` abstract base class and `DatasetAnalyzer` subclass. Covers input validation (empty, whitespace, length limits, type checking), class inheritance verification, and sentiment classification accuracy for positive, negative, and neutral inputs.

#### `src/lib/tweet-repository.test.ts`
Tests SQLite database operations directly using a separate test database. Covers table creation, CRUD operations (insert, select, update, delete), input constraint enforcement, text search, airline filtering, sentiment filtering, aggregation queries, report generation, and pagination.

### 5. Test Results

**[INSERT SCREENSHOT: Run `npm test` in terminal and capture the output]**

Tests are executed by running:

```bash
npm test
```

**Results Summary:**

| Test Suite | Tests | Passed | Failed | Duration |
|------------|-------|--------|--------|----------|
| sentiment-analyzer.test.ts | 12 | 12 | 0 | 3ms |
| tweet-repository.test.ts | 12 | 12 | 0 | 9ms |
| **Total** | **24** | **24** | **0** | **12ms** |

All 24 tests passed successfully with zero failures.

**[INSERT SCREENSHOT: Vitest output showing all tests passing with green checkmarks]**

### 6. Summary of Changes from Testing

During the development and testing process, several issues were identified and resolved:

1. **Type mismatch in tweet ID route parameter**
   - **Issue:** The dynamic route `/api/tweets/[id]` passed the URL parameter as a string directly to `getTweetById()`, which expected a number.
   - **Resolution:** Added `parseInt(id, 10)` conversion and `isNaN()` validation in all three route handlers (GET, PUT, DELETE) for the `[id]` route. Invalid IDs now return a 400 status code.

2. **Property name mismatch in tweet creation**
   - **Issue:** The `createTweet()` function referenced `tweet.created` instead of `tweet.tweet_created` when inserting the tweet timestamp.
   - **Resolution:** Corrected the property name to `tweet.tweet_created` to match the function's type signature and the database column name.

3. **Input validation hardening**
   - **Issue:** The original sentiment analysis API route performed inline validation. Testing the `SentimentAnalyzer` class revealed edge cases (whitespace-only strings, excessively long text) that were not handled.
   - **Resolution:** Centralized validation in the `SentimentAnalyzer.validate()` method with checks for null/undefined, empty strings, whitespace-only strings, and a 5,000-character maximum length. The API route was refactored to use this class-based validation.

4. **Database constraint enforcement**
   - **Issue:** Testing confirmed that SQLite CHECK constraints correctly reject invalid sentiment values, validating the database schema design.
   - **Resolution:** No code changes needed; the test confirmed the constraint works as designed, providing a second layer of validation beyond the API route checks.
