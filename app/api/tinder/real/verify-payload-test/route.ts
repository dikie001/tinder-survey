import { NextRequest } from "next/server";

// Encode varint properly
function encodeVarint(value: number): number[] {
  const result: number[] = [];
  while (value >= 0x80) {
    result.push((value & 0x7f) | 0x80);
    value >>>= 7;
  }
  result.push(value & 0x7f);
  return result;
}

export async function POST(request: NextRequest) {
  try {
    const { otp, email, refreshToken } = await request.json();

    // Build the payload exactly like Tinder does
    const otpBytes = new TextEncoder().encode(otp);
    const emailBytes = new TextEncoder().encode(email);
    const refreshTokenBytes = new TextEncoder().encode(refreshToken);

    const emailOtpMessage: number[] = [];

    // Field 1: email (StringValue wrapper)
    const emailStringValueContent = [
      0x0a, // nested field 1 in StringValue
      emailBytes.length,
      ...emailBytes
    ];
    emailOtpMessage.push(
      0x0a, // field 1, wire type 2
      emailStringValueContent.length,
      ...emailStringValueContent
    );

    // Field 2: otp (direct string, NOT wrapped)
    emailOtpMessage.push(
      0x12, // field 2, wire type 2
      otpBytes.length,
      ...otpBytes
    );

    // Field 3: refresh_token (StringValue wrapper)
    const tokenStringValueContent = [
      0x0a, // nested field 1 in StringValue
      refreshTokenBytes.length,
      ...refreshTokenBytes
    ];
    emailOtpMessage.push(
      0x1a, // field 3, wire type 2
      tokenStringValueContent.length,
      ...tokenStringValueContent
    );

    // AuthGatewayRequest: field 5 (email_otp)
    const payload = [
      0x2a, // field 5, wire type 2
      ...encodeVarint(emailOtpMessage.length),
      ...emailOtpMessage
    ];

    const ourHex = Buffer.from(payload).toString('hex');
    
    // The real payload from your curl
    const realPayload = `2ac28e010a1c0a1a6f6d6f6e64696469636b656e7332353540676d61696c2e636f6d12063335393836331a660a6465794a68624763694f694a49557a49314e694a392e62323176626d52705a476c6a61325675637a49314e55426e625746706243356a6232302e374d5237634e73383965787841794b4736424c4554456f6f336e79637371684c69746456326d6a6a346777`;

    return new Response(JSON.stringify({
      our_payload: ourHex,
      real_payload: realPayload,
      match: ourHex === realPayload,
      our_length: payload.length,
      real_length: realPayload.length / 2,
      breakdown: {
        email_length: emailBytes.length,
        otp_length: otpBytes.length,
        token_length: refreshTokenBytes.length,
        email_stringvalue_length: emailStringValueContent.length,
        token_stringvalue_length: tokenStringValueContent.length,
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
