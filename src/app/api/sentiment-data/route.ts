import { NextResponse } from "next/server";
import {
  getOverallStats,
  getOverallSentiment,
  getSentimentByAirline,
  getSentimentTimeline,
  getNegativeReasons,
} from "@/lib/csv-parser";
import type { SentimentDataResponse } from "@/lib/types";

export async function GET() {
  const data: SentimentDataResponse = {
    overallStats: getOverallStats(),
    overallSentiment: getOverallSentiment(),
    sentimentByAirline: getSentimentByAirline(),
    sentimentTimeline: getSentimentTimeline(),
    negativeReasons: getNegativeReasons(),
  };

  return NextResponse.json(data);
}
