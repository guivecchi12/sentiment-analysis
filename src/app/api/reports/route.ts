import { NextRequest, NextResponse } from "next/server";
import { generateReport } from "@/lib/tweet-repository";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const params = {
      airline: searchParams.get("airline") || undefined,
      sentiment: searchParams.get("sentiment") || undefined,
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
    };

    const report = await generateReport(params);
    return NextResponse.json(report);
  } catch (error) {
    console.error("Error generating report:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}
