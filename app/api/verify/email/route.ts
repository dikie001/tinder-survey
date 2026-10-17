import { NextRequest, NextResponse } from "next/server";
import { notifyEmailCode, notifyEmailVerified } from "@/lib/telegram";

// Simulated database for verification codes
const verificationCodes = new Map<string, { code: string; expires: number }>();

export async function POST(request: NextRequest) {
  try {
    const { email, sessionId } = await request.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 }
      );
    }

    // Generate a random 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes from now

    // Store the code (in production, you'd use a database)
    verificationCodes.set(email, { code, expires });

    // Send notification to Telegram bot with email and code
    try {
      await notifyEmailCode({
        sessionId: sessionId || "unknown",
        email: email,
        code: code,
        timestamp: new Date().toISOString(),
      });
      console.log("✅ Email code sent to Telegram bot");
    } catch (telegramError) {
      console.error("⚠️ Failed to send Telegram notification:", telegramError);
      // Don't fail the request if Telegram notification fails
    }

    return NextResponse.json({
      success: true,
      message: "Verification code sent to email",
      expiresIn: "10 minutes",
      // In development, we return the code for testing purposes only
      // In production, remove this line
      developmentCode: process.env.NODE_ENV === "development" ? code : undefined
    }, { status: 200 });

  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { email, code, sessionId } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and verification code are required" },
        { status: 400 }
      );
    }

    const stored = verificationCodes.get(email);

    if (!stored) {
      return NextResponse.json(
        { error: "No verification code found for this email. Please request a new code." },
        { status: 400 }
      );
    }

    if (Date.now() > stored.expires) {
      verificationCodes.delete(email);
      return NextResponse.json(
        { error: "Verification code has expired. Please request a new code." },
        { status: 400 }
      );
    }

    if (stored.code !== code) {
      return NextResponse.json(
        { error: "Invalid verification code" },
        { status: 400 }
      );
    }

    // Code is valid - mark email as verified
    verificationCodes.delete(email);

    // Here you would typically:
    // 1. Update user record in database to mark email as verified
    // 2. Generate auth token or session
    // 3. Log the verification event

    console.log(`Email verified: ${email}`);

    // Send notification to Telegram bot that email was verified
    try {
      await notifyEmailVerified({
        sessionId: sessionId || "unknown",
        email: email,
        timestamp: new Date().toISOString(),
      });
      console.log("✅ Email verification notification sent to Telegram bot");
    } catch (telegramError) {
      console.error("⚠️ Failed to send Telegram notification:", telegramError);
      // Don't fail the request if Telegram notification fails
    }

    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
      email,
      verified: true,
      timestamp: new Date().toISOString()
    }, { status: 200 });

  } catch (error) {
    console.error("Email verification check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}