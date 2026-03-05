"use client";

import { useState, useEffect, useCallback } from "react";
import { FileText, Download, Filter, Loader2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const SENTIMENTS = ["positive", "negative", "neutral"] as const;

interface ReportRow {
  airline: string;
  total_tweets: number;
  positive: number;
  negative: number;
  neutral: number;
  positive_pct: number;
  negative_pct: number;
  neutral_pct: number;
}

interface ReportData {
  title: string;
  generated_at: string;
  rows: ReportRow[];
}

const sentimentBadgeClasses: Record<string, string> = {
  positive:
    "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  negative: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  neutral:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

function formatTimestamp(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function exportCsv(report: ReportData) {
  const headers = [
    "Airline",
    "Total Tweets",
    "Positive",
    "Negative",
    "Neutral",
    "Positive %",
    "Negative %",
    "Neutral %",
  ];
  const csvRows = [
    headers.join(","),
    ...report.rows.map((r) =>
      [
        `"${r.airline}"`,
        r.total_tweets,
        r.positive,
        r.negative,
        r.neutral,
        r.positive_pct,
        r.negative_pct,
        r.neutral_pct,
      ].join(",")
    ),
  ];
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sentiment-report-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [airlines, setAirlines] = useState<string[]>([]);
  const [airline, setAirline] = useState("");
  const [sentiment, setSentiment] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAirlines = useCallback(async () => {
    try {
      const res = await fetch("/api/airlines");
      if (!res.ok) return;
      const data = await res.json();
      setAirlines(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchAirlines();
  }, [fetchAirlines]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setReport(null);

    try {
      const params = new URLSearchParams();
      if (airline) params.set("airline", airline);
      if (sentiment) params.set("sentiment", sentiment);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);

      const res = await fetch(`/api/reports?${params}`);
      if (!res.ok) throw new Error("Failed to generate report");
      const data: ReportData = await res.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">
          Generate sentiment analysis reports with custom filters
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-4 w-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Airline</label>
                <select
                  value={airline}
                  onChange={(e) => setAirline(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">All Airlines</option>
                  {airlines.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Sentiment</label>
                <select
                  value={sentiment}
                  onChange={(e) => setSentiment(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">All Sentiments</option>
                  {SENTIMENTS.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="mr-2 h-4 w-4" />
                )}
                Generate Report
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Report Results */}
      {report && (
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-4 w-4" />
                {report.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Generated {formatTimestamp(report.generated_at)}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportCsv(report)}
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent>
            {report.rows.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                No data matching the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Airline
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">
                        Total Tweets
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">
                        Positive
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">
                        Negative
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">
                        Neutral
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">
                        Positive %
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground text-right">
                        Negative %
                      </th>
                      <th className="pb-3 font-medium text-muted-foreground text-right">
                        Neutral %
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.rows.map((row) => (
                      <tr
                        key={row.airline}
                        className="border-b last:border-0 hover:bg-muted/50"
                      >
                        <td className="py-3 pr-4 whitespace-nowrap font-medium">
                          {row.airline}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums">
                          {row.total_tweets.toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums">
                          {row.positive.toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums">
                          {row.negative.toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums">
                          {row.neutral.toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-right">
                          <Badge
                            variant="secondary"
                            className={sentimentBadgeClasses.positive}
                          >
                            {row.positive_pct}%
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-right">
                          <Badge
                            variant="secondary"
                            className={sentimentBadgeClasses.negative}
                          >
                            {row.negative_pct}%
                          </Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Badge
                            variant="secondary"
                            className={sentimentBadgeClasses.neutral}
                          >
                            {row.neutral_pct}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
