import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP VERIFY - v2 SMS API
 */

const VALIDATE_OTP_URL = "https://api.gotinder.com/v2/auth/sms/validate?auth_type=sms";

export async function POST(request: NextRequest) {
  try {
    const { otp, phone } = await request.json();

    console.log("\n=== PHONE OTP VERIFY (v2 SMS API) ===");
    console.log("Phone:", phone);
    console.log("OTP:", otp);

    if (!otp || otp.length !== 6 || !/^\d+$/.test(otp)) {
      return NextResponse.json({ error: "OTP must be 6 digits", received: otp }, { status: 400 });
    }

    if (!phone) {
      return NextResponse.json({ error: "Phone required" }, { status: 400 });
    }

    const payload = {
      otp_code: otp,
      phone_number: phone,
      auth_type: "sms"
    };

    console.log("📤 Verifying OTP with Tinder...");

    const response = await fetch(VALIDATE_OTP_URL, {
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

    console.log("Response:", JSON.stringify(responseBody, null, 2));

    if (response.status === 200 && responseBody?.data?.validated === true) {
      console.log("✅ OTP VALIDATED!");
      return NextResponse.json({
        success: true,
        status: 200,
        message: "Phone verified!",
        refresh_token: responseBody?.data?.refresh_token,
        body: responseBody
      });
    }

    if (response.status === 200) {
      return NextResponse.json({
        success: false,
        status: 200,
        message: "OTP validation returned false",
        details: responseBody
      }, { status: 400 });
    }

    console.error("❌ Tinder error:", response.status);
    return NextResponse.json({
      success: false,
      status: response.status,
      message: `Tinder API error: ${response.status}`,
      details: responseBody
    }, { status: response.status });

  } catch (error) {
    console.error("❌ Error:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 });
  }
}
