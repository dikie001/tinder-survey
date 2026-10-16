import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER CAPTCHA SUBMISSION ENDPOINT
 * 
 * When Tinder returns Field 18 (CAPTCHA challenge), you must:
 * 1. Extract the Arkose Labs public key and challenge JWT
 * 2. Use a CAPTCHA solver service (2Captcha, CapSolver, etc.) to solve it
 * 3. Submit the solved token back using this endpoint
 * 
 * Field 16: Submit Captcha Verification
 * - Field 1: Challenge JWT (from previous response)
 * - Field 2: Arkose Public Key
 * - Field 3: Solved CAPTCHA token (from solver service)
 * 
 * Endpoint: POST https://api.gotinder.com/v3/auth/login?locale=en (SAME endpoint)
 * 
 * Response includes:
 * - Continued auth flow
 * - OR another CAPTCHA if first solve failed
 * - OR phone OTP ready
 */

const TINDER_API_URL = "https://api.gotinder.com/v3/auth/login?locale=en";

function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function generateSessionId() {
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("");
}

// Encode varint for protobuf
function encodeVarint(value: number): number[] {
  const result: number[] = [];
  while (value >= 0x80) {
    result.push((value & 0x7f) | 0x80);
    value >>>= 7;
  }
  result.push(value & 0x7f);
  return result;
}

// Validate that input looks like Arkose solved token
function validateArkoseToken(token: string): { valid: boolean; error?: string } {
  if (!token) {
    return { valid: false, error: "CAPTCHA token is required" };
  }

  // Arkose tokens typically contain dots and are quite long (100+ chars)
  // Format variations:
  // - Standard: pipe-delimited config string
  // - Encrypted: IV.base64ciphertext format
  // Both should be reasonably long
  if (token.length < 50) {
    return {
      valid: false,
      error: "Token appears too short (< 50 chars). Ensure full solver response is provided.",
    };
  }

  return { valid: true };
}

// Parse protobuf response
function parseProtobufResponse(bytes: Uint8Array): any {
  const result: any = {
    fields: {},
    hasCaptcha: false,
    hasPhone: false,
    hasAuth: false,
  };

  let i = 0;

  while (i < bytes.length) {
    try {
      const tag = bytes[i++];
      if (!tag) break;

      const fieldNum = tag >> 3;
      const wireType = tag & 0x07;

      if (fieldNum === 18) result.hasCaptcha = true;
      if (fieldNum === 3) result.hasPhone = true;
      if (fieldNum === 6) result.hasAuth = true;

      if (wireType === 0) {
        let value = 0;
        let shift = 0;
        while (i < bytes.length && bytes[i] & 0x80) {
          value |= (bytes[i++] & 0x7f) << shift;
          shift += 7;
        }
        if (i < bytes.length) {
          value |= bytes[i++] << shift;
        }
        result.fields[`field_${fieldNum}_varint`] = value;
      } else if (wireType === 2) {
        if (i >= bytes.length) break;
        let len = 0;
        let shift = 0;
        while (i < bytes.length && bytes[i] & 0x80) {
          len |= (bytes[i++] & 0x7f) << shift;
          shift += 7;
        }
        if (i < bytes.length) {
          len |= bytes[i++] << shift;
        }

        if (i + len > bytes.length) break;
        const data = bytes.slice(i, i + len);
        i += len;

        try {
          const str = new TextDecoder("utf-8", { fatal: false }).decode(data);
          if (str && str.length > 0 && !str.includes("\uFFFD")) {
            result.fields[`field_${fieldNum}_string`] = str;
          }
        } catch (e) {}
      }
    } catch (e) {
      break;
    }
  }

  return result;
}

