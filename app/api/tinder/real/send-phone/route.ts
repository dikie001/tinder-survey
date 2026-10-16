import { NextRequest } from "next/server";

const TINDER_API_URL = "https://api.gotinder.com/v3/auth/login";

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Helper to encode a length as a varint (protobuf)
function encodeLength(length: number): number[] {
  if (length < 128) return [length];
  const result: number[] = [];
  while (length > 0) {
    result.push((length & 0x7f) | (length > 0x7f ? 0x80 : 0));
    length >>= 7;
  }
  return result;
}

// Helper to encode string field
function encodeStringField(fieldNumber: number, value: string): number[] {
  const bytes = new TextEncoder().encode(value);
  const tag = (fieldNumber << 3) | 2; // wire type 2 = length-delimited
  return [tag, ...encodeLength(bytes.length), ...bytes];
}

export async function POST(request: NextRequest) {
  try {
    const { phone, refreshToken } = await request.json();

    if (!phone) {
      return new Response(JSON.stringify({ error: "phone is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    console.log("\n=== TINDER SEND PHONE OTP ===");
    console.log("Phone:", phone);
    console.log("Refresh Token:", refreshToken ? "present" : "not provided");

    // Build AuthGatewayRequest with Phone message
    // AuthGatewayRequest field 1 = phone (nested Phone message)
    // Phone message:
    //   field 1 = phone (string)
    const payloadBytes: number[] = [];

    // Build Phone message
    const phoneMessage: number[] = [];
    phoneMessage.push(...encodeStringField(1, phone)); // Phone.phone = field 1

    // Wrap Phone message in AuthGatewayRequest field 1
    const tag = (1 << 3) | 2; // field 1, wire type 2
    payloadBytes.push(tag);
    payloadBytes.push(...encodeLength(phoneMessage.length));
    payloadBytes.push(...phoneMessage);

    const payload = new Uint8Array(payloadBytes);

    console.log("Payload hex:", Array.from(payload).map(b => b.toString(16).padStart(2, '0')).join(''));
    console.log("Payload bytes:", payload.length);

    const headers: Record<string, string> = {
      "Accept": "application/x-protobuf",
      "Accept-Language": "en-US,en;q=0.9",
      "Content-Type": "application/x-protobuf",
      "Origin": "https://tinder.com",
      "Referer": "https://tinder.com/",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
      "X-Supported-Image-Formats": "webp,jpeg",
      "Platform": "web",
    };

    const response = await fetch(TINDER_API_URL, {
      method: "POST",
      headers,
      body: payload,
    });

    console.log("Response status:", response.status);
    const contentType = response.headers.get("content-type") || "";

    let responseBody: any;
    if (contentType.includes("protobuf")) {
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      responseBody = {
        type: "protobuf",
        hex: Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''),
        base64: Buffer.from(bytes).toString('base64'),
        bytes: Array.from(bytes),
        length: bytes.length,
        text: new TextDecoder('utf-8', { fatal: false }).decode(bytes).substring(0, 200)
      };
    } else {
      responseBody = await response.text();
    }

    const result = {
      status: response.status,
      statusText: response.statusText,
      success: response.status === 200,
      body: responseBody,
    };

    console.log("Result:", JSON.stringify(result, null, 2));
    console.log("=== END SEND PHONE OTP ===\n");

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Send phone OTP error:", error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
