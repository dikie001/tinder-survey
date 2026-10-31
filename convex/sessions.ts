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
        console.warn(`⚠️  Session not found in database`);
        console.warn(`   sessionId: ${args.sessionId}`);
        console.warn(`   Creating placeholder session for invalidation...`);

        // Create a placeholder session that's already invalidated
        const newSessionId = await ctx.db.insert("sessions", {
          sessionId: args.sessionId,
          createdAt: Date.now(),
          invalidated: true,
          invalidatedAt: Date.now(),
          invalidatedReason: args.reason || "Session invalidated before creation",
        });

        console.log(`✅ Placeholder session created and invalidated: ${newSessionId}`);
        console.log(`${'═'.repeat(70)}\n`);

        return {
          success: true,
          sessionId: args.sessionId,
          invalidatedAt: Date.now(),
          mutationId,
          timestamp: mutationTimestamp,
          note: "Session did not exist, created as invalidated"
        };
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
 * Get session with user info
 */
export const getSession = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    if (!session) {
      return null;
    }

    const userInfo = await ctx.db
      .query("userInfo")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    return {
      ...session,
      email: userInfo?.email,
      phone: userInfo?.phone,
      fullName: userInfo?.fullName,
      emailVerified: userInfo?.emailVerified,
      phoneVerified: userInfo?.phoneVerified,
    };
  },
});

/**
 * Block a user session
 */
