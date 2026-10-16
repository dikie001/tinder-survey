import { NextRequest } from "next/server";

const TINDER_API_URL = "https://api.gotinder.com/v3/auth/login";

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
    const { phone, otp } = await request.json();

    if (!phone || !otp) {
      return new Response(JSON.stringify({ error: "phone and otp are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    console.log("\n=== TINDER VERIFY PHONE OTP ===");
    console.log("Phone:", phone);
    console.log("OTP:", otp.substring(0, 3) + "***");

    // Build AuthGatewayRequest with PhoneOtp message
    // AuthGatewayRequest field 2 = phone_otp (nested PhoneOtp message)
    // PhoneOtp message:
    //   field 1 = phone (nested Phone message with field 1 = phone string)
    //   field 2 = otp (string)

    const payloadBytes: number[] = [];

    // Build Phone message (nested inside PhoneOtp)
    const phoneMessage: number[] = [];
    phoneMessage.push(...encodeStringField(1, phone)); // Phone.phone = field 1

    // Build PhoneOtp message
    const phoneOtpMessage: number[] = [];

    // PhoneOtp.phone field (field 1, wire type 2)
    const phoneTag = (1 << 3) | 2;
    phoneOtpMessage.push(phoneTag);
    phoneOtpMessage.push(...encodeLength(phoneMessage.length));
    phoneOtpMessage.push(...phoneMessage);

    // PhoneOtp.otp field (field 2, wire type 2)
    phoneOtpMessage.push(...encodeStringField(2, otp));

    // Wrap PhoneOtp message in AuthGatewayRequest field 2
    const tag = (2 << 3) | 2; // field 2, wire type 2
    payloadBytes.push(tag);
    payloadBytes.push(...encodeLength(phoneOtpMessage.length));
    payloadBytes.push(...phoneOtpMessage);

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
    console.log("=== END VERIFY PHONE OTP ===\n");

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("Verify phone OTP error:", error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
