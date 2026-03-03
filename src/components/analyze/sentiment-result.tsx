"use client";

import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface SentimentResultProps {
  sentiment: "POSITIVE" | "NEGATIVE";
  confidence: number;
  scores: { positive: number; negative: number };
}

export function SentimentResult({
  sentiment,
  confidence,
  scores,
}: SentimentResultProps) {
  const isPositive = sentiment === "POSITIVE";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Result
          <Badge
            variant={isPositive ? "default" : "destructive"}
            className={
              isPositive
                ? "bg-green-600 hover:bg-green-700"
                : ""
            }
          >
            {isPositive ? (
              <ThumbsUp className="mr-1 h-3 w-3" />
            ) : (
              <ThumbsDown className="mr-1 h-3 w-3" />
            )}
            {sentiment}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div
            className={`text-4xl font-bold ${isPositive ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}
          >
            {(confidence * 100).toFixed(1)}%
          </div>
          <p className="text-sm text-muted-foreground">Confidence</p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-green-600 dark:text-green-400">
                Positive
              </span>
              <span>{(scores.positive * 100).toFixed(1)}%</span>
            </div>
            <Progress
              value={scores.positive * 100}
              className="h-2 [&>div]:bg-green-600"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-red-500 dark:text-red-400">Negative</span>
              <span>{(scores.negative * 100).toFixed(1)}%</span>
            </div>
            <Progress
              value={scores.negative * 100}
              className="h-2 [&>div]:bg-red-500"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
