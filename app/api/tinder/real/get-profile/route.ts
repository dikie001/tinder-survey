import { NextRequest, NextResponse } from "next/server";

/**
 * TINDER GET PROFILE - Extract Account Age
 * 
 * Uses the auth_token from phone verification to fetch user profile
 * and extract account creation/profile creation date
 * 
 * GET https://api.gotinder.com/v2/user/me
 * Headers: X-Auth-Token, User-Agent, etc.
 */

const TINDER_PROFILE_URL = "https://api.gotinder.com/v2/user/me";

export async function POST(request: NextRequest) {
  try {
    const {
      authToken,
      sessionId,
    } = await request.json();

    console.log("\n=== TINDER GET PROFILE (Extract Account Age) ===");

    // Validate
    if (!authToken) {
      return NextResponse.json({
        success: false,
        error: "Auth token required"
      }, { status: 400 });
    }

    const headers = {
      "accept": "application/json",
      "accept-language": "en,en-US,sw",
      "app-version": "1073704",
      "origin": "https://tinder.com",
      "platform": "web",
      "priority": "u=1, i",
      "referer": "https://tinder.com/",
      "sec-ch-ua": '"Google Chrome";v="153", "Not_A Brand";v="8", "Chromium";v="153"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"Windows"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "cross-site",
      "tinder-version": "7.37.4",
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36",
      "x-auth-token": authToken,
      "x-supported-image-formats": "webp,jpeg",
    };

    console.log("📤 Fetching profile from Tinder API...");

    const response = await fetch(TINDER_PROFILE_URL, {
      method: "GET",
      headers,
    });

    console.log("Response:", response.status, response.statusText);

    if (!response.ok) {
      console.error("❌ Profile fetch failed:", response.status);
      return NextResponse.json({
        success: false,
        status: response.status,
        error: "Failed to fetch profile",
      }, { status: 200 });
    }

    const profileData = await response.json();
    console.log("✅ Profile data received");

    // Extract account age from profile data
    let accountAge: string | null = null;
    let profileCreatedAtMs: number | null = null;

    if (profileData?.result?.user) {
      const user = profileData.result.user;
      
      // Try to extract creation timestamp
      if (user.create_date) {
        profileCreatedAtMs = user.create_date;
      } else if (user.created_at) {
        profileCreatedAtMs = new Date(user.created_at).getTime();
      }

      // Calculate account age
      if (profileCreatedAtMs) {
        const createdDate = new Date(profileCreatedAtMs);
        const now = new Date();
        const ageMs = now.getTime() - createdDate.getTime();
        const ageYears = ageMs / (1000 * 60 * 60 * 24 * 365.25);
        const ageMonths = ageYears * 12;
        const ageDays = ageMs / (1000 * 60 * 60 * 24);

        console.log(`Profile created: ${createdDate.toISOString()}`);
        console.log(`Account age: ${ageYears.toFixed(2)} years, ${ageMonths.toFixed(1)} months, ${ageDays.toFixed(1)} days`);

        // Format account age for human readability
        if (ageYears >= 2) {
          accountAge = `${Math.floor(ageYears)}+ years`;
        } else if (ageYears >= 1) {
          accountAge = `1+ year`;
        } else if (ageMonths >= 6) {
          accountAge = `6+ months`;
        } else if (ageMonths >= 3) {
          accountAge = `3+ months`;
        } else if (ageMonths >= 1) {
          accountAge = `1+ month`;
        } else if (ageDays >= 7) {
          accountAge = `${Math.floor(ageDays / 7)}+ weeks`;
        } else {
          accountAge = `${Math.floor(ageDays)}+ days`;
        }
      }
    }

    console.log("✅ Account age extracted:", accountAge || "N/A");
    console.log("=== END ===\n");

    return NextResponse.json({
      success: true,
      status: 200,
      accountAge,
      profileCreatedAtMs,
      raw_profile: profileData,
      message: `✅ Profile fetched! Account age: ${accountAge || "Unknown"}`
    }, { status: 200 });

  } catch (error) {
    console.error("❌ Error:", error);
    return NextResponse.json({
      success: false,
      error: "Internal error",
      details: error instanceof Error ? error.message : "Unknown"
    }, { status: 500 });
  }
}
