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
    const { email, emailOtp, phone, phoneOtp } = await request.json();

    log("\n" + "=".repeat(60));
    log("🚀 STARTING FULL TINDER AUTH FLOW");
    log("=".repeat(60));
    log(`Email: ${email}`);
    log(`Email OTP: ${emailOtp}`);
    log(`Phone: ${phone}`);
    log(`Phone OTP: ${phoneOtp || 'Will wait for SMS'}`);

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
        const headers = response.headers();
        if (headers['x-auth-token']) {
          const token = headers['x-auth-token'];
          log(`🔑 CAPTURED AUTH TOKEN: ${token.substring(0, 50)}...`);
          capturedTokens.push(token);
        }
      }
    });

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    // === EMAIL FLOW ===
    log("\n2️⃣ Starting email verification...");
    await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(resolve => setTimeout(resolve, 2000));

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.toLowerCase().includes('create'));
      if (btn) (btn as HTMLElement).click();
    });
    await new Promise(resolve => setTimeout(resolve, 3000));

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.toLowerCase().includes('log in with email'));
      if (btn) (btn as HTMLElement).click();
    });
    await new Promise(resolve => setTimeout(resolve, 3000));

    log("⌨️ Typing email...");
    await page.click('input[placeholder*="email" i], input[type="email"]');
    await page.keyboard.type(email, { delay: 100 });
    await new Promise(resolve => setTimeout(resolve, 1500));

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim().toLowerCase() === 'next');
      if (btn && !(btn as HTMLButtonElement).disabled) (btn as HTMLElement).click();
    });
    
    log("⏳ Waiting for email OTP screen...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    log(`🔐 Entering email OTP: ${emailOtp}`);
    const emailOtpDigits = emailOtp.toString().split('');
    for (let i = 0; i < 6; i++) {
      await page.evaluate((index, digit) => {
        const inputs = Array.from(document.querySelectorAll('input')).filter((inp: any) => {
          const i = inp as HTMLInputElement;
          return i.inputMode === 'numeric' || i.type === 'number' || i.type === 'tel' || (i.maxLength > 0 && i.maxLength <= 6);
        });
        if (inputs[index]) {
          const inp = inputs[index] as HTMLInputElement;
          inp.value = digit;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, i, emailOtpDigits[i]);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    await new Promise(resolve => setTimeout(resolve, 3000));
    
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => {
        const text = b.textContent?.trim().toLowerCase();
        return text === 'next' || text === 'verify';
      });
      if (btn && !(btn as HTMLButtonElement).disabled) (btn as HTMLElement).click();
    });

    log("⏳ Waiting for phone screen...");
    await new Promise(resolve => setTimeout(resolve, 7000));

    let screenshot = await page.screenshot({ encoding: 'base64' });
    log("✅ Email OTP completed, checking for phone screen...");

    // === PHONE FLOW ===
    const hasPhoneScreen = await page.evaluate(() => {
      return document.body.innerText.toLowerCase().includes('phone');
    });

    if (!hasPhoneScreen) {
      log("⚠️ Phone screen not detected yet");
      return NextResponse.json({
        success: false,
        error: "Did not reach phone verification screen",
        logs: logs,
        screenshotB64: screenshot
      }, { status: 400 });
    }

    log("\n3️⃣ Phone verification screen detected!");
    log(`📱 Entering phone number: ${phone}`);

    await page.evaluate((phoneNumber) => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const phoneInput = inputs.find((i: any) => {
        const inp = i as HTMLInputElement;
        return inp.type === 'tel' || inp.placeholder?.toLowerCase().includes('phone');
      });
      if (phoneInput) {
        (phoneInput as HTMLInputElement).focus();
        (phoneInput as HTMLInputElement).click();
      }
    }, phone);

    await new Promise(resolve => setTimeout(resolve, 500));
    await page.keyboard.type(phone, { delay: 150 });
    log(`✅ Typed phone: ${phone}`);

    await new Promise(resolve => setTimeout(resolve, 2000));

    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim().toLowerCase() === 'next');
      if (btn && !(btn as HTMLButtonElement).disabled) (btn as HTMLElement).click();
    });

    log("⏳ Waiting for SMS OTP screen...");
    await new Promise(resolve => setTimeout(resolve, 7000));

    screenshot = await page.screenshot({ encoding: 'base64' });

    if (phoneOtp) {
      log(`🔐 Entering phone OTP: ${phoneOtp}`);
      const phoneOtpDigits = phoneOtp.toString().split('');
      for (let i = 0; i < 6; i++) {
        await page.evaluate((index, digit) => {
          const inputs = Array.from(document.querySelectorAll('input')).filter((inp: any) => {
            const i = inp as HTMLInputElement;
            return i.inputMode === 'numeric' || i.type === 'number' || i.type === 'tel';
          });
          if (inputs[index]) {
            const inp = inputs[index] as HTMLInputElement;
            inp.value = digit;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }, i, phoneOtpDigits[i]);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      await new Promise(resolve => setTimeout(resolve, 3000));

      await page.evaluate(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => {
          const text = b.textContent?.trim().toLowerCase();
          return text === 'next' || text === 'verify';
        });
        if (btn) (btn as HTMLElement).click();
      });

      log("⏳ Waiting for final verification...");
      await new Promise(resolve => setTimeout(resolve, 7000));

      screenshot = await page.screenshot({ encoding: 'base64' });
    }

    const finalUrl = page.url();
    log(`\n📍 Final URL: ${finalUrl}`);
    log(`🔑 Captured ${capturedTokens.length} auth tokens`);

    log("\n" + "=".repeat(60));
    log("✅ FULL AUTH FLOW COMPLETED");
    log("=".repeat(60));

    return NextResponse.json({
      success: true,
      message: "Full auth flow completed",
      authTokens: capturedTokens,
      finalUrl: finalUrl,
      logs: logs,
      screenshotB64: screenshot
    });

  } catch (error) {
    log(`\n❌ ERROR: ${error}`);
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
