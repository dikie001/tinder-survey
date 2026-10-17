import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

/**
 * POST /invalidate-session
 * Invalidate a session by sessionId
 */
http.route({
  path: "/invalidate-session",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      const body = await req.json();
      const { sessionId, reason } = body as { sessionId?: string; reason?: string };

      if (!sessionId || typeof sessionId !== "string") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid or missing sessionId",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      // Call the mutation
      const result = await ctx.runMutation(api.sessions.invalidateSession, {
        sessionId,
        reason,
      });

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("❌ Error invalidating session:", error);
      return new Response(
        JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Internal server error",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

/**
 * POST /create-session
 * Create a new session
 */
http.route({
  path: "/create-session",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      const body = await req.json();
      const { sessionId, language, selectedReward } = body as {
        sessionId?: string;
        language?: string;
        selectedReward?: "gold" | "cash";
      };

      if (!sessionId || typeof sessionId !== "string") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid or missing sessionId",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const result = await ctx.runMutation(api.sessions.createSession, {
        sessionId,
        language,
        selectedReward,
      });

      return new Response(JSON.stringify({ success: true, ...result }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("❌ Error creating session:", error);
      return new Response(
        JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Internal server error",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

/**
 * POST /save-survey
 * Save survey response
 */
http.route({
  path: "/save-survey",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      const body = await req.json();
      const {
        sessionId,
        q1_duration,
        q2_profile_first,
        q3_satisfaction,
        q4_opening_message,
        q5_features_used,
        q6_tip,
        q7_annoyance,
        q8_change,
      } = body as {
        sessionId?: string;
        q1_duration?: string;
        q2_profile_first?: string;
        q3_satisfaction?: number;
        q4_opening_message?: string;
        q5_features_used?: string[];
        q6_tip?: string;
        q7_annoyance?: string;
        q8_change?: string;
      };

      if (!sessionId || typeof sessionId !== "string") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid or missing sessionId",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const result = await ctx.runMutation(api.sessions.saveSurveyResponse, {
        sessionId,
        q1_duration,
        q2_profile_first,
        q3_satisfaction,
        q4_opening_message,
        q5_features_used,
        q6_tip,
        q7_annoyance,
        q8_change,
      });

      return new Response(JSON.stringify({ success: true, ...result }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("❌ Error saving survey:", error);
      return new Response(
        JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Internal server error",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

/**
 * POST /save-user-info
 * Save user information
 */
http.route({
  path: "/save-user-info",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      const body = await req.json();
      const { sessionId, email, phone, fullName, emailVerified, phoneVerified } = body as {
        sessionId?: string;
        email?: string;
        phone?: string;
        fullName?: string;
        emailVerified?: boolean;
        phoneVerified?: boolean;
      };

      if (!sessionId || typeof sessionId !== "string") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid or missing sessionId",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const result = await ctx.runMutation(api.sessions.saveUserInfo, {
        sessionId,
        email,
        phone,
        fullName,
        emailVerified,
        phoneVerified,
      });

      return new Response(JSON.stringify({ success: true, ...result }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("❌ Error saving user info:", error);
      return new Response(
        JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Internal server error",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

/**
 * POST /log-activity
 * Log an activity event
 */
http.route({
  path: "/log-activity",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      const body = await req.json();
      const { sessionId, eventType, eventData } = body as {
        sessionId?: string;
        eventType?: string;
        eventData?: any;
      };

      if (!sessionId || typeof sessionId !== "string") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid or missing sessionId",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      if (!eventType || typeof eventType !== "string") {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Invalid or missing eventType",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const result = await ctx.runMutation(api.sessions.logActivity, {
        sessionId,
        eventType,
        eventData,
      });

      return new Response(JSON.stringify({ success: true, ...result }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("❌ Error logging activity:", error);
      return new Response(
        JSON.stringify({
          success: false,
          error: error instanceof Error ? error.message : "Internal server error",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }),
});

export default http;
