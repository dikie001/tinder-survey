import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  let browser;
  const logs: string[] = [];
  const screenshots: { step: string; data: string }[] = [];

  const log = (msg: string) => {
    console.log(msg);
    logs.push(msg);
  };

  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({
        success: false,
        error: "Email and OTP required",
        logs: ["❌ Missing email or OTP"]
      }, { status: 400 });
    }

    log("\n" + "=".repeat(60));
    log("🚀 STARTING PUPPETEER OTP VERIFICATION");
    log("=".repeat(60));
    log(`Email: ${email}`);
    log(`OTP: ${otp}`);

    log("\n1️⃣ Launching browser...");
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu'
      ]
    });
    log("✅ Browser launched");

    const page = await browser.newPage();
    log("✅ New page created");

    // Intercept network requests to capture auth tokens
    const capturedData: any = { tokens: [], responses: [] };

    await page.setRequestInterception(true);
    page.on('request', (request) => {
      request.continue();
    });

    page.on('response', async (response) => {
      const url = response.url();
      if (url.includes('gotinder.com') || url.includes('auth') || url.includes('login')) {
        try {
          const headers = response.headers();
          const status = response.status();
          log(`[NETWORK] ${status} ${url}`);

          if (headers['x-auth-token']) {
            log(`🔑 CAPTURED AUTH TOKEN: ${headers['x-auth-token'].substring(0, 50)}...`);
            capturedData.tokens.push(headers['x-auth-token']);
          }

          const contentType = headers['content-type'] || '';
          if (contentType.includes('json')) {
            const responseBody = await response.json().catch(() => null);
            if (responseBody) {
              capturedData.responses.push({ url, status, body: responseBody });
              log(`[RESPONSE BODY] ${JSON.stringify(responseBody).substring(0, 200)}`);
            }
          }
        } catch (e) {
          // Ignore network inspection errors
        }
      }
    });

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    // Navigate and go through email flow
    log("\n2️⃣ Navigating to Tinder...");
    await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });
    log("✅ Page loaded");

    await new Promise(resolve => setTimeout(resolve, 2000));

    // Click "Create account"
    log("\n3️⃣ Clicking 'Create account'...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const createButton = buttons.find(b => b.textContent?.toLowerCase().includes('create'));
      if (createButton) (createButton as HTMLElement).click();
    });
    await new Promise(resolve => setTimeout(resolve, 3000));

    let screenshot = await page.screenshot({ encoding: 'base64' });
    screenshots.push({ step: "after_create_click", data: screenshot.substring(0, 100) });

    // Click "Log in with email"
    log("\n4️⃣ Clicking 'Log in with email'...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const emailButton = buttons.find(b => b.textContent?.toLowerCase().includes('log in with email'));
      if (emailButton) (emailButton as HTMLElement).click();
    });
    await new Promise(resolve => setTimeout(resolve, 4000)); // Increased wait time

    // Type email - wait for input to appear first
    log("\n5️⃣ Waiting for email input to appear...");
    try {
      await page.waitForSelector('input', { timeout: 10000 });
      log("✅ Input field detected");
    } catch (e) {
      log("⚠️ Generic input wait timeout, continuing...");
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Find and click email input
    const emailInputFound = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const emailInput = inputs.find(i => {
        const inp = i as HTMLInputElement;
        return inp.placeholder?.toLowerCase().includes('email') || inp.type === 'email';
      });
      if (emailInput) {
        (emailInput as HTMLElement).click();
        (emailInput as HTMLInputElement).focus();
        return true;
      }
      // Fallback: click first visible input
      if (inputs.length > 0) {
        (inputs[0] as HTMLElement).click();
        (inputs[0] as HTMLInputElement).focus();
        return true;
      }
      return false;
    });

    if (!emailInputFound) {
      throw new Error("Could not find email input after clicking 'Log in with email'");
    }

    log("\n⌨️ Typing email...");
    await new Promise(resolve => setTimeout(resolve, 500));
    await page.keyboard.type(email, { delay: 100 });
    log(`✅ Typed: ${email}`);
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Click "Next"
    log("\n6️⃣ Clicking 'Next' to request OTP...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextButton = buttons.find(b => b.textContent?.trim().toLowerCase() === 'next');
      if (nextButton && !(nextButton as HTMLButtonElement).disabled) {
        (nextButton as HTMLElement).click();
      }
    });

    log("\n⏳ Waiting for OTP screen to appear...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    screenshots.push({ step: "otp_screen", data: screenshot.substring(0, 100) });
    log("✅ OTP screen should be visible");

    // Find and analyze OTP inputs
    log("\n7️⃣ Analyzing OTP input fields...");
    const otpInputsInfo = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const otpInputs = inputs.filter((i: any) => {
        const inp = i as HTMLInputElement;
        const hasNumericMode = inp.inputMode === 'numeric' || inp.type === 'number' || inp.type === 'tel';
        const hasShortMaxLength = inp.maxLength > 0 && inp.maxLength <= 6;
        return hasNumericMode || hasShortMaxLength;
      });

      return {
        totalInputs: inputs.length,
        otpInputsFound: otpInputs.length,
        otpInputsDetails: otpInputs.map((inp: any, idx) => ({
          index: idx,
          type: inp.type,
          inputMode: inp.inputMode,
          maxLength: inp.maxLength,
          placeholder: inp.placeholder
        }))
      };
    });

    log(`Found ${otpInputsInfo.otpInputsFound} OTP input fields:`);
    log(JSON.stringify(otpInputsInfo.otpInputsDetails, null, 2));

    // Enter OTP digits
    log(`\n8️⃣ Entering OTP: ${otp}`);
    const otpDigits = otp.toString().split('');

    if (otpInputsInfo.otpInputsFound === 6) {
      // 6 separate inputs
      log("🔢 Detected 6 separate OTP input fields");
      for (let i = 0; i < otpDigits.length && i < 6; i++) {
        await page.evaluate((index, digit) => {
          const inputs = Array.from(document.querySelectorAll('input'));
          const otpInputs = inputs.filter((inp: any) => {
            const i = inp as HTMLInputElement;
            return i.inputMode === 'numeric' || i.type === 'number' || i.type === 'tel' ||
              (i.maxLength > 0 && i.maxLength <= 6);
          });

          if (otpInputs[index]) {
            const inp = otpInputs[index] as HTMLInputElement;
            inp.focus();
            inp.value = digit;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
            inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
          }
        }, i, otpDigits[i]);

        await new Promise(resolve => setTimeout(resolve, 200));
        log(`  ✅ Entered digit ${i + 1}: ${otpDigits[i]}`);
      }
    } else {
      // Single input or fallback
      log("🔢 Using fallback: clicking first OTP input and typing");
      const clicked = await page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input'));
        const otpInput = inputs.find((inp: any) => {
          const i = inp as HTMLInputElement;
          return i.inputMode === 'numeric' || i.type === 'number' || i.type === 'tel';
        });
        if (otpInput) {
          (otpInput as HTMLInputElement).focus();
          (otpInput as HTMLInputElement).click();
          return true;
        }
        return false;
      });

      if (clicked) {
        await new Promise(resolve => setTimeout(resolve, 300));
        await page.keyboard.type(otp, { delay: 200 });
        log(`  ✅ Typed full OTP: ${otp}`);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    screenshots.push({ step: "after_otp_entry", data: screenshot.substring(0, 100) });

    // Click Next/Verify if button exists
    log("\n9️⃣ Looking for submit button...");
    const submitResult = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const submitButton = buttons.find(b => {
        const text = b.textContent?.trim().toLowerCase();
        return text === 'next' || text === 'verify' || text === 'continue';
      });

      if (submitButton && !(submitButton as HTMLButtonElement).disabled) {
        (submitButton as HTMLElement).click();
        return { found: true, clicked: true, text: submitButton.textContent };
      }

      return { found: false };
    });

    log(`Submit button: ${JSON.stringify(submitResult)}`);

    log("\n⏳ Waiting for OTP verification response...");
    await new Promise(resolve => setTimeout(resolve, 7000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    screenshots.push({ step: "after_verification", data: screenshot.substring(0, 100) });

    const currentUrl = page.url();
    log(`\n📍 Current URL: ${currentUrl}`);

    // Check what's on screen now
    const screenAnalysis = await page.evaluate(() => {
      const pageText = document.body.innerText.toLowerCase();
      const hasPhoneText = pageText.includes('phone') || pageText.includes('number');
      const hasErrorText = pageText.includes('error') || pageText.includes('invalid') || pageText.includes('incorrect');
      const hasSuccessText = pageText.includes('success') || pageText.includes('welcome');

      const buttons = Array.from(document.querySelectorAll('button')).map(b => b.textContent?.trim());
      const inputs = Array.from(document.querySelectorAll('input')).map((i: any) => ({
        type: i.type,
        placeholder: i.placeholder
      }));

      return {
        hasPhoneText,
        hasErrorText,
        hasSuccessText,
        buttons,
        inputs,
        bodyTextPreview: document.body.innerText.substring(0, 300)
      };
    });

    log("\n🔍 SCREEN ANALYSIS:");
    log(`  Phone prompt: ${screenAnalysis.hasPhoneText}`);
    log(`  Error detected: ${screenAnalysis.hasErrorText}`);
    log(`  Success detected: ${screenAnalysis.hasSuccessText}`);
    log(`  Buttons on screen: ${JSON.stringify(screenAnalysis.buttons)}`);
    log(`  Text preview: ${screenAnalysis.bodyTextPreview}`);

    // Determine verification status
    let verificationStatus = "UNKNOWN";
    let userMessage = "";
    let isSuccess = false;

    if (screenAnalysis.hasErrorText) {
      verificationStatus = "INVALID_OTP";
      userMessage = "❌ Invalid OTP code. Please check your email and enter the correct code.";
      log("\n❌ VERIFICATION FAILED - INVALID OTP");
    } else if (screenAnalysis.hasPhoneText) {
      verificationStatus = "SUCCESS";
      userMessage = "✅ Email verified! Please enter your phone number to continue.";
      isSuccess = true;
      log("\n✅ VERIFICATION SUCCESS - MOVED TO PHONE SCREEN");
    } else {
      verificationStatus = "UNCLEAR";
      userMessage = "⚠️ Unable to confirm verification status. Check the screenshot.";
      log("\n⚠️ VERIFICATION STATUS UNCLEAR");
    }

    log("\n" + "=".repeat(60));
    log(verificationStatus === "SUCCESS" ? "✅ OTP VERIFIED SUCCESSFULLY" : "❌ OTP VERIFICATION FAILED");
    log("=".repeat(60));

    return NextResponse.json({
      success: isSuccess,
      message: userMessage,
      email: email,
      otp: otp,
      finalUrl: currentUrl,
      verified: verificationStatus === "SUCCESS",
      verificationStatus: verificationStatus,
      nextStep: verificationStatus === "SUCCESS" ? "PHONE_VERIFICATION" : "RETRY_OTP",
      screenAnalysis: screenAnalysis,
      capturedData: capturedData,
      logs: logs,
      screenshotB64: screenshot
    }, { status: verificationStatus === "INVALID_OTP" ? 400 : 200 });

  } catch (error) {
    log(`\n❌ FATAL ERROR: ${error}`);
    if (error instanceof Error) {
      log(`Error: ${error.message}`);
      log(`Stack: ${error.stack}`);
    }

    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      logs: logs
    }, { status: 500 });
  } finally {
    if (browser) {
      await browser.close();
      log("🔒 Browser closed");
    }
  }
}
