export interface TweetRecord {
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
}

export interface OverallStats {
  total: number;
  positive: number;
  negative: number;
  neutral: number;
  airlines: number;
}

export interface SentimentCount {
  name: string;
  value: number;
}

export interface AirlineSentiment {
  airline: string;
  positive: number;
  negative: number;
  neutral: number;
}

export interface TimelineSentiment {
  date: string;
  positive: number;
  negative: number;
  neutral: number;
}

export interface NegativeReason {
  reason: string;
  count: number;
}

export interface SentimentDataResponse {
  overallStats: OverallStats;
  overallSentiment: SentimentCount[];
  sentimentByAirline: AirlineSentiment[];
  sentimentTimeline: TimelineSentiment[];
  negativeReasons: NegativeReason[];
}

export interface AnalysisEntry {
  id: string;
  text: string;
  sentiment: "POSITIVE" | "NEGATIVE";
  confidence: number;
  timestamp: Date;
}

export interface HuggingFaceResult {
  label: string;
  score: number;
}
