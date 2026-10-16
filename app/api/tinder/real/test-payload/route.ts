import { NextRequest } from "next/server";

// Test endpoint to generate the exact payload Tinder expects
export async function POST(request: NextRequest) {
  try {
    const { email, otp, refreshToken } = await request.json();

    // Encode varint
    function encodeVarint(value: number): number[] {
      const result: number[] = [];
      while (value > 0x7f) {
        result.push((value & 0x7f) | 0x80);
        value >>= 7;
      }
      result.push(value & 0x7f);
      return result;
    }

    const otpBytes = new TextEncoder().encode(otp);
    const emailBytes = new TextEncoder().encode(email);
    const refreshTokenBytes = new TextEncoder().encode(refreshToken);

    // Build EmailOtp message
    const emailOtpMessage: number[] = [];

    // Field 1: email (StringValue)
    const emailStringValue = [0x0a, emailBytes.length, ...emailBytes];
    emailOtpMessage.push(
      0x0a, // field 1
      ...encodeVarint(emailStringValue.length),
      ...emailStringValue
    );

    // Field 2: otp (string)
    emailOtpMessage.push(
      0x12, // field 2
      otpBytes.length,
      ...otpBytes
    );

    // Field 3: refresh_token (StringValue)
    const tokenStringValue = [0x0a, refreshTokenBytes.length, ...refreshTokenBytes];
    emailOtpMessage.push(
      0x1a, // field 3
      ...encodeVarint(tokenStringValue.length),
      ...tokenStringValue
    );

    // AuthGatewayRequest: field 5
    const payload = [
      0x2a, // field 5
      ...encodeVarint(emailOtpMessage.length),
      ...emailOtpMessage
    ];

    const hex = payload.map(b => b.toString(16).padStart(2, '0')).join('');

    return new Response(JSON.stringify({
      payload_hex: hex,
      payload_length: payload.length,
      breakdown: {
        email_length: emailBytes.length,
        otp_length: otpBytes.length,
        token_length: refreshTokenBytes.length,
        total_emailotp_length: emailOtpMessage.length
      }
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
