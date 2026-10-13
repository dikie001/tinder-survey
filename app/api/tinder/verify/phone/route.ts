import { NextRequest, NextResponse } from "next/server";

// Tinder API Configuration
const TINDER_API_BASE = "https://api.gotinder.com";
const TINDER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
  "Accept": "application/x-protobuf",
  "Content-Type": "application/x-protobuf",
  "app-version": "1073704",
  "platform": "web",
  "tinder-version": "7.37.4",
  "origin": "https://tinder.com",
  "referer": "https://tinder.com/",
};

// Tinder SMS endpoints from documentation
const TINDER_SMS_SEND_URL = "https://api.gotinder.com/v2/auth/sms/send?auth_type=sms";
const TINDER_SMS_VALIDATE_URL = "https://api.gotinder.com/v2/auth/sms/validate?auth_type=sms";
const TINDER_SMS_LOGIN_URL = "https://api.gotinder.com/v2/auth/login/sms";

export async function POST(request: NextRequest) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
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

    // Simulate Tinder SMS verification
    console.log(`[TINDER SIMULATION] Sending SMS verification to: ${cleanPhone}`);
    
    // Tinder would send a real SMS here via their API
    // For simulation, we'll generate a code and log it
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    console.log(`[TINDER SIMULATION] SMS sent to ${cleanPhone}`);
    console.log(`[TINDER SIMULATION] From: Tinder`);
    console.log(`[TINDER SIMULATION] Message: Your Tinder verification code is: ${code}`);
    console.log(`[TINDER SIMULATION] Code: ${code}`);

    // In a real implementation, you would call:
    // fetch(TINDER_SMS_SEND_URL, {
    //   method: "POST",
    //   headers: TINDER_HEADERS,
    //   body: JSON.stringify({ phone: cleanPhone })
    // });

    // Simulate Tinder API response
    return NextResponse.json({
      success: true,
      message: "Verification SMS sent from Tinder",
      phone: cleanPhone,
      tinder_response_simulation: {
        status: "sent",
        method: "sms",
        expires_in: 600, // 10 minutes
        development_code: process.env.NODE_ENV === "development" ? code : undefined,
        // Real Tinder response would include:
        // refresh_token: "tinder_refresh_token_...",
        // data: { sms_sent: true }
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Tinder phone verification error:", error);
    return NextResponse.json(
      { error: "Failed to send Tinder verification SMS" },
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

    // Simulate Tinder SMS verification validation
    console.log(`[TINDER SIMULATION] Verifying SMS code for: ${cleanPhone}`);
    console.log(`[TINDER SIMULATION] Code: ${code}`);
    
    // In real Tinder, this would call their validate endpoint
    // For now, accept any 6-digit code for simulation
    if (code.length !== 6 || !/^\d+$/.test(code)) {
      return NextResponse.json(
        { error: "Invalid verification code format" },
        { status: 400 }
      );
    }

    // Simulate successful Tinder verification
    console.log(`[TINDER SIMULATION] Phone verified successfully: ${cleanPhone}`);
    
    // In a real implementation, after validating SMS, you would call login endpoint
    // fetch(TINDER_SMS_LOGIN_URL, {
    //   method: "POST",
    //   headers: TINDER_HEADERS,
    //   body: JSON.stringify({ phone: cleanPhone, code })
    // });

    return NextResponse.json({
      success: true,
      message: "Phone verified with Tinder",
      phone: cleanPhone,
      verified: true,
      timestamp: new Date().toISOString(),
      tinder_response_simulation: {
        status: "verified",
        auth_token: `tinder_auth_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        refresh_token: `tinder_refresh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: `tinder_user_${Date.now()}`,
        is_phone_verified: true,
        // Real Tinder response includes:
        // api_token: "tinder_api_token_...",
        // data: { _id: "user_id_..." }
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Tinder phone verification check error:", error);
    return NextResponse.json(
      { error: "Failed to verify with Tinder" },
      { status: 500 }
    );
  }
}