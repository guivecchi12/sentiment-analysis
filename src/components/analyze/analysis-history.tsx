"use client";

import { formatDistanceToNow } from "date-fns";
import { Trash2, ThumbsUp, ThumbsDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AnalysisEntry } from "@/lib/types";

interface AnalysisHistoryProps {
  history: AnalysisEntry[];
  onClear: () => void;
}

export function AnalysisHistory({ history, onClear }: AnalysisHistoryProps) {
  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No analyses yet. Enter some text above to get started.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>History</CardTitle>
        <Button variant="ghost" size="sm" onClick={onClear}>
          <Trash2 className="mr-1 h-3 w-3" />
          Clear
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {history.map((entry) => {
            const isPositive = entry.sentiment === "POSITIVE";
            return (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-3 rounded-lg border p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{entry.text}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(entry.timestamp, {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                <Badge
                  variant={isPositive ? "default" : "destructive"}
                  className={`shrink-0 ${isPositive ? "bg-green-600 hover:bg-green-700" : ""}`}
                >
                  {isPositive ? (
                    <ThumbsUp className="mr-1 h-3 w-3" />
                  ) : (
                    <ThumbsDown className="mr-1 h-3 w-3" />
                  )}
                  {(entry.confidence * 100).toFixed(0)}%
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
