import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP SEND ENDPOINT
 * 
 * Uses the v3 protobuf API (the real, working endpoint)
 * POST https://api.gotinder.com/v3/auth/login
 *
 * Protobuf structure:
 * AuthGatewayRequest {
 *   field 1 (phone): Phone {
 *     field 1: phone_number (string)
 *     field 2: session_token (JWT string from email verification)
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

// Validate and normalize phone number
function normalizePhoneNumber(phone: string): { valid: boolean; formatted: string; error?: string } {
  if (!phone) {
    return { valid: false, formatted: "", error: "Phone number is required" };
  }

  // Remove whitespace and common formatting
  const cleaned = phone.trim().replace(/[\s\-().]/g, "");

  // Must start with + or digit
  let normalized = cleaned;
  if (!normalized.startsWith("+") && !normalized.match(/^\d+$/)) {
    return { valid: false, formatted: "", error: "Invalid phone format" };
  }

  // Add + prefix if missing
  if (!normalized.startsWith("+")) {
    normalized = "+" + normalized;
  }

  // Must be 10-15 digits (E.164 standard)
  const digitsOnly = normalized.replace(/\D/g, "");
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return {
      valid: false,
      formatted: "",
      error: `Phone number must have 10-15 digits (got ${digitsOnly.length})`
    };
  }

  return { valid: true, formatted: normalized };
}

export async function POST(request: NextRequest) {
  try {
    const {
      phone,
      sessionToken, // JWT token from email verification
      refreshToken,
      appSessionId,
      persistentDeviceId,
      funnelSessionId,
      email,
    } = await request.json();

    console.log("\n=== TINDER PHONE OTP SEND (v3 Protobuf) ===");
    console.log("Phone:", phone);
    console.log("Email:", email);
    console.log("Session Token:", sessionToken?.substring(0, 30) + "...");

    // Validate phone number
    const phoneValidation = normalizePhoneNumber(phone);
    if (!phoneValidation.valid) {
      console.error("❌ Phone validation failed:", phoneValidation.error);
      return NextResponse.json(
        { 
          error: "Invalid phone number format",
          details: phoneValidation.error,
          hint: "Use international format: +1 (555) 123-4567 or +44 20 7946 0958"
        },
        { status: 400 }
      );
    }

    const normalizedPhone = phoneValidation.formatted;
    console.log("✅ Phone normalized:", normalizedPhone);

    // Build protobuf payload
    // Phone message (field 1 of Phone)
    const phoneMessage: number[] = [];
    phoneMessage.push(...encodeStringField(1, normalizedPhone)); // Phone.phone

    // If we have a session token, add it as field 2
    if (sessionToken) {
      phoneMessage.push(...encodeStringField(2, sessionToken)); // Phone.session_token
    }

    // Wrap in AuthGatewayRequest field 1
    const payloadBytes: number[] = [];
    const tag = (1 << 3) | 2; // field 1, wire type 2
    payloadBytes.push(tag);
    payloadBytes.push(...encodeLength(phoneMessage.length));
    payloadBytes.push(...phoneMessage);

    const payload = new Uint8Array(payloadBytes);

    console.log("📤 Payload hex:", Array.from(payload).map(b => b.toString(16).padStart(2, '0')).join(''));
    console.log("📤 Payload length:", payload.length, "bytes");

    // Headers matching the real Tinder web request
    const headers: Record<string, string> = {
      "accept": "application/x-protobuf",
      "accept-language": "en,en-US",
      "app-session-id": appSessionId || "7fe615d4-9943-40e4-a1e6-904541587fc6",
      "app-session-time-elapsed": String(Math.floor(Math.random() * 1000000)), // Random elapsed time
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
      console.error("❌ Phone OTP send failed");
      console.error("Response:", responseBody);

      let errorMessage = "Failed to send phone OTP";
      if (response.status === 401) {
        errorMessage = "Unauthorized: Invalid session or refresh token";
      } else if (response.status === 403) {
        errorMessage = "Forbidden: Phone may be blocked or already verified";
      } else if (response.status === 429) {
        errorMessage = "Too many requests: Wait before trying again";
      } else if (response.status === 404) {
        errorMessage = "Endpoint not found - API may have changed";
      } else if (response.status === 500) {
        errorMessage = "Tinder server error: Internal error or invalid phone format";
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

    console.log("✅ Phone OTP request accepted by Tinder");
    console.log("=== END PHONE OTP SEND ===\n");

    return NextResponse.json(
      {
        success: true,
        status: 200,
        statusText: response.statusText,
        phone_number: normalizedPhone,
        otp_length: 6,
        expires_in: 600, // 10 minutes
        message: `✅ OTP sent to ${normalizedPhone}`,
        // Return raw response for debugging
        raw_response: responseBody,
        // Session data for verification step
        session_data: {
          phone: normalizedPhone,
          sessionToken: sessionToken,
          refreshToken: refreshToken,
          appSessionId: appSessionId,
          persistentDeviceId: persistentDeviceId,
          funnelSessionId: funnelSessionId,
          email: email,
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Phone OTP send error:", error);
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
