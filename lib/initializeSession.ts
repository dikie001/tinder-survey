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

    console.log("📝 Initializing session in Convex...");

    // Call the HTTP endpoint via Convex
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

    if (!response.ok) {
      const errorData = await response.json();
      console.error("❌ Failed to initialize session:", errorData);
      return false;
    }

    const data = await response.json();
    console.log("✅ Session initialized in Convex:", data);
    return true;
  } catch (error) {
    console.error("❌ Error initializing session:", error);
    return false;
  }
}
