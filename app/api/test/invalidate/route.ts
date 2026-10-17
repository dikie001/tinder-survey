import { NextRequest, NextResponse } from "next/server";

/**
 * TEST ENDPOINT ONLY - Invalidate a session for testing
 * Usage: POST /api/test/invalidate with body: { sessionId: "..." }
 */
export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    console.log("🔴 TEST: Invalidating session:", sessionId);

    // Call the Convex invalidate endpoint
    const response = await fetch(
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/convex/invalidate-session`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          reason: "Test invalidation from admin",
        }),
      }
    );

    const data = await response.json();
    console.log("✅ Test invalidation result:", data);

    return NextResponse.json(
      { success: true, message: "Session invalidated for testing", ...data },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ Error in test invalidate:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
