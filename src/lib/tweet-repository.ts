import "server-only";
import { getDb } from "./database";
import type {
  OverallStats,
  SentimentCount,
  AirlineSentiment,
  TimelineSentiment,
  NegativeReason,
} from "./types";

export interface TweetRow {
  id: number;
  tweet_id: string;
  airline_sentiment: "positive" | "negative" | "neutral";
  airline_sentiment_confidence: number;
  negativereason: string;
  negativereason_confidence: number;
  airline: string;
  name: string;
  retweet_count: number;
  text: string;
  tweet_created: string;
  tweet_location: string;
  user_timezone: string;
  created_at: string;
  updated_at: string;
}

export interface SearchParams {
  query?: string;
  airline?: string;
  sentiment?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function searchTweets(
  params: SearchParams
): PaginatedResult<TweetRow> {
  const db = getDb();
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (params.query) {
    conditions.push("text LIKE ?");
    values.push(`%${params.query}%`);
  }
  if (params.airline) {
    conditions.push("airline = ?");
    values.push(params.airline);
  }
  if (params.sentiment) {
    conditions.push("airline_sentiment = ?");
    values.push(params.sentiment);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRow = db
    .prepare(`SELECT COUNT(*) as count FROM tweets ${where}`)
    .get(...values) as { count: number };

  const data = db
    .prepare(
      `SELECT * FROM tweets ${where} ORDER BY tweet_created DESC LIMIT ? OFFSET ?`
    )
    .all(...values, limit, offset) as TweetRow[];

  return {
    data,
    total: countRow.count,
    page,
    limit,
    totalPages: Math.ceil(countRow.count / limit),
  };
}

export function getTweetById(id: number): TweetRow | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM tweets WHERE id = ?").get(id) as
    | TweetRow
    | undefined;
}

export function createTweet(tweet: {
  tweet_id: string;
  airline_sentiment: string;
  airline_sentiment_confidence: number;
  negativereason: string;
  airline: string;
  name: string;
  text: string;
  tweet_created: string;
  tweet_location: string;
}): TweetRow {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO tweets (tweet_id, airline_sentiment, airline_sentiment_confidence,
        negativereason, negativereason_confidence, airline, name, retweet_count,
        text, tweet_created, tweet_location, user_timezone)
      VALUES (?, ?, ?, ?, 0, ?, ?, 0, ?, ?, ?, '')`
    )
    .run(
      tweet.tweet_id,
      tweet.airline_sentiment,
      tweet.airline_sentiment_confidence,
      tweet.negativereason,
      tweet.airline,
      tweet.name,
      tweet.text,
      tweet.tweet_created || new Date().toISOString(),
      tweet.tweet_location
    );

  return getTweetById(result.lastInsertRowid as number)!;
}

export function updateTweet(
  id: number,
  updates: {
    airline_sentiment?: string;
    airline_sentiment_confidence?: number;
    negativereason?: string;
    airline?: string;
    name?: string;
    text?: string;
    tweet_location?: string;
  }
): TweetRow | undefined {
  const db = getDb();
  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (updates.airline_sentiment !== undefined) {
    fields.push("airline_sentiment = ?");
    values.push(updates.airline_sentiment);
  }
  if (updates.airline_sentiment_confidence !== undefined) {
    fields.push("airline_sentiment_confidence = ?");
    values.push(updates.airline_sentiment_confidence);
  }
  if (updates.negativereason !== undefined) {
    fields.push("negativereason = ?");
    values.push(updates.negativereason);
  }
  if (updates.airline !== undefined) {
    fields.push("airline = ?");
    values.push(updates.airline);
  }
  if (updates.name !== undefined) {
    fields.push("name = ?");
    values.push(updates.name);
  }
  if (updates.text !== undefined) {
    fields.push("text = ?");
    values.push(updates.text);
  }
  if (updates.tweet_location !== undefined) {
    fields.push("tweet_location = ?");
    values.push(updates.tweet_location);
  }

  if (fields.length === 0) return getTweetById(id);

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE tweets SET ${fields.join(", ")} WHERE id = ?`).run(
    ...values
  );

  return getTweetById(id);
}

export function deleteTweet(id: number): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM tweets WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getAirlines(): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT DISTINCT airline FROM tweets ORDER BY airline")
    .all() as { airline: string }[];
  return rows.map((r) => r.airline);
}

// Dashboard aggregation queries (replacing csv-parser functions)
export function getOverallStats(): OverallStats {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
        SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
        SUM(CASE WHEN airline_sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral,
        COUNT(DISTINCT airline) as airlines
      FROM tweets`
    )
    .get() as OverallStats;
  return row;
}

export function getOverallSentiment(): SentimentCount[] {
  const stats = getOverallStats();
  return [
    { name: "Positive", value: stats.positive },
    { name: "Negative", value: stats.negative },
    { name: "Neutral", value: stats.neutral },
  ];
}

export function getSentimentByAirline(): AirlineSentiment[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT
        airline,
        SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
        SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
        SUM(CASE WHEN airline_sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral
      FROM tweets
      GROUP BY airline
      ORDER BY COUNT(*) DESC`
    )
    .all() as AirlineSentiment[];
}

export function getSentimentTimeline(): TimelineSentiment[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT
        DATE(tweet_created) as date,
        SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
        SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
        SUM(CASE WHEN airline_sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral
      FROM tweets
      WHERE tweet_created != ''
      GROUP BY DATE(tweet_created)
      ORDER BY date`
    )
    .all() as TimelineSentiment[];
}

export function getNegativeReasons(): NegativeReason[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT negativereason as reason, COUNT(*) as count
      FROM tweets
      WHERE airline_sentiment = 'negative' AND negativereason != ''
      GROUP BY negativereason
      ORDER BY count DESC
      LIMIT 10`
    )
    .all() as NegativeReason[];
}

// Report generation
export interface ReportRow {
  airline: string;
  total_tweets: number;
  positive: number;
  negative: number;
  neutral: number;
  positive_pct: number;
  negative_pct: number;
  neutral_pct: number;
}

export function generateReport(filters?: {
  airline?: string;
  sentiment?: string;
  startDate?: string;
  endDate?: string;
}): { title: string; generated_at: string; rows: ReportRow[] } {
  const db = getDb();
  const conditions: string[] = [];
  const values: string[] = [];

  if (filters?.airline) {
    conditions.push("airline = ?");
    values.push(filters.airline);
  }
  if (filters?.sentiment) {
    conditions.push("airline_sentiment = ?");
    values.push(filters.sentiment);
  }
  if (filters?.startDate) {
    conditions.push("DATE(tweet_created) >= ?");
    values.push(filters.startDate);
  }
  if (filters?.endDate) {
    conditions.push("DATE(tweet_created) <= ?");
    values.push(filters.endDate);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const rows = db
    .prepare(
      `SELECT
        airline,
        COUNT(*) as total_tweets,
        SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
        SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
        SUM(CASE WHEN airline_sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral,
        ROUND(SUM(CASE WHEN airline_sentiment = 'positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as positive_pct,
        ROUND(SUM(CASE WHEN airline_sentiment = 'negative' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as negative_pct,
        ROUND(SUM(CASE WHEN airline_sentiment = 'neutral' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as neutral_pct
      FROM tweets
      ${where}
      GROUP BY airline
      ORDER BY total_tweets DESC`
    )
    .all(...values) as ReportRow[];

  return {
    title: "Airline Sentiment Analysis Report",
    generated_at: new Date().toISOString(),
    rows,
  };
}