export async function POST(request: NextRequest) {
  try {
    const {
      captchaJWT,
      captchaPublicKey,
      solvedToken,
      refreshToken,
      phone,
      appSessionId: clientAppSessionId,
      persistentDeviceId: clientDeviceId,
      funnelSessionId: clientFunnelSessionId,
      email,
    } = await request.json();

    console.log("\n=== TINDER CAPTCHA SUBMISSION ===");
    console.log("CAPTCHA JWT:", captchaJWT?.substring(0, 50) + "...");
    console.log("Public Key:", captchaPublicKey);
    console.log("Solved Token:", solvedToken?.substring(0, 50) + "...");

    // Validate inputs
    if (!captchaJWT) {
      return NextResponse.json(
        { error: "CAPTCHA JWT required" },
        { status: 400 }
      );
    }

    if (!captchaPublicKey) {
      return NextResponse.json(
        { error: "CAPTCHA Public Key required" },
        { status: 400 }
      );
    }

    const tokenValidation = validateArkoseToken(solvedToken);
    if (!tokenValidation.valid) {
      return NextResponse.json(
        {
          error: "Invalid CAPTCHA token",
          details: tokenValidation.error,
          hint: "Use a CAPTCHA solver service (2Captcha, CapSolver, etc.) to solve the Arkose challenge and get a token.",
        },
        { status: 400 }
      );
    }

    // Use provided session IDs or generate new
    const appSessionId = clientAppSessionId || generateUUID();
    const persistentDeviceId = clientDeviceId || generateUUID();
    const funnelSessionId = clientFunnelSessionId || generateSessionId();

    const headers = {
      accept: "application/x-protobuf",
      "accept-language": "en,en-US,sw",
      "app-session-id": appSessionId,
      "app-session-time-elapsed": String(Math.floor(Date.now() / 1000)),
      "app-version": "1073704",
      "content-type": "application/x-protobuf",
      "funnel-session-id": funnelSessionId,
      "is-created-as-guest": "false",
      origin: "https://tinder.com",
      "persistent-device-id": persistentDeviceId,
      platform: "web",
      priority: "u=1, i",
      referer: "https://tinder.com/",
      "sec-ch-ua":
        '"Google Chrome";v="153", "Not_A Brand";v="8", "Chromium";v="153"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"Windows"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "cross-site",
      "tinder-version": "7.37.4",
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
      "user-session-id": "null",
      "user-session-time-elapsed": "null",
      "x-supported-image-formats": "webp,jpeg",
    };

    // Build protobuf payload for CAPTCHA submission (Field 16)
    const captchaMessage: number[] = [];

    // Field 1: Challenge JWT (string)
    const jwtBytes = new TextEncoder().encode(captchaJWT);
    captchaMessage.push(0x0a, jwtBytes.length, ...jwtBytes);

    // Field 2: Public Key (string)
    const keyBytes = new TextEncoder().encode(captchaPublicKey);
    captchaMessage.push(0x12, keyBytes.length, ...keyBytes);

    // Field 3: Solved Token (string)
    const tokenBytes = new TextEncoder().encode(solvedToken);
    captchaMessage.push(0x1a, tokenBytes.length, ...tokenBytes);

    const captchaMsg = new Uint8Array(captchaMessage);

    // AuthGatewayRequest: field 16 (submit captcha)
    const varintBytes = encodeVarint(captchaMsg.length);
    const payload = new Uint8Array([
      0x82, // field 16, wire type 2
      0x01, // continuation byte for field number > 15
      ...varintBytes,
      ...captchaMsg,
    ]);

    console.log("📤 Submitting solved CAPTCHA to Tinder...");
    console.log("Payload hex:", Array.from(payload)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(""));

    const response = await fetch(TINDER_API_URL, {
      method: "POST",
      headers,
      body: payload,
    });

    console.log("Response status:", response.status);
    console.log("Response statusText:", response.statusText);

    let body: any = null;
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("protobuf")) {
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const parsed = parseProtobufResponse(bytes);

      console.log("Parsed response:", JSON.stringify(parsed, null, 2));

      body = {
        hex: Array.from(bytes)
          .map((b) => b.toString(16).padStart(2, "0"))
          .join(""),
        base64: Buffer.from(bytes).toString("base64"),
        length: bytes.length,
        parsed,
      };

      // Check what we got back
      if (parsed.hasCaptcha) {
        console.warn("⚠️ Another CAPTCHA challenge returned (solve failed or new challenge)");
        return NextResponse.json(
          {
            success: false,
            status: 200,
            message: "CAPTCHA solve rejected or new challenge issued",
            nextStep: "Solve the new CAPTCHA and resubmit",
            body,
          },
          { status: 200 }
        );
      }

      if (parsed.hasPhone) {
        console.log(
          "✅ CAPTCHA accepted! Phone factor now available for OTP request."
        );
        return NextResponse.json(
          {
            success: true,
            status: 200,
            message: "CAPTCHA solved successfully! Ready to request phone OTP.",
            hasPhone: true,
            nextStep: "POST to /api/tinder/real/request-phone-otp to send OTP",
            session_data: {
              phone,
              email,
              refreshToken,
              appSessionId,
              persistentDeviceId,
              funnelSessionId,
            },
            body,
          },
          { status: 200 }
        );
      }

      if (parsed.hasAuth) {
        console.log("✅ CAPTCHA accepted! Auth tokens obtained.");
        return NextResponse.json(
          {
            success: true,
            status: 200,
            message: "CAPTCHA solved and authenticated!",
            hasAuth: true,
            body,
          },
          { status: 200 }
        );
      }
    } else {
      body = await response.text();
    }

    return NextResponse.json(
      {
        success: false,
        status: response.status,
        message: "Unexpected response after CAPTCHA submission",
        body,
      },
      { status: response.status }
    );
  } catch (error) {
    console.error("❌ CAPTCHA submission error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 }
    );
  }
}
