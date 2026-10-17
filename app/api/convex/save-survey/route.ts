import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      sessionId,
      q1_duration,
      q2_profile_first,
      q3_satisfaction,
      q4_opening_message,
      q5_features_used,
      q6_tip,
      q7_annoyance,
      q8_change,
    } = body as {
      sessionId?: string;
      q1_duration?: string;
      q2_profile_first?: string;
      q3_satisfaction?: number;
      q4_opening_message?: string;
      q5_features_used?: string[];
      q6_tip?: string;
      q7_annoyance?: string;
      q8_change?: string;
    };

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid or missing sessionId" },
        { status: 400 }
      );
    }

    console.log("💾 Saving survey response:", { sessionId });

    // Call Convex mutation with proper API reference
    const result = await convex.mutation(api.sessions.saveSurveyResponse, {
      sessionId,
      q1_duration,
      q2_profile_first,
      q3_satisfaction,
      q4_opening_message,
      q5_features_used,
      q6_tip,
      q7_annoyance,
      q8_change,
    });

    console.log("✅ Survey saved:", result);

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Error saving survey:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
