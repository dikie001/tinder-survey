import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  let browser;
  const logs: string[] = [];

  const log = (msg: string) => {
    console.log(msg);
    logs.push(msg);
  };

  try {
    const { email, emailOtp } = await request.json();

    if (!email || !emailOtp) {
      return NextResponse.json({
        success: false,
        error: "Email and OTP are required",
        logs: ["❌ Missing email or OTP"]
      }, { status: 400 });
    }

    log("\n" + "=".repeat(60));
    log("🚀 COMPLETE TINDER AUTH - EMAIL + OTP");
    log("=".repeat(60));
    log(`Email: ${email}`);
    log(`OTP: ${emailOtp}`);

    log("\n1️⃣ Launching browser...");
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
    log("✅ Browser launched");

    const page = await browser.newPage();

    // Capture auth tokens
    const capturedTokens: string[] = [];
    await page.setRequestInterception(true);
    
    page.on('request', (request) => request.continue());
    
    page.on('response', async (response) => {
      const url = response.url();
      if (url.includes('gotinder.com')) {
        try {
          const headers = response.headers();
          if (headers['x-auth-token']) {
            const token = headers['x-auth-token'];
            log(`🔑 CAPTURED TOKEN: ${token.substring(0, 50)}...`);
            capturedTokens.push(token);
          }
        } catch (e) {}
      }
    });

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    // === STEP 1: SEND EMAIL ===
    log("\n2️⃣ Navigating to Tinder...");
    await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(resolve => setTimeout(resolve, 2000));

    log("\n3️⃣ Clicking 'Create account'...");
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => 
        b.textContent?.toLowerCase().includes('create')
      );
      if (btn) (btn as HTMLElement).click();
    });
    await new Promise(resolve => setTimeout(resolve, 3000));

    log("\n4️⃣ Clicking 'Log in with email'...");
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => 
        b.textContent?.toLowerCase().includes('log in with email')
      );
      if (btn) (btn as HTMLElement).click();
    });
    await new Promise(resolve => setTimeout(resolve, 4000));

    log("\n5️⃣ Typing email address...");
    
    // Wait for input to appear
    await page.waitForSelector('input', { timeout: 10000 });
    
    // Find and focus email input
    await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const inp = inputs.find(i => 
        (i as HTMLInputElement).placeholder?.toLowerCase().includes('email') ||
        (i as HTMLInputElement).type === 'email'
      ) || inputs[0];
      if (inp) {
        (inp as HTMLElement).focus();
        (inp as HTMLElement).click();
      }
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    await page.keyboard.type(email, { delay: 100 });
    log(`✅ Typed: ${email}`);
    
    await new Promise(resolve => setTimeout(resolve, 2000));

    let screenshot = await page.screenshot({ encoding: 'base64' });
    log("📸 Screenshot after email entry");

    log("\n6️⃣ Clicking 'Next' to send OTP...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextBtn = buttons.find(b => b.textContent?.trim().toLowerCase() === 'next');
      if (nextBtn && !(nextBtn as HTMLButtonElement).disabled) {
        (nextBtn as HTMLElement).click();
      }
    });

    log("\n⏳ Waiting for OTP screen (5 seconds)...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    log("📸 Screenshot - should be OTP screen");

    // === STEP 2: ENTER OTP ===
    log("\n7️⃣ Entering OTP...");
    
    const otpDigits = emailOtp.toString().split('');
    
    // Check how many OTP inputs exist
    const otpInputCount = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      return inputs.filter((i: any) => {
        const inp = i as HTMLInputElement;
        return inp.inputMode === 'numeric' || inp.type === 'number' || 
               inp.type === 'tel' || (inp.maxLength > 0 && inp.maxLength <= 6);
      }).length;
    });
    
    log(`Found ${otpInputCount} OTP input fields`);

    if (otpInputCount >= 6) {
      // Multiple inputs - fill each one
      for (let i = 0; i < 6; i++) {
        await page.evaluate((index, digit) => {
          const inputs = Array.from(document.querySelectorAll('input')).filter((inp: any) => {
            const i = inp as HTMLInputElement;
            return i.inputMode === 'numeric' || i.type === 'number' || i.type === 'tel' ||
                   (i.maxLength > 0 && i.maxLength <= 6);
          });
          if (inputs[index]) {
            const inp = inputs[index] as HTMLInputElement;
            inp.value = digit;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }, i, otpDigits[i]);
        log(`  ✅ Digit ${i + 1}: ${otpDigits[i]}`);
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    } else {
      // Single input - type the whole thing
      log("Fallback: typing full OTP");
      await page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input'));
        const otpInput = inputs.find((i: any) => {
          const inp = i as HTMLInputElement;
          return inp.inputMode === 'numeric' || inp.type === 'tel';
        });
        if (otpInput) {
          (otpInput as HTMLElement).click();
          (otpInput as HTMLElement).focus();
        }
      });
      await new Promise(resolve => setTimeout(resolve, 300));
      await page.keyboard.type(emailOtp, { delay: 200 });
      log(`  ✅ Typed full OTP: ${emailOtp}`);
    }

    await new Promise(resolve => setTimeout(resolve, 3000));

    // Click next/verify if button exists
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => {
        const text = b.textContent?.trim().toLowerCase();
        return text === 'next' || text === 'verify';
      });
      if (btn && !(btn as HTMLButtonElement).disabled) {
        (btn as HTMLElement).click();
      }
    });

    log("\n⏳ Waiting for verification result (7 seconds)...");
    await new Promise(resolve => setTimeout(resolve, 7000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    
    const finalUrl = page.url();
    log(`\n📍 Final URL: ${finalUrl}`);

    // Analyze result
    const analysis = await page.evaluate(() => {
      const text = document.body.innerText.toLowerCase();
      return {
        hasError: text.includes('invalid') || text.includes('incorrect') || text.includes('error'),
        hasPhone: text.includes('phone') || text.includes('number'),
        hasSuccess: text.includes('success') || text.includes('welcome'),
        bodyPreview: document.body.innerText.substring(0, 300)
      };
    });

    log("\n🔍 RESULT ANALYSIS:");
    log(`  Error detected: ${analysis.hasError}`);
    log(`  Phone screen: ${analysis.hasPhone}`);
    log(`  Success indicators: ${analysis.hasSuccess}`);

    let status = "UNKNOWN";
    let message = "";
    let success = false;

    if (analysis.hasError) {
      status = "INVALID_OTP";
      message = "❌ Invalid OTP code. Please check and try again.";
      log("\n❌ VERIFICATION FAILED");
    } else if (analysis.hasPhone) {
      status = "SUCCESS";
      message = "✅ Email verified! Moved to phone verification.";
      success = true;
      log("\n✅ VERIFICATION SUCCESS");
    } else {
      status = "UNCLEAR";
      message = "⚠️ Status unclear. Check screenshot.";
      log("\n⚠️ STATUS UNCLEAR");
    }

    log("\n" + "=".repeat(60));
    log(success ? "✅ COMPLETE" : "❌ FAILED");
    log("=".repeat(60));

    return NextResponse.json({
      success: success,
      status: status,
      message: message,
      finalUrl: finalUrl,
      nextStep: success ? "PHONE_VERIFICATION" : "RETRY",
      analysis: analysis,
      capturedTokens: capturedTokens,
      logs: logs,
      screenshotB64: screenshot
    }, { status: success ? 200 : 400 });

  } catch (error) {
    log(`\n❌ ERROR: ${error}`);
    if (error instanceof Error) {
      log(`Message: ${error.message}`);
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
