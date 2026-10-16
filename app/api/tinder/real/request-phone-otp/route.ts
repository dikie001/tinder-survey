import { NextRequest, NextResponse } from "next/server";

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

    console.log("\n=== PHONE OTP REQUEST ===");
    console.log("Phone:", phone);

    const phoneValidation = normalizePhoneNumber(phone);
    if (!phoneValidation.valid) {
      return NextResponse.json({ error: phoneValidation.error }, { status: 400 });
    }

    const normalizedPhone = phoneValidation.formatted;
    console.log("Normalized:", normalizedPhone);

    const payload = {
      phone_number: normalizedPhone,
    };

    console.log("📤 Sending...");
    const response = await fetch(SEND_OTP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Tinder/7.37.4",
      },
      body: JSON.stringify(payload),
    });

    console.log("Status:", response.status);

    const responseText = await response.text();
    console.log("RAW RESPONSE:", responseText);

    return NextResponse.json({
      status: response.status,
      raw: responseText,
      headers: Object.fromEntries(response.headers.entries()),
    }, { status: 200 });

  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Error"
    }, { status: 500 });
  }
}
