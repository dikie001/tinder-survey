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
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu'
      ]
    });
    log("✅ Browser launched successfully");

    const page = await browser.newPage();
    log("✅ New page created");

    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36');
    await page.setViewport({ width: 1920, height: 1080 });

    // Step 1: Navigate to Tinder
    log("\n2️⃣ Navigating to https://tinder.com/...");
    try {
      await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });
      log("✅ Page loaded successfully");
    } catch (e) {
      log(`❌ Navigation failed: ${e}`);
      throw e;
    }

    let screenshot = await page.screenshot({ encoding: 'base64' });
    log(`✅ Screenshot 1 taken (after load)`);

    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 2: Click "Create account" button
    log("\n3️⃣ Looking for and clicking 'Create account' button...");
    const createResult = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const allButtonTexts = buttons.map((b, i) => `${i}: "${b.textContent?.trim()}"`).join('\n');
      console.log(`Found ${buttons.length} buttons:\n${allButtonTexts}`);

      const createButton = buttons.find(b => b.textContent?.toLowerCase().includes('create'));
      if (createButton) {
        console.log(`✅ Found "Create account" button`);
        (createButton as HTMLElement).click();
        return { found: true, text: createButton.textContent?.trim() };
      }
      console.log(`❌ "Create account" button NOT found`);
      return { found: false, allButtons: buttons.map(b => b.textContent?.trim()) };
    });

    if (!createResult.found) {
      log(`⚠️ Could not find 'Create account' button. Found these instead:`);
      log(JSON.stringify(createResult.allButtons, null, 2));
    } else {
      log(`✅ Clicked: "${createResult.text}"`);
    }

    await new Promise(resolve => setTimeout(resolve, 3000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    log(`✅ Screenshot 2 taken (after create click)`);

    // Step 3: Click "Log in with email" button
    log("\n4️⃣ Looking for and clicking 'Log in with email' button...");
    const emailLoginResult = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const allButtonTexts = buttons.map((b, i) => `${i}: "${b.textContent?.trim()}"`).join('\n');
      console.log(`Found ${buttons.length} buttons:\n${allButtonTexts}`);

      const emailLoginButton = buttons.find(b =>
        b.textContent?.toLowerCase().includes('log in with email')
      );
      if (emailLoginButton) {
        console.log(`✅ Found "Log in with email" button`);
        (emailLoginButton as HTMLElement).click();
        return { found: true, text: emailLoginButton.textContent?.trim() };
      }
      console.log(`❌ "Log in with email" button NOT found`);
      return { found: false, allButtons: buttons.map(b => b.textContent?.trim()) };
    });

    if (!emailLoginResult.found) {
      log(`⚠️ Could not find 'Log in with email' button. Found these instead:`);
      log(JSON.stringify(emailLoginResult.allButtons, null, 2));
    } else {
      log(`✅ Clicked: "${emailLoginResult.text}"`);
    }

    await new Promise(resolve => setTimeout(resolve, 3000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    log(`✅ Screenshot 3 taken (after email login click)`);

    // Step 4: Find and fill email input
    log("\n5️⃣ Finding email input field and entering: " + email);
    const emailInputResult = await page.evaluate((emailValue) => {
      const inputs = Array.from(document.querySelectorAll('input'));
      console.log(`Found ${inputs.length} input fields`);
      inputs.forEach((i, idx) => {
        const inp = i as HTMLInputElement;
        console.log(`Input ${idx}: type="${inp.type}", placeholder="${inp.placeholder}", id="${inp.id}", name="${inp.name}"`);
      });

      let foundInput = null;
      inputs.forEach((i) => {
        const inp = i as HTMLInputElement;
        if (!foundInput && (inp.placeholder?.toLowerCase().includes('email') || inp.type === 'email')) {
          foundInput = i;
        }
      });

      if (foundInput) {
        const inp = foundInput as HTMLInputElement;
        console.log(`✅ Found email input with placeholder: "${inp.placeholder}"`);
        inp.value = emailValue;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        inp.dispatchEvent(new Event('blur', { bubbles: true }));
        return { found: true, placeholder: inp.placeholder };
      }

      console.log(`❌ Email input NOT found`);
      return { found: false, totalInputs: inputs.length };
    }, email);

    if (!emailInputResult.found) {
      log(`⚠️ Could not find email input field. There were ${emailInputResult.totalInputs} input fields total.`);
    } else {
      log(`✅ Email entered successfully (placeholder: "${emailInputResult.placeholder}")`);
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    log(`✅ Screenshot 4 taken (after email entered)`);

    // Step 5: Click "Next" button
    log("\n6️⃣ Looking for and clicking 'Next' button...");
    const nextResult = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const allButtonTexts = buttons.map((b, i) => `${i}: "${b.textContent?.trim()}"`).join('\n');
      console.log(`Found ${buttons.length} buttons:\n${allButtonTexts}`);

      const nextButton = buttons.find(b =>
        b.textContent?.trim().toLowerCase() === 'next'
      );
      if (nextButton) {
        console.log(`✅ Found "Next" button`);
        (nextButton as HTMLElement).click();
        return { found: true, text: nextButton.textContent?.trim() };
      }
      console.log(`❌ "Next" button NOT found`);
      return { found: false, allButtons: buttons.map(b => b.textContent?.trim()) };
    });

    if (!nextResult.found) {
      log(`⚠️ Could not find 'Next' button. Found these buttons:`);
      log(JSON.stringify(nextResult.allButtons, null, 2));
    } else {
      log(`✅ Clicked: "${nextResult.text}"`);
    }

    log("\n⏳ Waiting 5 seconds for email to be sent...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    screenshot = await page.screenshot({ encoding: 'base64' });
    log(`✅ Screenshot 5 taken (final state)`);

    const finalUrl = page.url();
    log(`\nℹ️ Final URL: ${finalUrl}`);

    log("\n" + "=".repeat(60));
    log("✅ PUPPETEER EMAIL SEND COMPLETED");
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
