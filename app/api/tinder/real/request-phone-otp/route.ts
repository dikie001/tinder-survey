import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP - v2 SMS API (THE REAL ENDPOINT)
 * 
 * CRITICAL: After email verification, you CANNOT request phone OTP
 * Phone OTP is for PRIMARY authentication only, not post-email
 * 
 * This endpoint does a FRESH phone authentication (not email+phone)
 * Uses v2 SMS API which Tinder still supports
 */

const SEND_OTP_URL = "https://api.gotinder.com/v2/auth/sms/send?auth_type=sms";

function normalizePhoneNumber(phone: string): { valid: boolean; formatted: string; error?: string } {
  if (!phone) return { valid: false, formatted: "", error: "Phone required" };

  const cleaned = phone.replace(/[\s\-().+]/g, "");
  if (!cleaned.match(/^\d{10,15}$/)) {
    return { valid: false, formatted: "", error: "Must be 10-15 digits" };
  }

  return { valid: true, formatted: "+" + cleaned };
}

export async function POST(request: NextRequest) {
  try {
    const { phone } = await request.json();

    console.log("\n=== PHONE OTP REQUEST (v2 SMS API) ===");
    console.log("Phone:", phone);

    const phoneValidation = normalizePhoneNumber(phone);
    if (!phoneValidation.valid) {
      return NextResponse.json({ error: phoneValidation.error, received: phone }, { status: 400 });
    }

    const normalizedPhone = phoneValidation.formatted;
    console.log("✅ Phone:", normalizedPhone);

    // v2 API uses JSON, NOT protobuf
    const payload = {
      phone_number: normalizedPhone,
      auth_type: "sms",
      locale: "en"
    };

    console.log("📤 Sending to Tinder v2 SMS API...");
    console.log("Payload:", JSON.stringify(payload));

    const response = await fetch(SEND_OTP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "Tinder/7.37.4 (iPhone; iOS 15.0; Scale/2.00)",
      },
      body: JSON.stringify(payload),
    });

    console.log("Response status:", response.status);

    let responseBody: any;
    try {
      responseBody = await response.json();
    } catch (e) {
      responseBody = await response.text();
    }

    console.log("Response body:", JSON.stringify(responseBody, null, 2));

    if (response.status === 200 && responseBody?.data?.sms_sent === true) {
      console.log("✅ SMS OTP SENT!");
      return NextResponse.json({
        success: true,
        status: 200,
        message: `Phone OTP sent to ${normalizedPhone}`,
        phone: normalizedPhone,
        otp_length: responseBody?.data?.otp_length || 6,
        body: responseBody
      });
    }

    if (response.status === 200) {
      console.log("⚠️ Status 200 but sms_sent is false");
      return NextResponse.json({
        success: false,
        status: 200,
        message: "SMS not sent (returned false)",
        details: responseBody,
        phone: normalizedPhone
      }, { status: 400 });
    }

    console.error("❌ Tinder error:", response.status);
    return NextResponse.json({
      success: false,
      status: response.status,
      message: `Tinder API error: ${response.status}`,
      details: responseBody,
      phone: normalizedPhone
    }, { status: response.status });

  } catch (error) {
    console.error("❌ Error:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
