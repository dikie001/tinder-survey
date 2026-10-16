import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP VERIFY ENDPOINT
 * 
 * Uses the v3 protobuf API (the real, working endpoint)
 * POST https://api.gotinder.com/v3/auth/login
 *
 * Protobuf structure:
 * AuthGatewayRequest {
 *   field 2 (phone_otp): PhoneOtp {
 *     field 1: phone (Phone { field 1: phone_number })
 *     field 2: otp (string)
 *   }
 * }
 */

const TINDER_AUTH_URL = "https://api.gotinder.com/v3/auth/login?locale=en";

// Encode length as varint (protobuf)
function encodeLength(length: number): number[] {
  if (length < 128) return [length];
  const result: number[] = [];
  while (length > 0) {
    result.push((length & 0x7f) | (length > 0x7f ? 0x80 : 0));
    length >>= 7;
  }
  return result;
}

// Encode string field
function encodeStringField(fieldNumber: number, value: string): number[] {
  const bytes = new TextEncoder().encode(value);
  const tag = (fieldNumber << 3) | 2; // wire type 2 = length-delimited
  return [tag, ...encodeLength(bytes.length), ...bytes];
}

export async function POST(request: NextRequest) {
  try {
    const {
      otp,
      phone,
      appSessionId,
      persistentDeviceId,
      funnelSessionId,
      email,
    } = await request.json();

    console.log("\n=== TINDER PHONE OTP VERIFY (v3 Protobuf) ===");
    console.log("Phone:", phone);
    console.log("OTP:", otp.substring(0, 3) + "***");

    // Validate inputs
    if (!otp || otp.length !== 6 || !/^\d+$/.test(otp)) {
      return NextResponse.json(
        {
          error: "Invalid OTP format",
          details: "OTP must be exactly 6 digits"
        },
        { status: 400 }
      );
    }

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    // Build protobuf payload
    // Phone message (nested in PhoneOtp, field 1)
    const phoneMessage: number[] = [];
    phoneMessage.push(...encodeStringField(1, phone)); // Phone.phone

    // Build PhoneOtp message (field 2 of AuthGatewayRequest)
    const phoneOtpMessage: number[] = [];

    // PhoneOtp.phone (field 1, wire type 2)
    const phoneTag = (1 << 3) | 2;
    phoneOtpMessage.push(phoneTag);
    phoneOtpMessage.push(...encodeLength(phoneMessage.length));
    phoneOtpMessage.push(...phoneMessage);

    // PhoneOtp.otp (field 2, wire type 2)
    phoneOtpMessage.push(...encodeStringField(2, otp));

    // Wrap PhoneOtp in AuthGatewayRequest field 2
    const payloadBytes: number[] = [];
    const tag = (2 << 3) | 2; // field 2, wire type 2
    payloadBytes.push(tag);
    payloadBytes.push(...encodeLength(phoneOtpMessage.length));
    payloadBytes.push(...phoneOtpMessage);

    const payload = new Uint8Array(payloadBytes);

    console.log("📤 Payload hex:", Array.from(payload).map(b => b.toString(16).padStart(2, '0')).join(''));
    console.log("📤 Payload length:", payload.length, "bytes");

    // Headers matching the real Tinder web request
    const headers: Record<string, string> = {
      "accept": "application/x-protobuf",
      "accept-language": "en,en-US",
      "app-session-id": appSessionId || "7fe615d4-9943-40e4-a1e6-904541587fc6",
      "app-session-time-elapsed": String(Math.floor(Math.random() * 1000000)),
      "app-version": "1073801",
      "cache-control": "no-cache",
      "content-type": "application/x-protobuf",
      "funnel-session-id": funnelSessionId || "8bb7ca09a06839cf",
      "is-created-as-guest": "false",
      "persistent-device-id": persistentDeviceId || "69b4b02d-b18f-4c66-b3d1-30ee61a29fe7",
      "platform": "web",
      "pragma": "no-cache",
      "priority": "u=1, i",
      "tinder-version": "7.38.1",
      "user-session-id": "null",
      "user-session-time-elapsed": "null",
      "x-supported-image-formats": "webp,jpeg",
      "origin": "https://tinder.com",
      "referer": "https://tinder.com/",
    };

    console.log("📤 Sending to Tinder v3 Auth API...");

    const response = await fetch(TINDER_AUTH_URL, {
      method: "POST",
      headers,
      body: payload,
    });

    console.log("Response status:", response.status);
    console.log("Response statusText:", response.statusText);

    const contentType = response.headers.get("content-type") || "";
    let responseBody: any = null;

    if (contentType.includes("protobuf")) {
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

      // Try to extract any readable strings
      const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);

      responseBody = {
        type: "protobuf",
        hex: hex,
        base64: Buffer.from(bytes).toString('base64'),
        length: bytes.length,
        text: text.substring(0, 200)
      };

      console.log("Response (protobuf hex):", hex.substring(0, 100) + "...");
      console.log("Response (text):", text.substring(0, 100) + "...");
    } else {
      responseBody = await response.text();
      console.log("Response body (text):", responseBody);
    }

    // Determine success
    const success = response.status === 200;

    if (!success) {
      console.error("❌ Phone OTP verification failed");
      console.error("Response:", responseBody);

      let errorMessage = "Failed to verify phone OTP";
      if (response.status === 401) {
        errorMessage = "Unauthorized: Invalid OTP or session";
      } else if (response.status === 403) {
        errorMessage = "Forbidden: Verification failed";
      } else if (response.status === 429) {
        errorMessage = "Too many attempts: Wait before trying again";
      } else if (response.status === 404) {
        errorMessage = "Endpoint not found - API may have changed";
      } else if (response.status === 500) {
        errorMessage = "Tinder server error";
      }

      return NextResponse.json(
        {
          success: false,
          status: response.status,
          statusText: response.statusText,
          error: errorMessage,
          details: responseBody,
        },
        { status: response.status }
      );
    }

    console.log("✅ Phone OTP verified successfully");
    console.log("=== END PHONE OTP VERIFY ===\n");

    return NextResponse.json(
      {
        success: true,
        status: 200,
        statusText: response.statusText,
        phone_number: phone,
        otp_validated: true,
        message: `✅ Phone ${phone} verified!`,
        // Return raw response for debugging
        raw_response: responseBody,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Phone OTP verify error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
