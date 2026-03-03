"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TextInputFormProps {
  onAnalyze: (text: string) => Promise<void>;
  isLoading: boolean;
}

export function TextInputForm({ onAnalyze, isLoading }: TextInputFormProps) {
  const [text, setText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;
    await onAnalyze(text.trim());
    setText("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyze Text</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Enter text to analyze sentiment... (e.g., 'I love this product!' or 'The service was terrible.')"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="resize-none"
          />
          <Button type="submit" disabled={!text.trim() || isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Analyze Sentiment
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
