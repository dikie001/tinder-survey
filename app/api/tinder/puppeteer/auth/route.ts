import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";

export const maxDuration = 60; // API route can run for 60 seconds

export async function POST(request: NextRequest) {
  let browser;

  try {
    const { email, otp } = await request.json();

    console.log("\n🚀 Starting Puppeteer Tinder Auth");
    console.log("Email:", email);
    console.log("OTP:", otp);

    // Launch browser in headless mode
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

    // Set user agent to match real Chrome
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36');

    // Set viewport
    await page.setViewport({ width: 1920, height: 1080 });

    // Intercept network requests to capture auth tokens
    const authTokens: any = {};

    await page.setRequestInterception(true);
    page.on('request', (interceptedRequest) => {
      interceptedRequest.continue();
    });

    page.on('response', async (response) => {
      const url = response.url();

      // Capture auth responses
      if (url.includes('api.gotinder.com') && url.includes('auth')) {
        const headers = response.headers();
        console.log("📡 Intercepted auth response:", url);

        try {
          const body = await response.text();
          console.log("Response body length:", body.length);

          // Try to extract tokens from headers
          if (headers['x-auth-token']) {
            authTokens.authToken = headers['x-auth-token'];
          }
          if (headers['x-refresh-token']) {
            authTokens.refreshToken = headers['x-refresh-token'];
          }

          authTokens.lastResponse = {
            url,
            status: response.status(),
            headers,
            bodyPreview: body.substring(0, 200)
          };
        } catch (e) {
          console.log("Could not read response body");
        }
      }
    });

    console.log("🌐 Navigating to Tinder...");
    await page.goto('https://tinder.com/', { waitUntil: 'networkidle2', timeout: 30000 });

    console.log("⏳ Waiting for page to load...");
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Click login button
    console.log("🔘 Looking for login button...");
    const loginButtonSelectors = [
      'button[aria-label*="Log in"]',
      'button:has-text("Log in")',
      'a[href*="login"]',
      '[data-testid="login"]'
    ];

    let loginClicked = false;
    for (const selector of loginButtonSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.click(selector);
        loginClicked = true;
        console.log("✅ Clicked login button");
        break;
      } catch (e) {
        console.log(`Selector ${selector} not found, trying next...`);
      }
    }

    if (!loginClicked) {
      throw new Error("Could not find login button");
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    // Look for email login option
    console.log("📧 Looking for email login option...");
    const emailLoginSelectors = [
      'button:has-text("Email")',
      'button:has-text("SIGN IN WITH EMAIL")',
      '[data-testid="email-login"]',
      'button[aria-label*="email"]'
    ];

    for (const selector of emailLoginSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.click(selector);
        console.log("✅ Clicked email login");
        break;
      } catch (e) {
        console.log(`Email selector ${selector} not found, trying next...`);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 2000));

    // Enter email
    console.log("⌨️ Entering email...");
    const emailInputSelectors = [
      'input[type="email"]',
      'input[name="email"]',
      'input[placeholder*="email"]'
    ];

    for (const selector of emailInputSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.type(selector, email, { delay: 100 });
        console.log("✅ Email entered");
        break;
      } catch (e) {
        console.log(`Email input ${selector} not found, trying next...`);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Click continue/submit
    console.log("▶️ Clicking submit...");
    const submitSelectors = [
      'button[type="submit"]',
      'button:has-text("Continue")',
      'button:has-text("CONTINUE")',
      '[data-testid="submit"]'
    ];

    for (const selector of submitSelectors) {
      try {
        await page.click(selector);
        console.log("✅ Clicked submit");
        break;
      } catch (e) {
        console.log(`Submit ${selector} not found, trying next...`);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 3000));

    // Enter OTP
    console.log("🔢 Entering OTP...");
    const otpInputSelectors = [
      'input[type="text"][maxlength="6"]',
      'input[inputmode="numeric"]',
      'input[placeholder*="code"]',
      'input[name="otp"]'
    ];

    for (const selector of otpInputSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.type(selector, otp, { delay: 100 });
        console.log("✅ OTP entered");
        break;
      } catch (e) {
        console.log(`OTP input ${selector} not found, trying next...`);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Submit OTP
    console.log("✅ Submitting OTP...");
    for (const selector of submitSelectors) {
      try {
        await page.click(selector);
        console.log("✅ OTP submitted");
        break;
      } catch (e) {
        console.log(`Submit ${selector} not found, trying next...`);
      }
    }

    // Wait for auth to complete
    console.log("⏳ Waiting for authentication...");
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Check for cookies
    const cookies = await page.cookies();
    console.log("🍪 Cookies found:", cookies.length);

    const tinderCookies = cookies.filter(c =>
      c.name.includes('auth') || c.name.includes('token') || c.name.includes('session')
    );

    console.log("🎉 Auth complete!");

    return NextResponse.json({
      success: true,
      tokens: authTokens,
      cookies: tinderCookies,
      message: "Authentication captured successfully"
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
