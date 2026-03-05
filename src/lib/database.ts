import "server-only";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import Papa from "papaparse";
import type { TweetRecord } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "tweets.db");
const CSV_PATH = path.join(process.cwd(), "data", "Tweets.csv");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    initializeSchema(_db);
    seedIfEmpty(_db);
  }
  return _db;
}

function initializeSchema(db: Database.Database) {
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
    );

    CREATE INDEX IF NOT EXISTS idx_tweets_airline ON tweets(airline);
    CREATE INDEX IF NOT EXISTS idx_tweets_sentiment ON tweets(airline_sentiment);
    CREATE INDEX IF NOT EXISTS idx_tweets_created ON tweets(tweet_created);
  `);
}

function seedIfEmpty(db: Database.Database) {
  const count = db.prepare("SELECT COUNT(*) as count FROM tweets").get() as {
    count: number;
  };
  if (count.count > 0) return;

  const csvFile = fs.readFileSync(CSV_PATH, "utf-8");
  const { data } = Papa.parse<TweetRecord>(csvFile, {
    header: true,
    skipEmptyLines: true,
  });

  const insert = db.prepare(`
    INSERT INTO tweets (tweet_id, airline_sentiment, airline_sentiment_confidence,
      negativereason, negativereason_confidence, airline, name, retweet_count,
      text, tweet_created, tweet_location, user_timezone)
    VALUES (@tweet_id, @airline_sentiment, @airline_sentiment_confidence,
      @negativereason, @negativereason_confidence, @airline, @name, @retweet_count,
      @text, @tweet_created, @tweet_location, @user_timezone)
  `);

  const insertMany = db.transaction((rows: TweetRecord[]) => {
    for (const row of rows) {
      insert.run({
        tweet_id: row.tweet_id || "",
        airline_sentiment: row.airline_sentiment || "neutral",
        airline_sentiment_confidence: row.airline_sentiment_confidence || 0,
        negativereason: row.negativereason || "",
        negativereason_confidence: row.negativereason_confidence || 0,
        airline: row.airline || "",
        name: row.name || "",
        retweet_count: row.retweet_count || 0,
        text: row.text || "",
        tweet_created: row.tweet_created || "",
        tweet_location: row.tweet_location || "",
        user_timezone: row.user_timezone || "",
      });
    }
  });

  insertMany(data);
}
