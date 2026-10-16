import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER PHONE OTP SEND ENDPOINT
 * 
 * After email verification, Tinder uses the v2 SMS API endpoints:
 * POST https://api.gotinder.com/v2/auth/sms/send
 *
 * This is JSON-based (NOT protobuf) and requires:
 * - phone_number: Full international format (e.g., "+1234567890")
 * - X-Auth-Token: The refresh_token from email verification
 * 
 * Response includes:
 * - otp_length: Usually 6
 * - sms_sent: Boolean indicating success
 */

const TINDER_SMS_SEND_URL = "https://api.gotinder.com/v2/auth/sms/send?auth_type=sms";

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
      refreshToken,
      appSessionId: clientAppSessionId,
      persistentDeviceId: clientDeviceId,
      funnelSessionId: clientFunnelSessionId,
      email,
    } = await request.json();

    console.log("\n=== TINDER PHONE OTP SEND (v2 SMS API) ===");
    console.log("Phone:", phone);
    console.log("Email:", email);
    console.log("Refresh Token:", refreshToken?.substring(0, 20) + "...");

    // Validate refresh token
    if (!refreshToken) {
      console.error("❌ No refresh token provided");
      return NextResponse.json(
        { error: "Refresh token required. Complete email verification first." },
        { status: 400 }
      );
    }

    // Validate and normalize phone number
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

    // Prepare request payload (v2 API uses JSON, not protobuf)
    const payload = {
      phone_number: normalizedPhone,
      // Optional fields for additional context
      locale: "en",
      auth_type: "sms",
    };

    console.log("📤 Sending to Tinder v2 SMS API...");
    console.log("Endpoint:", TINDER_SMS_SEND_URL);
    console.log("Payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(TINDER_SMS_SEND_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    console.log("Response status:", response.status);
    console.log("Response statusText:", response.statusText);

    const contentType = response.headers.get("content-type") || "";
    let responseBody: any = null;

    if (contentType.includes("application/json")) {
      try {
        responseBody = await response.json();
        console.log("✅ Response body:", JSON.stringify(responseBody, null, 2));
      } catch (e) {
        const text = await response.text();
        console.error("Failed to parse JSON response:", text);
        responseBody = { raw: text };
      }
    } else {
      responseBody = await response.text();
      console.log("Response body (text):", responseBody);
    }

    // Check for success
    const success = response.status === 200;

    // Extract relevant data from response
    const smsSent = responseBody?.data?.sms_sent ?? false;
    const otpLength = responseBody?.data?.otp_length ?? 6;

    if (!success) {
      console.error("❌ SMS send failed");
      console.error("Response:", responseBody);

      // Provide helpful error messages based on status
      let errorMessage = "Failed to send SMS OTP";
      if (response.status === 401) {
        errorMessage = "Unauthorized: Invalid or expired refresh token";
      } else if (response.status === 403) {
        errorMessage = "Forbidden: Phone number may be invalid or already verified";
      } else if (response.status === 429) {
        errorMessage = "Too many requests: Wait before trying again";
      } else if (response.status === 400) {
        errorMessage = "Bad request: Check phone number format";
      }

      return NextResponse.json(
        {
          error: errorMessage,
          details: responseBody,
          status: response.status,
          success: false
        },
        { status: response.status }
      );
    }

    if (!smsSent) {
      console.warn("⚠️ SMS not sent even though status is 200");
      return NextResponse.json(
        {
          error: "SMS was not sent by Tinder",
          details: responseBody,
          success: false
        },
        { status: 500 }
      );
    }

    console.log("✅ SMS OTP sent successfully");
    console.log("OTP Length:", otpLength);
    console.log("=== END PHONE OTP SEND ===\n");

    return NextResponse.json(
      {
        success: true,
        status: 200,
        statusText: response.statusText,
        phone_number: normalizedPhone,
        sms_sent: true,
        otp_length: otpLength,
        expires_in: 600, // 10 minutes
        message: `✅ SMS OTP sent to ${normalizedPhone}`,
        // Return session data for next verification step
        session_data: {
          phone: normalizedPhone,
          refreshToken: refreshToken,
          appSessionId: clientAppSessionId,
          persistentDeviceId: clientDeviceId,
          funnelSessionId: clientFunnelSessionId,
          email: email,
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Phone OTP send error:", error);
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
