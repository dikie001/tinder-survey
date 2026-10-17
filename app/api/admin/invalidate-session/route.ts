import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * Admin endpoint to invalidate a session
 * This calls the Convex mutation to update the database in real-time
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing sessionId parameter", success: false },
        { status: 400 }
      );
    }

    if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
      console.error("❌ Missing NEXT_PUBLIC_CONVEX_URL");
      return NextResponse.json(
        { error: "Missing NEXT_PUBLIC_CONVEX_URL", success: false },
        { status: 500 }
      );
    }

    console.log("🔴 Admin: Invalidating session via GET:", sessionId);

    // Call Convex mutation to invalidate session in database
    const result = await convex.mutation(api.sessions.invalidateSession, {
      sessionId,
      reason: "Session invalidated by admin",
    });

    console.log("✅ Admin: Session invalidated:", result);

    return NextResponse.json({ ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Admin: Error invalidating session:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        success: false,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId, reason } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing sessionId", success: false },
        { status: 400 }
      );
    }

    if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
      console.error("❌ Missing NEXT_PUBLIC_CONVEX_URL");
      return NextResponse.json(
        { error: "Missing NEXT_PUBLIC_CONVEX_URL", success: false },
        { status: 500 }
      );
    }

    console.log("🔴 Admin: Invalidating session via POST:", sessionId, "Reason:", reason);

    // Call Convex mutation to invalidate session in database
    const result = await convex.mutation(api.sessions.invalidateSession, {
      sessionId,
      reason: reason || "Session invalidated by admin",
    });

    console.log("✅ Admin: Session invalidated:", result);

    return NextResponse.json({ ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Admin: Error invalidating session:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        success: false,
      },
      { status: 500 }
    );
  }
}
