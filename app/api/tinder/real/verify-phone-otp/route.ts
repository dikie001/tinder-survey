import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP VERIFICATION ENDPOINT
 * 
 * After email verification, Tinder uses the v2 SMS API endpoints:
 * POST https://api.gotinder.com/v2/auth/sms/validate
 *
 * This is JSON-based (NOT protobuf) and requires:
 * - otp_code: The 6-digit code received via SMS
 * - phone_number: Full international format (must match the one used for sending)
 * - X-Auth-Token: The refresh_token from email verification
 * 
 * Response includes:
 * - validated: Boolean indicating if OTP is valid
 * - refresh_token: Updated refresh token for future use
 */

const TINDER_SMS_VALIDATE_URL = "https://api.gotinder.com/v2/auth/sms/validate?auth_type=sms";
const TINDER_LOGIN_SMS_URL = "https://api.gotinder.com/v2/auth/login/sms";

// Validate OTP format
function validateOTP(otp: string): { valid: boolean; error?: string } {
  if (!otp) {
    return { valid: false, error: "OTP code is required" };
  }

  // Must be exactly 6 digits
  if (!/^\d{6}$/.test(otp)) {
    return {
      valid: false,
      error: `OTP must be exactly 6 digits (got ${otp.length})`
    };
  }

  return { valid: true };
}

// Validate and normalize phone number (matching send-phone-otp logic)
function normalizePhoneNumber(phone: string): { valid: boolean; formatted: string; error?: string } {
  if (!phone) {
    return { valid: false, formatted: "", error: "Phone number is required" };
  }

  const cleaned = phone.trim().replace(/[\s\-().]/g, "");
  let normalized = cleaned;

  if (!normalized.startsWith("+") && !normalized.match(/^\d+$/)) {
    return { valid: false, formatted: "", error: "Invalid phone format" };
  }

  if (!normalized.startsWith("+")) {
    normalized = "+" + normalized;
  }

  const digitsOnly = normalized.replace(/\D/g, "");
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return {
      valid: false,
      formatted: "",
      error: `Phone must have 10-15 digits (got ${digitsOnly.length})`
    };
  }

  return { valid: true, formatted: normalized };
}