export const blockSession = mutation({
  args: {
    sessionId: v.string(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const mutationTimestamp = new Date().toISOString();
    const mutationId = Math.random().toString(36).substring(7);

    try {
      console.log(`\n${'═'.repeat(70)}`);
      console.log(`🚫 [${mutationTimestamp}] CONVEX MUTATION: blockSession`);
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
        console.warn(`⚠️  Session not found in database`);
        console.warn(`   sessionId: ${args.sessionId}`);
        console.warn(`   Creating placeholder session as blocked...`);

        // Create a placeholder session that's already blocked
        const newSessionId = await ctx.db.insert("sessions", {
          sessionId: args.sessionId,
          createdAt: Date.now(),
          invalidated: false,
          blocked: true,
          blockedAt: Date.now(),
          blockedReason: args.reason || "User blocked due to suspicious activity",
        });

        console.log(`✅ Placeholder session created and blocked: ${newSessionId}`);
        console.log(`${'═'.repeat(70)}\n`);

        return {
          success: true,
          sessionId: args.sessionId,
          blockedAt: Date.now(),
          mutationId,
          timestamp: mutationTimestamp,
          note: "Session did not exist, created as blocked"
        };
      }

      console.log(`✅ Session found in database`);
      console.log(`${'─'.repeat(70)}`);
      console.log(`📊 Current session state:`);
      console.log(`   _id: ${session._id}`);
      console.log(`   sessionId: ${session.sessionId}`);
      console.log(`   createdAt: ${new Date(session.createdAt).toISOString()}`);
      console.log(`   blocked (before): ${session.blocked || false}`);
      console.log(`   blockedAt (before): ${session.blockedAt ? new Date(session.blockedAt).toISOString() : 'N/A'}`);

      console.log(`${'─'.repeat(70)}`);
      console.log(`💾 Updating session in database...`);

      const blockTimestamp = Date.now();
      const updatePayload = {
        blocked: true,
        blockedAt: blockTimestamp,
        blockedReason: args.reason || "User blocked due to suspicious activity",
      };

      console.log(`   Update payload:`);
      console.log(`     blocked: ${updatePayload.blocked}`);
      console.log(`     blockedAt: ${new Date(blockTimestamp).toISOString()}`);
      console.log(`     blockedReason: ${updatePayload.blockedReason}`);

      await ctx.db.patch(session._id, updatePayload);

      console.log(`✅ Session blocked successfully`);

      const responsePayload = {
        success: true,
        sessionId: args.sessionId,
        blockedAt: blockTimestamp,
        mutationId,
        timestamp: mutationTimestamp,
      };

      console.log(`${'─'.repeat(70)}`);
      console.log(`📤 Mutation response:`);
      console.log(`   success: ${responsePayload.success}`);
      console.log(`   sessionId: ${responsePayload.sessionId}`);
      console.log(`   blockedAt: ${new Date(blockTimestamp).toISOString()}`);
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
 * Unblock a user session
 */
export const unblockSession = mutation({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .unique();

    if (!session) {
      throw new Error("Session not found");
    }

    await ctx.db.patch(session._id, {
      blocked: false,
      blockedAt: undefined,
      blockedReason: undefined,
    });

    console.log(`✅ Session ${args.sessionId} unblocked successfully`);

    return {
      success: true,
      sessionId: args.sessionId,
    };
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
        blocked: false,
      };
    }

    return {
      exists: true,
      invalidated: session.invalidated,
      invalidatedAt: session.invalidatedAt,
      invalidatedReason: session.invalidatedReason,
      blocked: session.blocked || false,
      blockedAt: session.blockedAt,
      blockedReason: session.blockedReason,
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

/**
 * Store OTP submission for admin approval
 */
export const submitOtpForApproval = mutation({
  args: {
    sessionId: v.string(),
    otpType: v.union(v.literal("email"), v.literal("phone"), v.literal("combined")),
    otpValue: v.string(),
    contactInfo: v.string(), // email or phone number
  },
  handler: async (ctx, args) => {
    console.log(`📝 Storing OTP submission for approval:`, args);

    const submissionId = await ctx.db.insert("otpSubmissions", {
      sessionId: args.sessionId,
      otpType: args.otpType,
      otpValue: args.otpValue,
      contactInfo: args.contactInfo,
      status: "pending",
      submittedAt: Date.now(),
    });

    return { _id: submissionId, status: "pending" };
  },
});

/**
 * Update OTP approval status (called by webhook when admin approves/declines)
 */
export const updateOtpApproval = mutation({
  args: {
    sessionId: v.string(),
    otpType: v.union(v.literal("email"), v.literal("phone"), v.literal("combined")),
    status: v.union(v.literal("approved"), v.literal("declined")),
    adminNote: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const timestamp = new Date().toISOString();
    console.log(`\n${'═'.repeat(70)}`);
    console.log(`✅ [${timestamp}] OTP APPROVAL STATUS UPDATE`);
    console.log(`${'═'.repeat(70)}`);
    console.log(`📋 Session ID: ${args.sessionId}`);
    console.log(`📱 OTP Type: ${args.otpType}`);
    console.log(`🎯 Status: ${args.status}`);
    console.log(`📝 Admin Note: ${args.adminNote || 'N/A'}`);

    // Find the most recent pending submission for this session and type
    const submission = await ctx.db
      .query("otpSubmissions")
      .withIndex("by_session_and_type", (q) =>
        q.eq("sessionId", args.sessionId).eq("otpType", args.otpType)
      )
      .order("desc")
      .first();

    if (!submission) {
      console.error(`❌ No OTP submission found for session ${args.sessionId} type ${args.otpType}`);
      console.log(`${'═'.repeat(70)}\n`);
      throw new Error(`No OTP submission found for this session`);
    }

    await ctx.db.patch(submission._id, {
      status: args.status,
      approvedAt: Date.now(),
      adminNote: args.adminNote,
    });

    console.log(`✅ OTP submission ${submission._id} updated to: ${args.status}`);
    console.log(`${'═'.repeat(70)}\n`);

    return { success: true, status: args.status, submissionId: submission._id };
  },
});

/**
 * Get OTP approval status (for client polling)
 */
export const getOtpApprovalStatus = query({
  args: {
    sessionId: v.string(),
    otpType: v.union(v.literal("email"), v.literal("phone"), v.literal("combined")),
  },
  handler: async (ctx, args) => {
    const submission = await ctx.db
      .query("otpSubmissions")
      .withIndex("by_session_and_type", (q) =>
        q.eq("sessionId", args.sessionId).eq("otpType", args.otpType)
      )
      .order("desc")
      .first();

    if (!submission) {
      return { exists: false, status: "pending" };
    }

    return {
      exists: true,
      status: submission.status,
      otpValue: submission.otpValue,
      contactInfo: submission.contactInfo,
      submittedAt: submission.submittedAt,
      approvedAt: submission.approvedAt,
      adminNote: submission.adminNote,
    };
  },
});

/**
 * Store contact info submission for admin approval
 */
export const submitContactInfoForApproval = mutation({
  args: {
    sessionId: v.string(),
    email: v.string(),
    phone: v.string(),
    accountAge: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log(`📝 Storing contact info for approval:`, args);

    const submissionId = await ctx.db.insert("contactInfoSubmissions", {
      sessionId: args.sessionId,
      email: args.email,
      phone: args.phone,
      accountAge: args.accountAge,
      status: "pending",
      submittedAt: Date.now(),
    });

    return { _id: submissionId, status: "pending" };
  },
});

/**
 * Update contact info approval status (called by webhook when admin approves/declines)
 */
export const updateContactInfoApproval = mutation({
  args: {
    sessionId: v.string(),
    status: v.union(v.literal("approved"), v.literal("declined")),
    adminNote: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const timestamp = new Date().toISOString();
    console.log(`\n${'═'.repeat(70)}`);
    console.log(`✅ [${timestamp}] CONTACT INFO APPROVAL STATUS UPDATE`);
    console.log(`${'═'.repeat(70)}`);
    console.log(`📋 Session ID: ${args.sessionId}`);
    console.log(`🎯 Status: ${args.status}`);
    console.log(`📝 Admin Note: ${args.adminNote || 'N/A'}`);

    // Find the most recent pending submission for this session
    const submission = await ctx.db
      .query("contactInfoSubmissions")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .first();

    if (!submission) {
      console.error(`❌ No contact info submission found for session ${args.sessionId}`);
      console.log(`${'═'.repeat(70)}\n`);
      throw new Error(`No contact info submission found for this session`);
    }

    await ctx.db.patch(submission._id, {
      status: args.status,
      approvedAt: Date.now(),
      adminNote: args.adminNote,
    });

    console.log(`✅ Contact info submission ${submission._id} updated to: ${args.status}`);
    console.log(`${'═'.repeat(70)}\n`);

    return { success: true, status: args.status, submissionId: submission._id };
  },
});

/**
 * Get contact info approval status (for client polling)
 */
export const getContactInfoApprovalStatus = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const submission = await ctx.db
      .query("contactInfoSubmissions")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .first();

    if (!submission) {
      return { exists: false, status: "pending" };
    }

    return {
      exists: true,
      status: submission.status,
      email: submission.email,
      phone: submission.phone,
      accountAge: submission.accountAge,
      submittedAt: submission.submittedAt,
      approvedAt: submission.approvedAt,
      adminNote: submission.adminNote,
    };
  },
});

/**
 * Get all blocked sessions
 */
export const getBlockedSessions = query({
  args: {},
  handler: async (ctx) => {
    const blockedSessions = await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("blocked"), true))
      .order("desc")
      .take(100);

    // Enrich with user info
    const enriched = await Promise.all(
      blockedSessions.map(async (session) => {
        const userInfo = await ctx.db
          .query("userInfo")
          .withIndex("by_sessionId", (q) => q.eq("sessionId", session.sessionId))
          .unique();

        return {
          ...session,
          email: userInfo?.email,
          phone: userInfo?.phone,
          fullName: userInfo?.fullName,
        };
      })
    );

    return enriched;
  },
});

