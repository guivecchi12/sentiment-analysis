import type { Metadata } from "next";
import {
  getOverallStats,
  getOverallSentiment,
  getSentimentByAirline,
  getSentimentTimeline,
  getNegativeReasons,
} from "@/lib/tweet-repository";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { OverallSentimentChart } from "@/components/dashboard/overall-sentiment-chart";
import { SentimentByAirlineChart } from "@/components/dashboard/sentiment-by-airline-chart";
import { SentimentTimelineChart } from "@/components/dashboard/sentiment-timeline-chart";
import { NegativeReasonsChart } from "@/components/dashboard/negative-reasons-chart";

export const metadata: Metadata = {
  title: "Dashboard | Sentiment Analysis",
  description: "Overview of Twitter US Airline Sentiment data",
};

export default function DashboardPage() {
  const stats = getOverallStats();
  const overallSentiment = getOverallSentiment();
  const sentimentByAirline = getSentimentByAirline();
  const sentimentTimeline = getSentimentTimeline();
  const negativeReasons = getNegativeReasons();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Twitter US Airline Sentiment Analysis
        </p>
      </div>

      <StatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <OverallSentimentChart data={overallSentiment} />
        <SentimentByAirlineChart data={sentimentByAirline} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SentimentTimelineChart data={sentimentTimeline} />
        <NegativeReasonsChart data={negativeReasons} />
      </div>
    </div>
  );
}
