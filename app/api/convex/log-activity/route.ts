import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, eventType, eventData } = body as {
      sessionId?: string;
      eventType?: string;
      eventData?: any;
    };

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid or missing sessionId" },
        { status: 400 }
      );
    }

    if (!eventType || typeof eventType !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid or missing eventType" },
        { status: 400 }
      );
    }

    console.log("📊 Logging activity:", { sessionId, eventType });

    // Call Convex mutation with proper API reference
    const result = await convex.mutation(api.sessions.logActivity, {
      sessionId,
      eventType,
      eventData,
    });

    console.log("✅ Activity logged:", result);

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Error logging activity:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
