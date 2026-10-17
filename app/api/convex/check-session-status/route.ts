import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();

    if (!sessionId || !process.env.NEXT_PUBLIC_CONVEX_URL) {
      console.error("❌ Missing sessionId or NEXT_PUBLIC_CONVEX_URL");
      return NextResponse.json(
        { error: "Missing sessionId or NEXT_PUBLIC_CONVEX_URL", invalidated: false },
        { status: 400 }
      );
    }

    console.log("🔍 Checking session status for:", sessionId);

    // Call the query directly with proper API reference
    const result = await convex.query(api.sessions.getSessionStatus, {
      sessionId,
    });

    console.log("✅ Session status result:", result);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("❌ Error checking session status:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        invalidated: false,
      },
      { status: 500 }
    );
  }
}
