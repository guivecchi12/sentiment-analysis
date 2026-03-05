import { NextRequest, NextResponse } from "next/server";
import { HuggingFaceAnalyzer } from "@/lib/sentiment-analyzer";

export async function POST(request: NextRequest) {
  const { text } = await request.json();

  const token = process.env.HUGGINGFACE_API_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "HuggingFace API token not configured" },
      { status: 500 }
    );
  }

  const analyzer = new HuggingFaceAnalyzer(token);
  const validation = analyzer.validate(text);

  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400 }
    );
  }

  try {
    const result = await analyzer.analyze(text);

    return NextResponse.json({
      sentiment: result.sentiment,
      confidence: result.confidence,
      scores: {
        positive: result.sentiment === "POSITIVE" ? result.confidence : 1 - result.confidence,
        negative: result.sentiment === "NEGATIVE" ? result.confidence : 1 - result.confidence,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";

    if (message.includes("503") || message.includes("loading")) {
      return NextResponse.json(
        { error: "Model is loading. Please try again in a few seconds." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
