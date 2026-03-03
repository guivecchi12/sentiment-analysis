"use client";

import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Plane,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OverallStats } from "@/lib/types";

interface StatsCardsProps {
  stats: OverallStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Tweets",
      value: stats.total.toLocaleString(),
      icon: MessageSquare,
      description: "Analyzed tweets",
    },
    {
      title: "Positive",
      value: stats.positive.toLocaleString(),
      icon: ThumbsUp,
      description: `${((stats.positive / stats.total) * 100).toFixed(1)}% of total`,
      color: "text-green-600 dark:text-green-400",
    },
    {
      title: "Negative",
      value: stats.negative.toLocaleString(),
      icon: ThumbsDown,
      description: `${((stats.negative / stats.total) * 100).toFixed(1)}% of total`,
      color: "text-red-500 dark:text-red-400",
    },
    {
      title: "Neutral",
      value: stats.neutral.toLocaleString(),
      icon: Minus,
      description: `${((stats.neutral / stats.total) * 100).toFixed(1)}% of total`,
      color: "text-amber-500 dark:text-amber-400",
    },
    {
      title: "Airlines",
      value: stats.airlines.toString(),
      icon: Plane,
      description: "Unique airlines",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon
              className={`h-4 w-4 ${card.color || "text-muted-foreground"}`}
            />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${card.color || ""}`}>
              {card.value}
            </div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
