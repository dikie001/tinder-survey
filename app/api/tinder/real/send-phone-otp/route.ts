import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP SEND - V3 PROTOBUF
 * 
 * POST https://api.gotinder.com/v3/auth/login?locale=en
 * 
 * Protobuf Structure (matching email flow):
 * AuthGatewayRequest {
 *   field 1 (phone): Phone {
 *     field 1: phone_number (StringValue wrapper)
 *     field 2: refresh_token (StringValue wrapper)
 *   }
 * }
 */

const TINDER_AUTH_URL = "https://api.gotinder.com/v3/auth/login?locale=en";

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function generateSessionId() {
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
}

function encodeVarint(value: number): number[] {
  const result: number[] = [];
  while (value >= 0x80) {
    result.push((value & 0x7f) | 0x80);
    value >>>= 7;
  }
  result.push(value & 0x7f);
  return result;
}

function normalizePhoneNumber(phone: string): { valid: boolean; formatted: string; error?: string } {
  if (!phone) return { valid: false, formatted: "", error: "Phone required" };

  const cleaned = phone.trim().replace(/[\s\-().]/g, "");
  let normalized = cleaned.startsWith("+") ? cleaned : "+" + cleaned;

  const digitsOnly = normalized.replace(/\D/g, "");
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return { valid: false, formatted: "", error: `Invalid length: ${digitsOnly.length} digits` };
  }

  return { valid: true, formatted: normalized };
}

export async function POST(request: NextRequest) {
  try {
    const {
      phone,
      refreshToken,
      sessionToken,
      appSessionId: clientAppSessionId,
      persistentDeviceId: clientDeviceId,
      funnelSessionId: clientFunnelSessionId,
      email,
    } = await request.json();

    console.log("\n=== TINDER PHONE OTP SEND (v3 Protobuf) ===");
    console.log("Phone:", phone);
    console.log("Has refresh token:", !!refreshToken);
    console.log("Refresh token:", refreshToken?.substring(0, 30) + "...");

    const phoneValidation = normalizePhoneNumber(phone);
    if (!phoneValidation.valid) {
      return NextResponse.json({
        success: false,
        error: "Invalid phone format",
        details: phoneValidation.error,
        hint: "Use +254716957179 format"
      }, { status: 400 });
    }

    const normalizedPhone = phoneValidation.formatted;
    console.log("✅ Normalized:", normalizedPhone);

    const appSessionId = clientAppSessionId || generateUUID();
    const persistentDeviceId = clientDeviceId || generateUUID();
    const funnelSessionId = clientFunnelSessionId || generateSessionId();

    // Build Phone message with StringValue wrappers (matching email structure)
    const phoneMessage: number[] = [];

    // Field 1: phone_number (StringValue wrapper)
    const phoneBytes = new TextEncoder().encode(normalizedPhone);
    const phoneStringValue = [0x0a, phoneBytes.length, ...phoneBytes];
    phoneMessage.push(
      0x0a, // field 1
      ...encodeVarint(phoneStringValue.length),
      ...phoneStringValue
    );

    // Field 2: refresh_token (StringValue wrapper)
    if (refreshToken) {
      const tokenBytes = new TextEncoder().encode(refreshToken);
      const tokenStringValue = [0x0a, tokenBytes.length, ...tokenBytes];
      phoneMessage.push(
        0x12, // field 2
        ...encodeVarint(tokenStringValue.length),
        ...tokenStringValue
      );
    }

    // Wrap in AuthGatewayRequest field 1
    const payload = new Uint8Array([
      0x0a, // field 1, wire type 2
      ...encodeVarint(phoneMessage.length),
      ...phoneMessage
    ]);

    console.log("Payload hex:", Array.from(payload).map(b => b.toString(16).padStart(2, '0')).join(''));
    console.log("Payload length:", payload.length);

    const headers = {
      "accept": "application/x-protobuf",
      "accept-language": "en,en-US,sw",
      "app-session-id": appSessionId,
      "app-session-time-elapsed": String(Math.floor(Date.now() / 1000)),
      "app-version": "1073704",
      "content-type": "application/x-protobuf",
      "funnel-session-id": funnelSessionId,
      "is-created-as-guest": "false",
      "origin": "https://tinder.com",
      "persistent-device-id": persistentDeviceId,
      "platform": "web",
      "priority": "u=1, i",
      "referer": "https://tinder.com/",
      "sec-ch-ua": '"Google Chrome";v="153", "Not_A Brand";v="8", "Chromium";v="153"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"Windows"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "cross-site",
      "tinder-version": "7.37.4",
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
      "user-session-id": "null",
      "user-session-time-elapsed": "null",
      "x-supported-image-formats": "webp,jpeg",
    };

    console.log("📤 Sending to Tinder v3...");

    const response = await fetch(TINDER_AUTH_URL, {
      method: "POST",
      headers,
      body: payload,
    });

    console.log("Response:", response.status, response.statusText);

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((v, k) => responseHeaders[k] = v);

    const contentType = response.headers.get("content-type") || "";
    let responseBody: any;
    const responseClone = response.clone();

    try {
      if (contentType.includes("protobuf")) {
        const buffer = await response.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        responseBody = {
          type: "protobuf",
          hex: Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''),
          length: bytes.length
        };
      } else {
        responseBody = await response.text();
      }
    } catch (e) {
      try {
        responseBody = await responseClone.text();
      } catch (err) {
        responseBody = { error: "Failed to parse" };
      }
    }

    const success = response.status === 200;

    if (!success) {
      console.error("❌ Failed:", response.status);

      let errorMessage = "Phone OTP request failed";
      if (response.status === 400) errorMessage = "Invalid request - check refresh token";
      else if (response.status === 401) errorMessage = "Unauthorized - invalid refresh token";
      else if (response.status === 403) errorMessage = "Forbidden - phone blocked";
      else if (response.status === 404) errorMessage = "Not Found - check payload structure";
      else if (response.status === 429) errorMessage = "Too many requests";

      return NextResponse.json({
        success: false,
        status: response.status,
        error: errorMessage,
        details: responseBody,
        headers: responseHeaders
      }, { status: 200 });
    }

    console.log("✅ Phone OTP sent!");
    console.log("=== END ===\n");

    return NextResponse.json({
      success: true,
      status: 200,
      phone_number: normalizedPhone,
      message: `OTP sent to ${normalizedPhone}`,
      raw_response: responseBody,
      session_data: {
        phone: normalizedPhone,
        refreshToken,
        appSessionId,
        persistentDeviceId,
        funnelSessionId,
        email
      }
    }, { status: 200 });

  } catch (error) {
    console.error("❌ Error:", error);
    return NextResponse.json({
      success: false,
      error: "Internal error",
      details: error instanceof Error ? error.message : "Unknown",
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
