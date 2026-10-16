import { NextRequest, NextResponse } from "next/server";

/**
 * AUTOMATED CAPTCHA SOLVER
 * 
 * Uses 2Captcha API to automatically solve Arkose Labs FunCaptcha
 * 
 * Setup:
 * 1. Sign up at https://2captcha.com
 * 2. Get your API key
 * 3. Add to .env.local: TWOCAPTCHA_API_KEY=your_key_here
 * 4. Fund your account (costs ~$2.99 per 1000 CAPTCHAs)
 * 
 * Alternative services:
 * - CapSolver: https://capsolver.com (similar pricing)
 * - Anti-Captcha: https://anti-captcha.com
 */

const TWOCAPTCHA_API_KEY = process.env.TWOCAPTCHA_API_KEY;
const TWOCAPTCHA_SUBMIT_URL = "https://2captcha.com/in.php";
const TWOCAPTCHA_RESULT_URL = "https://2captcha.com/res.php";

interface SolveRequest {
  publicKey: string;
  pageUrl: string;
  blob?: string; // Optional: additional data/JWT
}

export async function POST(request: NextRequest) {
  try {
    const { publicKey, pageUrl, blob } = await request.json() as SolveRequest;

    console.log("\n=== AUTOMATED CAPTCHA SOLVER ===");
    console.log("Public Key:", publicKey);
    console.log("Page URL:", pageUrl);
    console.log("Has Blob:", !!blob);

    // Validate API key
    if (!TWOCAPTCHA_API_KEY) {
      console.warn("⚠️  2Captcha API key not configured");
      console.log("Add TWOCAPTCHA_API_KEY to .env.local to enable auto-solving");
      console.log("Sign up at: https://2captcha.com");

      return NextResponse.json({
        success: false,
        error: "2Captcha API key not configured",
        hint: "Add TWOCAPTCHA_API_KEY=your_key_here to .env.local",
        setup_url: "https://2captcha.com",
        workaround: "Use residential proxy and retry - captcha may not appear again"
      }, { status: 500 });
    }

    // Submit CAPTCHA to 2Captcha
    const submitParams = new URLSearchParams({
      key: TWOCAPTCHA_API_KEY,
      method: "funcaptcha",
      publickey: publicKey,
      pageurl: pageUrl,
      json: "1",
    });

    if (blob) {
      submitParams.append("data", blob); // Include challenge JWT/blob
    }

    console.log("📤 Submitting to 2Captcha...");

    const submitResponse = await fetch(TWOCAPTCHA_SUBMIT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: submitParams.toString(),
    });

    const submitResult = await submitResponse.json();
    console.log("Submit result:", submitResult);

    if (submitResult.status !== 1) {
      return NextResponse.json({
        success: false,
        error: "Failed to submit CAPTCHA",
        details: submitResult.request || submitResult.error_text || "Unknown error",
      }, { status: 400 });
    }

    const requestId = submitResult.request;
    console.log("✅ CAPTCHA submitted, request ID:", requestId);
    console.log("⏳ Waiting for solution...");

    // Poll for result (typically takes 10-30 seconds)
    let attempts = 0;
    const maxAttempts = 30; // 30 attempts = ~60 seconds max
    const pollInterval = 2000; // 2 seconds

    while (attempts < maxAttempts) {
      attempts++;

      // Wait before polling
      await new Promise(resolve => setTimeout(resolve, pollInterval));

      const resultParams = new URLSearchParams({
        key: TWOCAPTCHA_API_KEY,
        action: "get",
        id: requestId,
        json: "1",
      });

      console.log(`🔍 Polling attempt ${attempts}/${maxAttempts}...`);

      const resultResponse = await fetch(
        `${TWOCAPTCHA_RESULT_URL}?${resultParams.toString()}`
      );

      const resultData = await resultResponse.json();

      if (resultData.status === 1) {
        // Success! Got the solution
        const solvedToken = resultData.request;
        console.log("✅ CAPTCHA SOLVED!");
        console.log("Token:", solvedToken.substring(0, 50) + "...");

        return NextResponse.json({
          success: true,
          token: solvedToken,
          requestId,
          attempts,
          timeElapsed: `~${attempts * 2} seconds`,
          cost: "$0.003 (approx)",
        }, { status: 200 });
      } else if (resultData.request === "CAPCHA_NOT_READY") {
        // Still processing, continue polling
        console.log("⏳ Still processing...");
        continue;
      } else {
        // Error
        console.error("❌ Error from 2Captcha:", resultData.request);
        return NextResponse.json({
          success: false,
          error: "Failed to solve CAPTCHA",
          details: resultData.request || resultData.error_text || "Unknown error",
          requestId,
        }, { status: 400 });
      }
    }

    // Timeout
    console.error("❌ Timeout: CAPTCHA not solved within 60 seconds");
    return NextResponse.json({
      success: false,
      error: "Timeout: CAPTCHA solving took too long",
      hint: "Try again or check 2Captcha balance",
      requestId,
    }, { status: 408 });

  } catch (error) {
    console.error("❌ CAPTCHA solver error:", error);
    return NextResponse.json({
      success: false,
      error: "Internal error",
      details: error instanceof Error ? error.message : "Unknown error",
    }, { status: 500 });
  }
}
