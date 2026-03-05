import { NextRequest, NextResponse } from "next/server";
import {
  getTweetById,
  updateTweet,
  deleteTweet,
} from "@/lib/tweet-repository";

const VALID_SENTIMENTS = ["positive", "negative", "neutral"];

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const tweet = getTweetById(numericId);
    if (!tweet) {
      return NextResponse.json({ error: "Tweet not found" }, { status: 404 });
    }

    return NextResponse.json(tweet);
  } catch (error) {
    console.error("Error fetching tweet:", error);
    return NextResponse.json(
      { error: "Failed to fetch tweet" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await request.json();

    if (
      body.airline_sentiment !== undefined &&
      !VALID_SENTIMENTS.includes(body.airline_sentiment)
    ) {
      return NextResponse.json(
        {
          errors: [
            `airline_sentiment must be one of: ${VALID_SENTIMENTS.join(", ")}`,
          ],
        },
        { status: 400 }
      );
    }

    const existing = getTweetById(numericId);
    if (!existing) {
      return NextResponse.json({ error: "Tweet not found" }, { status: 404 });
    }

    const updated = updateTweet(numericId, body);
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating tweet:", error);
    return NextResponse.json(
      { error: "Failed to update tweet" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const existing = getTweetById(numericId);
    if (!existing) {
      return NextResponse.json({ error: "Tweet not found" }, { status: 404 });
    }

    deleteTweet(numericId);
    return NextResponse.json({ message: "Tweet deleted" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting tweet:", error);
    return NextResponse.json(
      { error: "Failed to delete tweet" },
      { status: 500 }
    );
  }
}
