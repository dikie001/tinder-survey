import { getSessionId, getSelectedLanguage, getSelectedReward } from "./session";

/**
 * Initialize a session in Convex
 * Call this when the app first loads to create/sync the session
 */
export async function initializeSession(): Promise<boolean> {
  try {
    const sessionId = getSessionId();
    const language = getSelectedLanguage();
    const selectedReward = getSelectedReward();

    if (!sessionId) {
      console.error("❌ No session ID available");
      return false;
    }

    console.log("📝 Initializing session in Convex...", {
      sessionId,
      language,
      selectedReward,
    });

    // Call the API endpoint
    const response = await fetch("/api/convex/create-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        language,
        selectedReward,
      }),
    });

    const responseText = await response.text();
    console.log("📡 Response status:", response.status, "Text:", responseText);

    if (!response.ok) {
      console.error("❌ Failed to initialize session:", response.status, responseText);
      return false;
    }

    try {
      const data = JSON.parse(responseText);
      console.log("✅ Session initialized in Convex:", data);
      return true;
    } catch (e) {
      console.error("❌ Failed to parse response:", responseText);
      return false;
    }
  } catch (error) {
    console.error("❌ Error initializing session:", {
      error,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return false;
  }
}

