import "server-only";
import fs from "fs";
import path from "path";
import Papa from "papaparse";
import { cache } from "react";
import { format } from "date-fns";
import type {
  TweetRecord,
  OverallStats,
  SentimentCount,
  AirlineSentiment,
  TimelineSentiment,
  NegativeReason,
} from "./types";

const CSV_PATH = path.join(process.cwd(), "data", "Tweets.csv");

const parseTweets = cache((): TweetRecord[] => {
  const csvFile = fs.readFileSync(CSV_PATH, "utf-8");
  const { data } = Papa.parse<TweetRecord>(csvFile, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  return data;
});

export function getOverallStats(): OverallStats {
  const tweets = parseTweets();
  const airlines = new Set(tweets.map((t) => t.airline));
  return {
    total: tweets.length,
    positive: tweets.filter((t) => t.airline_sentiment === "positive").length,
    negative: tweets.filter((t) => t.airline_sentiment === "negative").length,
    neutral: tweets.filter((t) => t.airline_sentiment === "neutral").length,
    airlines: airlines.size,
  };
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
  const tweets = parseTweets();
  const airlineMap = new Map<
    string,
    { positive: number; negative: number; neutral: number }
  >();

  for (const tweet of tweets) {
    if (!airlineMap.has(tweet.airline)) {
      airlineMap.set(tweet.airline, { positive: 0, negative: 0, neutral: 0 });
    }
    const counts = airlineMap.get(tweet.airline)!;
    counts[tweet.airline_sentiment]++;
  }

  return Array.from(airlineMap.entries())
    .map(([airline, counts]) => ({ airline, ...counts }))
    .sort((a, b) => b.negative + b.positive + b.neutral - (a.negative + a.positive + a.neutral));
}

export function getSentimentTimeline(): TimelineSentiment[] {
  const tweets = parseTweets();
  const dateMap = new Map<
    string,
    { positive: number; negative: number; neutral: number }
  >();

  for (const tweet of tweets) {
    if (!tweet.tweet_created) continue;
    const date = format(new Date(tweet.tweet_created), "yyyy-MM-dd");
    if (!dateMap.has(date)) {
      dateMap.set(date, { positive: 0, negative: 0, neutral: 0 });
    }
    const counts = dateMap.get(date)!;
    counts[tweet.airline_sentiment]++;
  }

  return Array.from(dateMap.entries())
    .map(([date, counts]) => ({ date, ...counts }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getNegativeReasons(): NegativeReason[] {
  const tweets = parseTweets();
  const reasonMap = new Map<string, number>();

  for (const tweet of tweets) {
    if (tweet.airline_sentiment === "negative" && tweet.negativereason) {
      reasonMap.set(
        tweet.negativereason,
        (reasonMap.get(tweet.negativereason) || 0) + 1
      );
    }
  }

  return Array.from(reasonMap.entries())
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}