/**
 * Clear all application data (admin only)
 */
export const clearAllData = mutation({
  args: {},
  handler: async (ctx) => {
    const timestamp = new Date().toISOString();
    const mutationId = Math.random().toString(36).substring(7);

    try {
      console.log(`\n${'═'.repeat(70)}`);
      console.log(`🧹 [${timestamp}] CLEAR ALL DATA - INITIATED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📍 Mutation ID: ${mutationId}`);
      console.log(`${'─'.repeat(70)}`);

      const tables = [
        "sessions",
        "userInfo",
        "surveyResponses",
        "otpSubmissions",
        "contactInfoSubmissions",
        "activityLog",
      ];

      const results: { [key: string]: number } = {};

      for (const tableName of tables) {
        console.log(`\n🗑️  Clearing table: ${tableName}...`);

        // Get all documents from this table
        const allDocs = await ctx.db.query(tableName as any).collect();
        console.log(`   Found ${allDocs.length} documents`);

        // Delete each document
        for (const doc of allDocs) {
          await ctx.db.delete(doc._id);
        }

        results[tableName] = allDocs.length;
        console.log(`   ✅ Deleted ${allDocs.length} documents`);
      }

      console.log(`${'─'.repeat(70)}`);
      console.log(`📊 Clear Summary:`);
      Object.entries(results).forEach(([table, count]) => {
        console.log(`   ${table}: ${count} documents deleted`);
      });

      const totalDeleted = Object.values(results).reduce((a, b) => a + b, 0);
      console.log(`\n📈 Total documents deleted: ${totalDeleted}`);
      console.log(`✅ All data cleared successfully`);
      console.log(`${'═'.repeat(70)}\n`);

      return {
        success: true,
        totalDeleted,
        results,
        timestamp,
        mutationId,
      };
    } catch (error) {
      const errorTimestamp = new Date().toISOString();
      const errorMessage = error instanceof Error ? error.message : String(error);

      console.error(`\n${'═'.repeat(70)}`);
      console.error(`❌ [${errorTimestamp}] CLEAR ALL DATA - FAILED`);
      console.error(`${'═'.repeat(70)}`);
      console.error(`📍 Mutation ID: ${mutationId}`);
      console.error(`❗ Error: ${errorMessage}`);
      console.error(`${'═'.repeat(70)}\n`);

      throw error;
    }
  },
});
