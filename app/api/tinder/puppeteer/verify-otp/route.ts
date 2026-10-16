import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let browser;

  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({
        success: false,
        error: "Email and OTP required"
      }, { status: 400 });
    }

    console.log("\n🚀 Starting Puppeteer OTP Verification");
    console.log("Email:", email);
    console.log("OTP:", otp);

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

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    // Step 1: Navigate to Tinder
    console.log("🌐 Navigating to Tinder...");
    await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 2: Click "Create account" button
    console.log("🔘 Clicking 'Create account'...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const createButton = buttons.find(b => b.textContent?.toLowerCase().includes('create'));
      if (createButton) {
        (createButton as HTMLElement).click();
      }
    });
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 3: Click "Log in with email" button
    console.log("📧 Clicking 'Log in with email'...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const emailLoginButton = buttons.find(b => 
        b.textContent?.toLowerCase().includes('log in with email')
      );
      if (emailLoginButton) {
        (emailLoginButton as HTMLElement).click();
      }
    });
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 4: Enter email
    console.log("⌨️ Entering email...");
    await page.evaluate((emailValue) => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const emailInput = inputs.find(i => 
        (i as HTMLInputElement).placeholder?.toLowerCase().includes('email') ||
        (i as HTMLInputElement).type === 'email'
      );
      if (emailInput) {
        (emailInput as HTMLInputElement).value = emailValue;
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        emailInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, email);
    
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Step 5: Click "Next" button
    console.log("▶️ Clicking 'Next'...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextButton = buttons.find(b => 
        b.textContent?.trim().toLowerCase() === 'next'
      );
      if (nextButton) {
        (nextButton as HTMLElement).click();
      }
    });

    console.log("⏳ Waiting for OTP screen...");
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 6: Enter OTP into the 6 input fields
    console.log("🔐 Entering OTP...");
    await page.evaluate((otpValue) => {
      const inputs = Array.from(document.querySelectorAll('input'));
      // Find OTP input fields (they're usually focused/numbered inputs)
      const otpInputs = inputs.filter((i: any) => {
        // Filter out email/text inputs, look for OTP-style inputs
        const type = (i as HTMLInputElement).type || 'text';
        const inputMode = (i as any).inputMode;
        return type !== 'email' && (inputMode === 'numeric' || type === 'number' || type === 'text');
      });

      // Fill the OTP digits into the fields
      const otpDigits = otpValue.toString().split('');
      otpDigits.forEach((digit, index) => {
        if (otpInputs[index]) {
          (otpInputs[index] as HTMLInputElement).value = digit;
          otpInputs[index].dispatchEvent(new Event('input', { bubbles: true }));
          otpInputs[index].dispatchEvent(new Event('change', { bubbles: true }));
        }
      });

      // Also try to find and click submit if visible
      const buttons = Array.from(document.querySelectorAll('button'));
      const submitButton = buttons.find(b => 
        b.textContent?.trim().toLowerCase() === 'next' ||
        b.textContent?.trim().toLowerCase() === 'verify'
      );
      if (submitButton) {
        (submitButton as HTMLElement).click();
      }
    }, otp);

    console.log("⏳ Waiting for verification...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Capture the response/redirect
    const screenshot = await page.screenshot({ encoding: 'base64' });
    const currentUrl = page.url();

    console.log("✅ OTP verification completed!");
    console.log("Current URL:", currentUrl);

    return NextResponse.json({
      success: true,
      message: "OTP verification attempted via Puppeteer",
      email: email,
      url: currentUrl,
      screenshot: screenshot.substring(0, 100) + "..."
    });

  } catch (error) {
    console.error("❌ Puppeteer error:", error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  } finally {
    if (browser) {
      await browser.close();
      console.log("🔒 Browser closed");
    }
  }
}
