// Test if our payload generation matches Tinder's real payload

function encodeVarint(value) {
  const result = [];
  while (value >= 0x80) {
    result.push((value & 0x7f) | 0x80);
    value >>>= 7;
  }
  result.push(value & 0x7f);
  return result;
}

const email = "omondidickens255@gmail.com";
const otp = "359863";
const refreshToken = "eyJhbGciOiJIUzI1NiJ9.b21vbmRpZGlja2VuczI1NUBnbWFpbC5jb20.7MR7cNs89exxAyKG6BLETEoo3nycsqhLitdV2mjj4gw";

const otpBytes = Buffer.from(otp, 'utf8');
const emailBytes = Buffer.from(email, 'utf8');
const refreshTokenBytes = Buffer.from(refreshToken, 'utf8');

const emailOtpMessage = [];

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

// Field 2: otp (direct string)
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
const realPayload = "2ac28e010a1c0a1a6f6d6f6e64696469636b656e7332353540676d61696c2e636f6d12063335393836331a660a6465794a68624763694f694a49557a49314e694a392e62323176626d52705a476c6a61325675637a49314e55426e625746706243356a6232302e374d5237634e73383965787841794b4736424c4554456f6f336e79637371684c69746456326d6a6a346777";

console.log("=== PAYLOAD COMPARISON ===");
console.log("Our payload:  ", ourHex);
console.log("Real payload: ", realPayload);
console.log("Match:        ", ourHex === realPayload);
console.log("");
console.log("Our length:   ", payload.length);
console.log("Real length:  ", realPayload.length / 2);
console.log("");
console.log("Breakdown:");
console.log("  Email bytes:", emailBytes.length);
console.log("  OTP bytes:", otpBytes.length);
console.log("  Token bytes:", refreshTokenBytes.length);
console.log("  Email StringValue:", emailStringValueContent.length);
console.log("  Token StringValue:", tokenStringValueContent.length);
console.log("  Total EmailOtp:", emailOtpMessage.length);
console.log("");

if (ourHex !== realPayload) {
  console.log("DIFFERENCE ANALYSIS:");
  const minLen = Math.min(ourHex.length, realPayload.length);
  for (let i = 0; i < minLen; i += 2) {
    if (ourHex.substr(i, 2) !== realPayload.substr(i, 2)) {
      console.log(`Position ${i/2}: ours=${ourHex.substr(i, 2)} real=${realPayload.substr(i, 2)}`);
      break;
    }
  }
}
