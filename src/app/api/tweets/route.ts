import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import {
  searchTweets,
  createTweet,
  type SearchParams,
} from "@/lib/tweet-repository";

const VALID_SENTIMENTS = ["positive", "negative", "neutral"];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const params: SearchParams = {
      query: searchParams.get("query") || undefined,
      airline: searchParams.get("airline") || undefined,
      sentiment: searchParams.get("sentiment") || undefined,
      page: searchParams.get("page")
        ? parseInt(searchParams.get("page")!, 10)
        : undefined,
      limit: searchParams.get("limit")
        ? parseInt(searchParams.get("limit")!, 10)
        : undefined,
    };

    const result = await searchTweets(params);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error searching tweets:", error);
    return NextResponse.json(
      { error: "Failed to search tweets" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    const errors: string[] = [];

    if (!body.text || typeof body.text !== "string" || !body.text.trim()) {
      errors.push("text is required and must be a non-empty string");
    }

    if (
      !body.airline ||
      typeof body.airline !== "string" ||
      !body.airline.trim()
    ) {
      errors.push("airline is required and must be a non-empty string");
    }

    if (!body.airline_sentiment || !VALID_SENTIMENTS.includes(body.airline_sentiment)) {
      errors.push(
        `airline_sentiment is required and must be one of: ${VALID_SENTIMENTS.join(", ")}`
      );
    }

    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const tweet = {
      ...body,
      tweet_id: uuidv4(),
      tweet_created: body.tweet_created || new Date().toISOString(),
    };

    const created = await createTweet(tweet);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Error creating tweet:", error);
    return NextResponse.json(
      { error: "Failed to create tweet" },
      { status: 500 }
    );
  }
}
