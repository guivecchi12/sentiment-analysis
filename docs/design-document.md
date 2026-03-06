# Design Document

## Sentiment Analysis Dashboard

### Table of Contents
1. [Application Overview](#application-overview)
2. [Class Diagram](#class-diagram)
3. [Design Diagram (System Architecture)](#design-diagram-system-architecture)
4. [Database Schema](#database-schema)
5. [API Route Design](#api-route-design)
6. [Component Hierarchy](#component-hierarchy)
7. [Design Patterns and Principles](#design-patterns-and-principles)

---

### 1. Application Overview

The Sentiment Analysis Dashboard is a full stack web application built with Next.js 15 that allows users to visualize airline sentiment data, manage tweet records through CRUD operations, generate reports, and perform live AI-powered sentiment analysis. The application uses SQLite for data persistence and the HuggingFace Inference API for machine learning-based text classification.

---

### 2. Class Diagram

The following class diagram shows the OOP class hierarchy used in the sentiment analysis module. The design demonstrates **inheritance**, **polymorphism** (both subclasses implement `analyze()` differently), and **encapsulation** (private fields with public getters).

> **To render:** Paste this Mermaid code into https://mermaid.live, draw.io (Extras > Edit Diagram), or any Mermaid-compatible tool and export as an image.

```mermaid
classDiagram
    class SentimentAnalyzer {
        <<abstract>>
        -_modelName: string
        -_maxRetries: number
        +modelName: string [getter]
        +maxRetries: number [getter]
        +validate(text: string): ValidationResult
        #normalizeSentiment(label: string): string
        +analyze(text: string): Promise~AnalysisResult~*
    }

    class HuggingFaceAnalyzer {
        -_apiUrl: string
        -_token: string
        -_retryDelay: number
        +constructor(token: string, retryDelay?: number)
        +analyze(text: string): Promise~AnalysisResult~
        -parseResult(result: array): AnalysisResult
    }

    class DatasetAnalyzer {
        -_positiveWords: Set~string~
        -_negativeWords: Set~string~
        +constructor()
        +analyze(text: string): Promise~AnalysisResult~
    }

    class ValidationResult {
        +valid: boolean
        +error?: string
    }

    class AnalysisResult {
        +sentiment: string
        +confidence: number
    }

    SentimentAnalyzer <|-- HuggingFaceAnalyzer : extends
    SentimentAnalyzer <|-- DatasetAnalyzer : extends
    SentimentAnalyzer ..> ValidationResult : returns
    SentimentAnalyzer ..> AnalysisResult : returns
```

#### Class Descriptions

| Class | Type | Responsibility |
|-------|------|----------------|
| `SentimentAnalyzer` | Abstract base class | Defines the contract for sentiment analysis. Encapsulates model name and retry config behind private fields with getters. Provides shared `validate()` and `normalizeSentiment()` methods. Declares abstract `analyze()` method. |
| `HuggingFaceAnalyzer` | Concrete subclass | Implements `analyze()` by calling the HuggingFace Inference API (DistilBERT model). Handles retries for cold-start 503 errors. Encapsulates API URL, token, and retry delay as private fields. |
| `DatasetAnalyzer` | Concrete subclass | Implements `analyze()` using a keyword-based heuristic approach. Maintains private sets of positive and negative words. Does not require external API calls. |

---

### 3. Design Diagram (System Architecture)

The following diagram shows the overall system architecture, including the client-server boundary, data flow, and external service integration.

> **To render:** Paste this Mermaid code into https://mermaid.live or draw.io and export as an image.

```mermaid
flowchart TB
    subgraph Client["Client (Browser)"]
        direction TB
        UI["React Components<br/>(shadcn/ui + Recharts)"]
        Theme["ThemeProvider<br/>(next-themes)"]
        Hooks["Custom Hooks<br/>(useAnalysisHistory)"]
    end

    subgraph Server["Next.js Server"]
        direction TB
        subgraph Pages["App Router Pages"]
            Dashboard["/dashboard<br/>Server Component"]
            Tweets["/tweets<br/>Client Component"]
            Reports["/reports<br/>Client Component"]
            Analyze["/analyze<br/>Client Component"]
        end

        subgraph API["API Routes"]
            SentimentDataAPI["GET /api/sentiment-data"]
            TweetsAPI["GET|POST /api/tweets"]
            TweetIdAPI["GET|PUT|DELETE /api/tweets/[id]"]
            AirlinesAPI["GET /api/airlines"]
            ReportsAPI["GET /api/reports"]
            AnalyzeAPI["POST /api/analyze"]
        end

        subgraph Lib["Business Logic Layer"]
            Repo["tweet-repository.ts<br/>(Data Access Layer)"]
            Analyzer["sentiment-analyzer.ts<br/>(OOP Class Hierarchy)"]
            DB["database.ts<br/>(SQLite Connection)"]
            Types["types.ts<br/>(TypeScript Interfaces)"]
        end
    end

    subgraph External["External Services"]
        HF["HuggingFace<br/>Inference API<br/>(DistilBERT)"]
        SQLite["SQLite Database<br/>(tweets.db)"]
        CSV["Tweets.csv<br/>(Seed Data)"]
    end

    UI --> Pages
    UI --> API
    Hooks --> UI

    Dashboard --> Repo
    SentimentDataAPI --> Repo
    TweetsAPI --> Repo
    TweetIdAPI --> Repo
    AirlinesAPI --> Repo
    ReportsAPI --> Repo
    AnalyzeAPI --> Analyzer

    Repo --> DB
    DB --> SQLite
    DB -.->|seeds on first run| CSV
    Analyzer --> HF
```

#### Data Flow Summary

| Flow | Path | Description |
|------|------|-------------|
| Dashboard load | Browser -> `/dashboard` (Server) -> `tweet-repository` -> SQLite | Server-side rendering; data fetched at build/request time |
| Tweet search | Browser -> `GET /api/tweets?query=...` -> `tweet-repository` -> SQLite | Client-side fetch with query parameters |
| Create tweet | Browser -> `POST /api/tweets` -> `tweet-repository` -> SQLite | JSON body validated, UUID generated, inserted into DB |
| Update tweet | Browser -> `PUT /api/tweets/[id]` -> `tweet-repository` -> SQLite | Partial update with field-level validation |
| Delete tweet | Browser -> `DELETE /api/tweets/[id]` -> `tweet-repository` -> SQLite | Removes row, returns success/failure |
| Generate report | Browser -> `GET /api/reports?filters` -> `tweet-repository` -> SQLite | Aggregation query with optional filters |
| Live analysis | Browser -> `POST /api/analyze` -> `HuggingFaceAnalyzer` -> HuggingFace API | Text sent to AI model, result returned |

---

### 4. Database Schema

```mermaid
erDiagram
    TWEETS {
        INTEGER id PK "AUTO INCREMENT"
        TEXT tweet_id "NOT NULL"
        TEXT airline_sentiment "CHECK: positive|negative|neutral"
        REAL airline_sentiment_confidence "DEFAULT 0"
        TEXT negativereason "DEFAULT ''"
        REAL negativereason_confidence "DEFAULT 0"
        TEXT airline "NOT NULL"
        TEXT name "DEFAULT ''"
        INTEGER retweet_count "DEFAULT 0"
        TEXT text "NOT NULL"
        TEXT tweet_created "NOT NULL"
        TEXT tweet_location "DEFAULT ''"
        TEXT user_timezone "DEFAULT ''"
        TEXT created_at "DEFAULT datetime('now')"
        TEXT updated_at "DEFAULT datetime('now')"
    }
```

#### Indexes

| Index Name | Column(s) | Purpose |
|------------|-----------|---------|
| `idx_tweets_airline` | `airline` | Fast filtering by airline |
| `idx_tweets_sentiment` | `airline_sentiment` | Fast filtering by sentiment type |
| `idx_tweets_created` | `tweet_created` | Fast date-range queries and sorting |

#### Constraints

- `airline_sentiment` is constrained by a CHECK to only allow `'positive'`, `'negative'`, or `'neutral'`
- `tweet_id`, `airline`, and `text` are `NOT NULL`
- Timestamps (`created_at`, `updated_at`) default to the current datetime

---

### 5. API Route Design

| Method | Endpoint | Request | Response | Auth |
|--------|----------|---------|----------|------|
| `GET` | `/api/sentiment-data` | — | `SentimentDataResponse` (aggregated stats) | None |
| `GET` | `/api/tweets` | Query: `query`, `airline`, `sentiment`, `page`, `limit` | `PaginatedResult<TweetRow>` | None |
| `POST` | `/api/tweets` | Body: `{ text, airline, airline_sentiment, name?, tweet_location? }` | `TweetRow` (201) | None |
| `GET` | `/api/tweets/[id]` | Param: `id` | `TweetRow` or 404 | None |
| `PUT` | `/api/tweets/[id]` | Param: `id`, Body: partial `TweetRow` fields | `TweetRow` or 404 | None |
| `DELETE` | `/api/tweets/[id]` | Param: `id` | `{ message }` or 404 | None |
| `GET` | `/api/airlines` | — | `string[]` | None |
| `GET` | `/api/reports` | Query: `airline`, `sentiment`, `startDate`, `endDate` | `{ title, generated_at, rows: ReportRow[] }` | None |
| `POST` | `/api/analyze` | Body: `{ text }` | `{ sentiment, confidence, scores }` | Server-side HF token |

#### Validation Rules

- **POST /api/tweets:** `text` (required, non-empty string), `airline` (required, non-empty string), `airline_sentiment` (required, must be positive/negative/neutral)
- **PUT /api/tweets/[id]:** `airline_sentiment` if provided must be positive/negative/neutral; `id` must be a valid integer
- **POST /api/analyze:** `text` (required, non-empty, max 5000 characters)

---

### 6. Component Hierarchy

```mermaid
flowchart TD
    RootLayout["RootLayout<br/>(ThemeProvider, SidebarProvider)"]

    RootLayout --> AppSidebar["AppSidebar<br/>(Navigation)"]
    RootLayout --> Header["Header<br/>(SidebarTrigger, ThemeToggle)"]
    RootLayout --> Main["main (children)"]

    Main --> DashboardPage["/dashboard"]
    Main --> TweetsPage["/tweets"]
    Main --> ReportsPage["/reports"]
    Main --> AnalyzePage["/analyze"]

    DashboardPage --> StatsCards
    DashboardPage --> OverallSentimentChart
    DashboardPage --> SentimentByAirlineChart
    DashboardPage --> SentimentTimelineChart
    DashboardPage --> NegativeReasonsChart

    TweetsPage --> SearchFilters["Search & Filter Controls"]
    TweetsPage --> TweetForm["TweetForm (Add/Edit)"]
    TweetsPage --> TweetTable["Tweet Results Table"]
    TweetsPage --> Pagination["Pagination Controls"]

    ReportsPage --> ReportFilters["Report Filter Controls"]
    ReportsPage --> ReportTable["Report Data Table"]
    ReportsPage --> ExportCSV["Export CSV Button"]

    AnalyzePage --> TextInputForm
    AnalyzePage --> SentimentResult
    AnalyzePage --> AnalysisHistory
```

#### Rendering Strategy

| Page | Rendering | Reason |
|------|-----------|--------|
| `/dashboard` | Server Component | Data aggregated server-side from DB; no client interactivity needed for initial render |
| `/tweets` | Client Component | Interactive search, pagination, CRUD forms require client-side state |
| `/reports` | Client Component | Dynamic filter controls and CSV export require client-side logic |
| `/analyze` | Client Component | Real-time form submission and result display require client-side state |

---

### 7. Design Patterns and Principles

| Pattern/Principle | Implementation |
|-------------------|----------------|
| **Inheritance** | `HuggingFaceAnalyzer` and `DatasetAnalyzer` extend abstract `SentimentAnalyzer` |
| **Polymorphism** | Both subclasses implement `analyze()` with different algorithms (API call vs. keyword matching) |
| **Encapsulation** | Private fields (`_modelName`, `_token`, `_positiveWords`) with controlled access via getters |
| **Repository Pattern** | `tweet-repository.ts` abstracts all database queries behind clean function interfaces |
| **Separation of Concerns** | Database connection (`database.ts`), data access (`tweet-repository.ts`), business logic (`sentiment-analyzer.ts`), and presentation (React components) are in separate modules |
| **Server/Client Boundary** | Server components for data-heavy pages; client components for interactive features; API routes as the boundary layer |
| **Input Validation** | Multi-layer: client-side form validation, API route validation, database CHECK constraints |
| **Parameterized Queries** | All SQL queries use `?` placeholders to prevent SQL injection |
| **Scalability** | SQLite WAL mode for concurrent reads, indexed columns, paginated queries, stateless API routes |
