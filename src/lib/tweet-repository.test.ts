import { describe, it, expect, beforeAll, afterAll } from "vitest";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Use a test database
const TEST_DB_PATH = path.join(process.cwd(), "data", "test-tweets.db");

// We need to test the repository functions with a test database.
// Since the module uses server-only, we test the database logic directly.
describe("Tweet Database Operations", () => {
  let db: Database.Database;

  beforeAll(() => {
    // Clean up any previous test db
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }

    db = new Database(TEST_DB_PATH);
    db.pragma("journal_mode = WAL");

    db.exec(`
      CREATE TABLE IF NOT EXISTS tweets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tweet_id TEXT NOT NULL,
        airline_sentiment TEXT NOT NULL CHECK(airline_sentiment IN ('positive', 'negative', 'neutral')),
        airline_sentiment_confidence REAL DEFAULT 0,
        negativereason TEXT DEFAULT '',
        negativereason_confidence REAL DEFAULT 0,
        airline TEXT NOT NULL,
        name TEXT DEFAULT '',
        retweet_count INTEGER DEFAULT 0,
        text TEXT NOT NULL,
        tweet_created TEXT NOT NULL,
        tweet_location TEXT DEFAULT '',
        user_timezone TEXT DEFAULT '',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `);
  });

  afterAll(() => {
    db.close();
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  it("should create the tweets table", () => {
    const tables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='tweets'"
      )
      .all();
    expect(tables).toHaveLength(1);
  });

  it("should insert a tweet", () => {
    const result = db
      .prepare(
        `INSERT INTO tweets (tweet_id, airline_sentiment, airline_sentiment_confidence,
          negativereason, airline, name, text, tweet_created, tweet_location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        "test-001",
        "positive",
        0.95,
        "",
        "TestAirline",
        "testuser",
        "Great flight!",
        "2025-01-01T12:00:00Z",
        "New York"
      );
    expect(result.changes).toBe(1);
    expect(result.lastInsertRowid).toBeGreaterThan(0);
  });

  it("should retrieve a tweet by id", () => {
    const tweet = db
      .prepare("SELECT * FROM tweets WHERE id = ?")
      .get(1) as Record<string, unknown>;
    expect(tweet).toBeDefined();
    expect(tweet.tweet_id).toBe("test-001");
    expect(tweet.airline).toBe("TestAirline");
    expect(tweet.airline_sentiment).toBe("positive");
    expect(tweet.text).toBe("Great flight!");
  });

  it("should update a tweet", () => {
    const result = db
      .prepare(
        "UPDATE tweets SET text = ?, updated_at = datetime('now') WHERE id = ?"
      )
      .run("Updated: Great flight!", 1);
    expect(result.changes).toBe(1);

    const tweet = db
      .prepare("SELECT text FROM tweets WHERE id = ?")
      .get(1) as { text: string };
    expect(tweet.text).toBe("Updated: Great flight!");
  });

  it("should reject invalid sentiment values", () => {
    expect(() =>
      db
        .prepare(
          `INSERT INTO tweets (tweet_id, airline_sentiment, airline, text, tweet_created)
          VALUES (?, ?, ?, ?, ?)`
        )
        .run("test-bad", "invalid", "TestAirline", "Test", "2025-01-01")
    ).toThrow();
  });

  it("should search tweets by text", () => {
    db.prepare(
      `INSERT INTO tweets (tweet_id, airline_sentiment, airline, name, text, tweet_created)
      VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      "test-002",
      "negative",
      "TestAirline",
      "user2",
      "Terrible delay",
      "2025-01-02T12:00:00Z"
    );

    const results = db
      .prepare("SELECT * FROM tweets WHERE text LIKE ?")
      .all("%delay%") as Record<string, unknown>[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].text).toContain("delay");
  });

  it("should filter by airline", () => {
    db.prepare(
      `INSERT INTO tweets (tweet_id, airline_sentiment, airline, name, text, tweet_created)
      VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      "test-003",
      "neutral",
      "OtherAirline",
      "user3",
      "Normal flight",
      "2025-01-03T12:00:00Z"
    );

    const results = db
      .prepare("SELECT * FROM tweets WHERE airline = ?")
      .all("OtherAirline") as Record<string, unknown>[];
    expect(results).toHaveLength(1);
    expect(results[0].airline).toBe("OtherAirline");
  });

  it("should filter by sentiment", () => {
    const results = db
      .prepare("SELECT * FROM tweets WHERE airline_sentiment = ?")
      .all("negative") as Record<string, unknown>[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    results.forEach((r) => expect(r.airline_sentiment).toBe("negative"));
  });

  it("should delete a tweet", () => {
    const result = db.prepare("DELETE FROM tweets WHERE id = ?").run(1);
    expect(result.changes).toBe(1);

    const tweet = db.prepare("SELECT * FROM tweets WHERE id = ?").get(1);
    expect(tweet).toBeUndefined();
  });

  it("should aggregate sentiment counts by airline", () => {
    const results = db
      .prepare(
        `SELECT airline,
          SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
          SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
          SUM(CASE WHEN airline_sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral
        FROM tweets GROUP BY airline`
      )
      .all() as Record<string, unknown>[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    results.forEach((r) => {
      expect(r).toHaveProperty("airline");
      expect(r).toHaveProperty("positive");
      expect(r).toHaveProperty("negative");
      expect(r).toHaveProperty("neutral");
    });
  });

  it("should generate report with percentages", () => {
    const results = db
      .prepare(
        `SELECT airline, COUNT(*) as total_tweets,
          ROUND(SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as positive_pct,
          ROUND(SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as negative_pct
        FROM tweets GROUP BY airline`
      )
      .all() as Record<string, unknown>[];
    expect(results.length).toBeGreaterThanOrEqual(1);
    results.forEach((r) => {
      expect(typeof r.positive_pct).toBe("number");
      expect(typeof r.negative_pct).toBe("number");
    });
  });

  it("should support pagination with LIMIT and OFFSET", () => {
    const page1 = db
      .prepare("SELECT * FROM tweets ORDER BY id LIMIT ? OFFSET ?")
      .all(1, 0) as Record<string, unknown>[];
    const page2 = db
      .prepare("SELECT * FROM tweets ORDER BY id LIMIT ? OFFSET ?")
      .all(1, 1) as Record<string, unknown>[];

    expect(page1).toHaveLength(1);
    expect(page2).toHaveLength(1);
    expect(page1[0].id).not.toBe(page2[0].id);
  });
});
