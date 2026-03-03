"use client";

import { useState } from "react";
import { TextInputForm } from "@/components/analyze/text-input-form";
import { SentimentResult } from "@/components/analyze/sentiment-result";
import { AnalysisHistory } from "@/components/analyze/analysis-history";
import { useAnalysisHistory } from "@/hooks/use-analysis-history";

interface AnalysisResult {
  sentiment: "POSITIVE" | "NEGATIVE";
  confidence: number;
  scores: { positive: number; negative: number };
}

export default function AnalyzePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { history, addEntry, clearHistory } = useAnalysisHistory();

  const handleAnalyze = async (text: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setResult(data);
      addEntry({
        text,
        sentiment: data.sentiment,
        confidence: data.confidence,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Live Analysis</h1>
        <p className="text-muted-foreground">
          Analyze text sentiment using AI (powered by HuggingFace)
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <TextInputForm onAnalyze={handleAnalyze} isLoading={isLoading} />

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
              {error}
            </div>
          )}

          {result && (
            <SentimentResult
              sentiment={result.sentiment}
              confidence={result.confidence}
              scores={result.scores}
            />
          )}
        </div>

        <AnalysisHistory history={history} onClear={clearHistory} />
      </div>
    </div>
  );
}
