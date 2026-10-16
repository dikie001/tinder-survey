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
    const { email } = await request.json();

    log("\n" + "=".repeat(60));
    log("🚀 STARTING PUPPETEER EMAIL SEND");
    log("=".repeat(60));
    log(`Input email: ${email}`);

    log("\n1️⃣ Launching browser...");
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
    log("✅ Browser launched successfully");

    const page = await browser.newPage();
    log("✅ New page created");

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    log("\n2️⃣ Navigating to https://tinder.com/...");
    await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });
    log("✅ Page loaded");

    let screenshot = await page.screenshot({ encoding: 'base64' });

    await new Promise(resolve => setTimeout(resolve, 3000));

    // Click "Create account" - try multiple strategies
    log("\n3️⃣ Clicking 'Create account'...");
    const clicked1 = await page.evaluate(() => {
      // Try button elements
      const buttons = Array.from(document.querySelectorAll('button'));
      const createBtn = buttons.find(b => {
        const text = (b.textContent || '').toLowerCase();
        return text.includes('create') && text.includes('account');
      });

      if (createBtn) {
        (createBtn as HTMLElement).click();
        return { method: 'button', text: createBtn.textContent };
      }

      // Try any clickable element with that text
      const allElements = Array.from(document.querySelectorAll('*'));
      const createElement = allElements.find(el => {
        const text = (el.textContent || '').toLowerCase().trim();
        return text === 'create account';
      });

      if (createElement) {
        (createElement as HTMLElement).click();
        return { method: 'element', text: createElement.textContent };
      }

      return { method: 'none' };
    });
    log(`Create account click: ${JSON.stringify(clicked1)}`);

    await new Promise(resolve => setTimeout(resolve, 4000));

    screenshot = await page.screenshot({ encoding: 'base64' });

    // Click "Log in with email"
    log("\n4️⃣ Clicking 'Log in with email'...");
    const clicked2 = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const emailBtn = buttons.find(b => {
        const text = (b.textContent || '').toLowerCase();
        return text.includes('log') && text.includes('email');
      });

      if (emailBtn) {
        (emailBtn as HTMLElement).click();
        return { found: true, text: emailBtn.textContent };
      }

      // Fallback: find any element with that text
      const allElements = Array.from(document.querySelectorAll('*'));
      const emailElement = allElements.find(el => {
        const text = (el.textContent || '').toLowerCase().trim();
        return text.includes('log in with email');
      });

      if (emailElement) {
        (emailElement as HTMLElement).click();
        return { found: true, text: emailElement.textContent };
      }

      return { found: false };
    });
    log(`Email login click: ${JSON.stringify(clicked2)}`);

    await new Promise(resolve => setTimeout(resolve, 5000));

    screenshot = await page.screenshot({ encoding: 'base64' });

    // Type email
    log("\n5️⃣ Finding and typing email...");

    await page.waitForSelector('input', { timeout: 10000 }).catch(() => {
      log("⚠️ Input wait timeout");
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    const inputFound = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      if (inputs.length === 0) return { found: false, count: 0 };

      const emailInput = inputs.find(i => {
        const inp = i as HTMLInputElement;
        const placeholder = (inp.placeholder || '').toLowerCase();
        return placeholder.includes('email') || inp.type === 'email';
      });

      const targetInput = emailInput || inputs[0];
      (targetInput as HTMLElement).click();
      (targetInput as HTMLElement).focus();

      return {
        found: true,
        count: inputs.length,
        placeholder: (targetInput as HTMLInputElement).placeholder
      };
    });

    log(`Input search result: ${JSON.stringify(inputFound)}`);

    if (inputFound.found) {
      await new Promise(resolve => setTimeout(resolve, 500));
      await page.keyboard.type(email, { delay: 100 });
      log(`✅ Typed email: ${email}`);
    } else {
      log(`❌ No input fields found on page`);
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    screenshot = await page.screenshot({ encoding: 'base64' });

    // Click Next
    log("\n6️⃣ Clicking 'Next' button...");
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const nextBtn = buttons.find(b => {
        const text = (b.textContent || '').toLowerCase().trim();
        return text === 'next';
      });

      if (nextBtn && !(nextBtn as HTMLButtonElement).disabled) {
        (nextBtn as HTMLElement).click();
      }
    });

    await new Promise(resolve => setTimeout(resolve, 5000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    const finalUrl = page.url();

    log(`\n📍 Final URL: ${finalUrl}`);
    log("\n" + "=".repeat(60));
    log("✅ EMAIL SEND COMPLETED");
    log("=".repeat(60));

    return NextResponse.json({
      success: true,
      message: "Email send flow executed",
      email: email,
      finalUrl: finalUrl,
      logs: logs,
      screenshotB64: screenshot
    });

  } catch (error) {
    log(`\n❌ FATAL ERROR: ${error}`);
    if (error instanceof Error) {
      log(`Error message: ${error.message}`);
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
