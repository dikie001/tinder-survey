import { NextRequest } from "next/server";

const TINDER_API_URL = "https://api.gotinder.com/v3/auth/login?locale=en";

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

// Encode varint (for lengths > 127)
function encodeVarint(value: number): number[] {
  const result: number[] = [];
  while (value > 0x7f) {
    result.push((value & 0x7f) | 0x80);
    value >>= 7;
  }
  result.push(value & 0x7f);
  return result;
}

export async function POST(request: NextRequest) {
  try {
    const { otp, email, refreshToken } = await request.json();

    const headers = {
      "accept": "application/x-protobuf",
      "accept-language": "en,en-US",
      "app-session-id": generateUUID(),
      "app-session-time-elapsed": String(Date.now()),
      "app-version": "1073704",
      "content-type": "application/x-protobuf",
      "funnel-session-id": generateSessionId(),
      "is-created-as-guest": "false",
      "origin": "https://tinder.com",
      "persistent-device-id": generateUUID(),
      "platform": "web",
      "referer": "https://tinder.com/",
      "tinder-version": "7.37.4",
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
      "user-session-id": "null",
      "user-session-time-elapsed": "null",
      "x-supported-image-formats": "webp,jpeg",
    };

    // EmailOtp message structure (from real Tinder):
    // field 1 (email - StringValue)
    // field 2 (otp - string)
    // field 3 (refresh_token - StringValue)

    const otpBytes = new TextEncoder().encode(otp);
    const emailOtpMessage: number[] = [];

    // Field 1: email (StringValue wrapper)
    if (email) {
      const emailBytes = new TextEncoder().encode(email);
      // StringValue: field 1 contains the actual string value
      const stringValueContent = [0x0a, emailBytes.length, ...emailBytes];
      emailOtpMessage.push(
        0x0a, // field 1, wire type 2
        ...encodeVarint(stringValueContent.length),
        ...stringValueContent
      );
    }

    // Field 2: otp (direct string, not StringValue)
    emailOtpMessage.push(
      0x12, // field 2, wire type 2
      otpBytes.length,
      ...otpBytes
    );

    // Field 3: refresh_token (StringValue wrapper)
    if (refreshToken) {
      const refreshTokenBytes = new TextEncoder().encode(refreshToken);
      // StringValue: field 1 contains the actual string value
      const stringValueContent = [0x0a, refreshTokenBytes.length, ...refreshTokenBytes];
      emailOtpMessage.push(
        0x1a, // field 3, wire type 2
        ...encodeVarint(stringValueContent.length),
        ...stringValueContent
      );
    }

    const emailOtpMsg = new Uint8Array(emailOtpMessage);

    // AuthGatewayRequest: field 5 (email_otp)
    const payload = new Uint8Array([
      0x2a, // field 5, wire type 2
      ...encodeVarint(emailOtpMsg.length),
      ...emailOtpMsg
    ]);

    const response = await fetch(TINDER_API_URL, {
      method: "POST",
      headers,
      body: payload,
    });

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const contentType = response.headers.get("content-type") || "";
    let body;

    if (contentType.includes("protobuf")) {
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      body = {
        hex: Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''),
        base64: Buffer.from(bytes).toString('base64'),
        length: bytes.length
      };
    } else {
      body = await response.text();
    }

    return new Response(JSON.stringify({
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "Unknown error"
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
