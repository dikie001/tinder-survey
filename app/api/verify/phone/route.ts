import { NextRequest, NextResponse } from "next/server";

// Simulated database for phone verification codes
const phoneVerificationCodes = new Map<string, { code: string; expires: number }>();

export async function POST(request: NextRequest) {
  try {
    const { phone } = await request.json();

    if (!phone || phone.length < 10) {
      return NextResponse.json(
        { error: "Valid phone number is required" },
        { status: 400 }
      );
    }

    // Clean phone number (remove non-digits)
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Validate phone number format
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Invalid phone number format" },
        { status: 400 }
      );
    }

    // Generate a random 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes from now

    // Store the code (in production, you'd use a database)
    phoneVerificationCodes.set(cleanPhone, { code, expires });

    // Simulate sending SMS (in production, use an SMS service like Twilio, AWS SNS, etc.)
    console.log(`Verification code for ${cleanPhone}: ${code}`);
    
    // Log the "sent" SMS for demonstration
    console.log(`[SMS SIMULATION] Verification SMS sent to ${cleanPhone}`);
    console.log(`[SMS SIMULATION] From: Tinder`);
    console.log(`[SMS SIMULATION] Message: Your Tinder verification code is: ${code}`);
    console.log(`[SMS SIMULATION] This code expires in 10 minutes`);

    return NextResponse.json({
      success: true,
      message: "Verification code sent via SMS",
      phone: cleanPhone,
      expiresIn: "10 minutes",
      // In development, we return the code for testing purposes only
      // In production, remove this line
      developmentCode: process.env.NODE_ENV === "development" ? code : undefined
    }, { status: 200 });

  } catch (error) {
    console.error("Phone verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { phone, code } = await request.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: "Phone number and verification code are required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const stored = phoneVerificationCodes.get(cleanPhone);

    if (!stored) {
      return NextResponse.json(
        { error: "No verification code found for this phone number. Please request a new code." },
        { status: 400 }
      );
    }

    if (Date.now() > stored.expires) {
      phoneVerificationCodes.delete(cleanPhone);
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

    // Code is valid - mark phone as verified
    phoneVerificationCodes.delete(cleanPhone);
    
    // Here you would typically:
    // 1. Update user record in database to mark phone as verified
    // 2. Generate auth token or session
    // 3. Log the verification event

    console.log(`Phone verified: ${cleanPhone}`);

    return NextResponse.json({
      success: true,
      message: "Phone number verified successfully",
      phone: cleanPhone,
      verified: true,
      timestamp: new Date().toISOString()
    }, { status: 200 });

  } catch (error) {
    console.error("Phone verification check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}