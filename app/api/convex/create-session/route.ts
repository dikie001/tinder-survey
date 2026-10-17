import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, language, selectedReward } = body as {
      sessionId?: string;
      language?: string;
      selectedReward?: "gold" | "cash";
    };

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid or missing sessionId" },
        { status: 400 }
      );
    }

    console.log("📝 Creating session in Convex:", { sessionId, language, selectedReward });

    // Call Convex mutation with proper API reference
    const result = await convex.mutation(api.sessions.createSession, {
      sessionId,
      language,
      selectedReward,
    });

    console.log("✅ Session created:", result);

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Error creating session:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

