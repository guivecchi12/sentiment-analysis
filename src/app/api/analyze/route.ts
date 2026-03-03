import { NextRequest, NextResponse } from "next/server";

const HF_MODEL = "distilbert/distilbert-base-uncased-finetuned-sst-2-english";
const HF_API_URL = `https://router.huggingface.co/hf-inference/models/${HF_MODEL}`;
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

export async function POST(request: NextRequest) {
  const { text } = await request.json();

  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json(
      { error: "Text is required" },
      { status: 400 }
    );
  }

  const token = process.env.HUGGINGFACE_API_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "HuggingFace API token not configured" },
      { status: 500 }
    );
  }

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const response = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text.trim() }),
    });

    if (response.status === 503) {
      // Model is loading (cold start)
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
        continue;
      }
      return NextResponse.json(
        { error: "Model is loading. Please try again in a few seconds." },
        { status: 503 }
      );
    }

    if (!response.ok) {
      const errorBody = await response.text();
      return NextResponse.json(
        { error: `HuggingFace API error: ${errorBody}` },
        { status: response.status }
      );
    }

    const result = await response.json();

    // HuggingFace returns [[{label, score}, {label, score}]]
    const scores = result[0];
    const positive = scores.find(
      (s: { label: string; score: number }) => s.label === "POSITIVE"
    );
    const negative = scores.find(
      (s: { label: string; score: number }) => s.label === "NEGATIVE"
    );

    const sentiment =
      (positive?.score ?? 0) >= (negative?.score ?? 0)
        ? "POSITIVE"
        : "NEGATIVE";
    const confidence = Math.max(positive?.score ?? 0, negative?.score ?? 0);

    return NextResponse.json({
      sentiment,
      confidence,
      scores: { positive: positive?.score ?? 0, negative: negative?.score ?? 0 },
    });
  }

  return NextResponse.json(
    { error: "Failed after retries" },
    { status: 500 }
  );
}
