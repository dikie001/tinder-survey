import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, email, phone, fullName, emailVerified, phoneVerified } = body as {
      sessionId?: string;
      email?: string;
      phone?: string;
      fullName?: string;
      emailVerified?: boolean;
      phoneVerified?: boolean;
    };

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid or missing sessionId" },
        { status: 400 }
      );
    }

    console.log("👤 Saving user info:", { sessionId });

    // Call Convex mutation with proper API reference
    const result = await convex.mutation(api.sessions.saveUserInfo, {
      sessionId,
      email,
      phone,
      fullName,
      emailVerified,
      phoneVerified,
    });

    console.log("✅ User info saved:", result);

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("❌ Error saving user info:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
