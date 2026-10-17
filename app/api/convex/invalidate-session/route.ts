import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const { sessionId, reason } = await request.json();

    if (!sessionId || !process.env.NEXT_PUBLIC_CONVEX_URL) {
      console.error("❌ Missing sessionId or NEXT_PUBLIC_CONVEX_URL");
      return NextResponse.json(
        { error: "Missing sessionId or NEXT_PUBLIC_CONVEX_URL", success: false },
        { status: 400 }
      );
    }

    console.log("🔴 Invalidating session:", sessionId, "Reason:", reason);

    // Call the mutation with proper API reference
    const result = await convex.mutation(api.sessions.invalidateSession, {
      sessionId,
      reason: reason || "Session invalidated by administrator",
    });

    console.log("✅ Session invalidated:", result);

    return NextResponse.json({ ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Error invalidating session:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        success: false,
      },
      { status: 500 }
    );
  }
}