export async function POST(request: NextRequest) {
  try {
    const {
      otp,
      phone,
      refreshToken,
      appSessionId: clientAppSessionId,
      persistentDeviceId: clientDeviceId,
      funnelSessionId: clientFunnelSessionId,
      email,
    } = await request.json();

    console.log("\n=== TINDER PHONE OTP VERIFICATION (v2 SMS API) ===");
    console.log("Phone:", phone);
    console.log("OTP:", otp?.replace(/./g, "*")); // Hide OTP in logs
    console.log("Refresh Token:", refreshToken?.substring(0, 20) + "...");

    // Validate refresh token
    if (!refreshToken) {
      console.error("❌ No refresh token provided");
      return NextResponse.json(
        { error: "Refresh token required. Complete email verification first." },
        { status: 400 }
      );
    }

    // Validate OTP format
    const otpValidation = validateOTP(otp);
    if (!otpValidation.valid) {
      console.error("❌ OTP validation failed:", otpValidation.error);
      return NextResponse.json(
        {
          error: "Invalid OTP format",
          details: otpValidation.error,
          hint: "OTP must be exactly 6 digits from your SMS"
        },
        { status: 400 }
      );
    }

    // Validate and normalize phone number
    const phoneValidation = normalizePhoneNumber(phone);
    if (!phoneValidation.valid) {
      console.error("❌ Phone validation failed:", phoneValidation.error);
      return NextResponse.json(
        {
          error: "Invalid phone number",
          details: phoneValidation.error
        },
        { status: 400 }
      );
    }

    const normalizedPhone = phoneValidation.formatted;
    console.log("✅ Phone normalized:", normalizedPhone);
    console.log("✅ OTP format valid: 6 digits");

    // Prepare headers for v2 API (JSON, not protobuf)
    const headers = {
      "accept": "application/json",
      "accept-language": "en,en-US,sw",
      "content-type": "application/json",
      "origin": "https://tinder.com",
      "referer": "https://tinder.com/",
      "sec-ch-ua": '"Google Chrome";v="153", "Not_A Brand";v="8", "Chromium";v="153"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"Windows"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "cross-site",
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
      // CRITICAL: Use refresh token as X-Auth-Token for v2 API
      "x-auth-token": refreshToken,
      "app-version": "1073704",
      "tinder-version": "7.37.4",
      "platform": "web",
      "x-supported-image-formats": "webp,jpeg",
    };

    // Step 1: Validate OTP with Tinder
    const validatePayload = {
      otp_code: otp,
      phone_number: normalizedPhone,
      auth_type: "sms",
    };

    console.log("📤 Step 1: Validating OTP with Tinder...");
    console.log("Endpoint:", TINDER_SMS_VALIDATE_URL);

    const validateResponse = await fetch(TINDER_SMS_VALIDATE_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(validatePayload),
    });

    console.log("Validate Response status:", validateResponse.status);

    let validateBody: any = null;

    if (validateResponse.headers.get("content-type")?.includes("application/json")) {
      try {
        validateBody = await validateResponse.json();
        console.log("✅ Validate response:", JSON.stringify(validateBody, null, 2));
      } catch (e) {
        const text = await validateResponse.text();
        console.error("Failed to parse validate response:", text);
        validateBody = { raw: text };
      }
    } else {
      validateBody = await validateResponse.text();
    }

    // Check if OTP validation succeeded
    if (validateResponse.status !== 200 || !validateBody?.data?.validated) {
      console.error("❌ OTP validation failed");
      console.error("Response:", validateBody);

      let errorMessage = "OTP validation failed";
      if (validateResponse.status === 401) {
        errorMessage = "Invalid OTP code. Check your SMS and try again.";
      } else if (validateResponse.status === 403) {
        errorMessage = "OTP expired or already used. Request a new one.";
      } else if (validateResponse.status === 429) {
        errorMessage = "Too many validation attempts. Wait before trying again.";
      }

      return NextResponse.json(
        {
          error: errorMessage,
          details: validateBody,
          status: validateResponse.status,
          success: false,
          step: "otp_validation"
        },
        { status: validateResponse.status }
      );
    }

    console.log("✅ OTP validation successful!");

    // Step 2: Get API token using refresh token from validation
    // The validated response may include an updated refresh token
    const tokenRefreshToken = validateBody?.data?.refresh_token || refreshToken;

    const loginPayload = {
      refresh_token: tokenRefreshToken,
    };

    console.log("📤 Step 2: Getting API token...");
    console.log("Endpoint:", TINDER_LOGIN_SMS_URL);

    const loginResponse = await fetch(TINDER_LOGIN_SMS_URL, {
      method: "POST",
      headers: {
        ...headers,
        // For login, we may not need X-Auth-Token
        // But let's include it anyway for consistency
      },
      body: JSON.stringify(loginPayload),
    });

    console.log("Login Response status:", loginResponse.status);

    let loginBody: any = null;

    if (loginResponse.headers.get("content-type")?.includes("application/json")) {
      try {
        loginBody = await loginResponse.json();
        console.log("✅ Login response:", JSON.stringify(loginBody, null, 2));
      } catch (e) {
        const text = await loginResponse.text();
        console.error("Failed to parse login response:", text);
        loginBody = { raw: text };
      }
    } else {
      loginBody = await loginResponse.text();
    }

    // Even if login fails, we have already validated the OTP
    // The main goal is OTP verification, so return success if validation passed
    const apiToken = loginBody?.data?.api_token || null;
    const newRefreshToken = loginBody?.data?.refresh_token || tokenRefreshToken;

    const result = {
      success: true,
      status: 200,
      statusText: "Phone verified successfully",
      phone_number: normalizedPhone,
      otp_validated: true,
      api_token: apiToken,
      refresh_token: newRefreshToken,
      message: `✅ Phone number ${normalizedPhone} verified successfully!`,
      validate_response: validateBody,
      login_response: loginBody,
      session_data: {
        phone: normalizedPhone,
        email: email,
        apiToken: apiToken,
        refreshToken: newRefreshToken,
        appSessionId: clientAppSessionId,
        persistentDeviceId: clientDeviceId,
        funnelSessionId: clientFunnelSessionId,
      }
    };

    console.log("=== END PHONE OTP VERIFICATION ===\n");

    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error("❌ Phone OTP verification error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
        success: false
      },
      { status: 500 }
    );
  }
}
