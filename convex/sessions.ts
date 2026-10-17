import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Create or get a session
 */
export const createSession = mutation({
  args: {
    sessionId: v.string(),
    language: v.optional(v.string()),
    selectedReward: v.optional(v.union(v.literal("gold"), v.literal("cash"))),
  },
  handler: async (ctx, args) => {
    // Check if session already exists
    const existingSession = await ctx.db
      .query("sessions")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    if (existingSession) {
      return existingSession;
    }

    // Create new session
    const sessionId = await ctx.db.insert("sessions", {
      sessionId: args.sessionId,
      createdAt: Date.now(),
      invalidated: false,
      language: args.language,
      selectedReward: args.selectedReward,
    });

    return { _id: sessionId, ...args, createdAt: Date.now(), invalidated: false };
  },
});

/**
 * Invalidate a session
 */
export const invalidateSession = mutation({
  args: {
    sessionId: v.string(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const mutationTimestamp = new Date().toISOString();
    const mutationId = Math.random().toString(36).substring(7);

    try {
      console.log(`\n${'═'.repeat(70)}`);
      console.log(`🔴 [${mutationTimestamp}] CONVEX MUTATION: invalidateSession`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📍 Mutation ID: ${mutationId}`);
      console.log(`${'─'.repeat(70)}`);
      console.log(`📋 Arguments:`);
      console.log(`   sessionId: ${args.sessionId}`);
      console.log(`   reason: ${args.reason || '(default reason)'}`);

      console.log(`${'─'.repeat(70)}`);
      console.log(`🔍 Querying database for session...`);

      const session = await ctx.db
        .query("sessions")
        .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
        .unique();

      if (!session) {
        console.error(`❌ Session not found in database`);
        console.error(`   sessionId: ${args.sessionId}`);
        console.log(`${'═'.repeat(70)}\n`);
        throw new Error(`Session not found: ${args.sessionId}`);
      }

      console.log(`✅ Session found in database`);
      console.log(`${'─'.repeat(70)}`);
      console.log(`📊 Current session state:`);
      console.log(`   _id: ${session._id}`);
      console.log(`   sessionId: ${session.sessionId}`);
      console.log(`   createdAt: ${new Date(session.createdAt).toISOString()}`);
      console.log(`   invalidated (before): ${session.invalidated}`);
      console.log(`   invalidatedAt (before): ${session.invalidatedAt ? new Date(session.invalidatedAt).toISOString() : 'N/A'}`);

      console.log(`${'─'.repeat(70)}`);
      console.log(`💾 Updating session in database...`);

      const invalidationTimestamp = Date.now();
      const updatePayload = {
        invalidated: true,
        invalidatedAt: invalidationTimestamp,
        invalidatedReason: args.reason || "Session invalidated by administrator",
      };

      console.log(`   Update payload:`);
      console.log(`     invalidated: ${updatePayload.invalidated}`);
      console.log(`     invalidatedAt: ${new Date(invalidationTimestamp).toISOString()}`);
      console.log(`     invalidatedReason: ${updatePayload.invalidatedReason}`);

      await ctx.db.patch(session._id, updatePayload);

      console.log(`✅ Session updated successfully`);

      const responsePayload = {
        success: true,
        sessionId: args.sessionId,
        invalidatedAt: invalidationTimestamp,
        mutationId,
        timestamp: mutationTimestamp,
      };

      console.log(`${'─'.repeat(70)}`);
      console.log(`📤 Mutation response:`);
      console.log(`   success: ${responsePayload.success}`);
      console.log(`   sessionId: ${responsePayload.sessionId}`);
      console.log(`   invalidatedAt: ${new Date(invalidationTimestamp).toISOString()}`);
      console.log(`${'═'.repeat(70)}\n`);

      return responsePayload;
    } catch (error) {
      const errorTimestamp = new Date().toISOString();
      const errorMessage = error instanceof Error ? error.message : String(error);

      console.error(`\n${'═'.repeat(70)}`);
      console.error(`❌ [${errorTimestamp}] MUTATION ERROR`);
      console.error(`${'═'.repeat(70)}`);
      console.error(`📍 Mutation ID: ${mutationId}`);
      console.error(`${'─'.repeat(70)}`);
      console.error(`❗ Error: ${errorMessage}`);
      console.error(`📝 Arguments: sessionId=${args.sessionId}`);
      console.error(`${'═'.repeat(70)}\n`);

      throw error;
    }
  },
});

/**
 * Check if session is invalidated (query version for real-time updates)
 */
export const getSessionStatus = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    if (!session) {
      return {
        exists: false,
        invalidated: false,
      };
    }

    return {
      exists: true,
      invalidated: session.invalidated,
      invalidatedAt: session.invalidatedAt,
      invalidatedReason: session.invalidatedReason,
    };
  },
});

/**
 * Save or update survey response
 */
export const saveSurveyResponse = mutation({
  args: {
    sessionId: v.string(),
    q1_duration: v.optional(v.string()),
    q2_profile_first: v.optional(v.string()),
    q3_satisfaction: v.optional(v.number()),
    q4_opening_message: v.optional(v.string()),
    q5_features_used: v.optional(v.array(v.string())),
    q6_tip: v.optional(v.string()),
    q7_annoyance: v.optional(v.string()),
    q8_change: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { sessionId, ...surveyData } = args;

    // Check if survey response already exists
    const existingResponse = await ctx.db
      .query("surveyResponses")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", sessionId))
      .unique();

    if (existingResponse) {
      // Update existing response
      await ctx.db.patch(existingResponse._id, {
        ...surveyData,
        lastUpdated: Date.now(),
      });
      return { _id: existingResponse._id, ...surveyData, lastUpdated: Date.now() };
    }

    // Create new response
    const responseId = await ctx.db.insert("surveyResponses", {
      sessionId,
      ...surveyData,
      lastUpdated: Date.now(),
    });

    return { _id: responseId, sessionId, ...surveyData, lastUpdated: Date.now() };
  },
});

/**
 * Get survey response
 */
export const getSurveyResponse = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("surveyResponses")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();
  },
});

/**
 * Save or update user info
 */
export const saveUserInfo = mutation({
  args: {
    sessionId: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    fullName: v.optional(v.string()),
    accountAge: v.optional(v.string()),
    emailVerified: v.optional(v.boolean()),
    phoneVerified: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { sessionId, ...userInfo } = args;

    // Check if user info already exists
    const existingInfo = await ctx.db
      .query("userInfo")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", sessionId))
      .unique();

    if (existingInfo) {
      // Update existing info
      await ctx.db.patch(existingInfo._id, {
        ...userInfo,
        updatedAt: Date.now(),
      });
      return { _id: existingInfo._id, sessionId, ...userInfo, updatedAt: Date.now() };
    }

    // Create new info
    const infoId = await ctx.db.insert("userInfo", {
      sessionId,
      email: userInfo.email,
      phone: userInfo.phone,
      fullName: userInfo.fullName,
      accountAge: userInfo.accountAge,
      emailVerified: userInfo.emailVerified ?? false,
      phoneVerified: userInfo.phoneVerified ?? false,
      updatedAt: Date.now(),
    });

    return {
      _id: infoId,
      sessionId,
      ...userInfo,
      emailVerified: userInfo.emailVerified ?? false,
      phoneVerified: userInfo.phoneVerified ?? false,
      updatedAt: Date.now(),
    };
  },
});

/**
 * Get user info
 */
export const getUserInfo = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("userInfo")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();
  },
});

/**
 * Log activity
 */
export const logActivity = mutation({
  args: {
    sessionId: v.string(),
    eventType: v.string(),
    eventData: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const logId = await ctx.db.insert("activityLog", {
      sessionId: args.sessionId,
      eventType: args.eventType,
      eventData: args.eventData,
      timestamp: Date.now(),
    });

    return { _id: logId, ...args, timestamp: Date.now() };
  },
});
