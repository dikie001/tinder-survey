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

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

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

    // Create protobuf payload
    // AuthGatewayRequest { email: Email { email: "..." } }
    // Field 3 (email factor) in AuthGatewayRequest
    // Email message: field 1 is the email string
    const emailBytes = new TextEncoder().encode(email);

    // Email message: field 1, type string (wire type 2)
    const emailMessage = new Uint8Array([
      0x0a, // field 1, wire type 2 (length-delimited)
      emailBytes.length,
      ...emailBytes
    ]);

    // AuthGatewayRequest: field 3 (email), type message (wire type 2)
    const payload = new Uint8Array([
      0x1a, // field 3, wire type 2 (length-delimited)
      emailMessage.length,
      ...emailMessage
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