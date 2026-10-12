import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate required fields
    if (
      !data.q1_duration ||
      !data.q2_profile_first ||
      !data.q4_opening_message ||
      !data.q5_features_used ||
      !data.q6_tip ||
      !data.q7_annoyance ||
      !data.q8_change
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate text field lengths
    if (data.q2_profile_first.trim().length < 5) {
      return NextResponse.json(
        { error: "Question 2 answer is too short" },
        { status: 400 }
      );
    }

    if (data.q4_opening_message.trim().length < 5) {
      return NextResponse.json(
        { error: "Question 4 answer is too short" },
        { status: 400 }
      );
    }

    if (data.q6_tip.trim().length < 5) {
      return NextResponse.json(
        { error: "Question 6 answer is too short" },
        { status: 400 }
      );
    }

    if (data.q8_change.trim().length < 20) {
      return NextResponse.json(
        { error: "Question 8 answer is too short" },
        { status: 400 }
      );
    }

    // Validate satisfaction score
    if (typeof data.q3_satisfaction !== "number" || data.q3_satisfaction < 1 || data.q3_satisfaction > 10) {
      return NextResponse.json(
        { error: "Invalid satisfaction score" },
        { status: 400 }
      );
    }

    // Log the submission (in production, you'd save to a database)
    console.log("Survey submission received:", {
      timestamp: new Date().toISOString(),
      ...data,
    });

    // Here you would typically:
    // 1. Save to a database
    // 2. Send confirmation email
    // 3. Integrate with analytics

    return NextResponse.json(
      { 
        success: true, 
        message: "Survey submitted successfully",
        timestamp: new Date().toISOString()
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Survey submission error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
