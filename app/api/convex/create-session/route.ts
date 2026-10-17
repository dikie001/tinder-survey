import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const convexUrl = process.env.CONVEX_URL;

    if (!convexUrl) {
      return NextResponse.json(
        { success: false, error: "Convex URL not configured" },
        { status: 500 }
      );
    }

    // Call Convex HTTP endpoint
    const response = await fetch(`${convexUrl}/create-session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("❌ Error creating session:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
