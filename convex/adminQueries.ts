import { query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Get admin dashboard statistics
 */
export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    // Get all sessions
    const allSessions = await ctx.db.query("sessions").collect();
    
    // Get all survey responses
    const allSurveys = await ctx.db.query("surveyResponses").collect();
    
    // Get all OTP submissions
    const allOtpSubmissions = await ctx.db.query("otpSubmissions").collect();
    
    // Get all user info
    const allUserInfo = await ctx.db.query("userInfo").collect();

    // Calculate stats
    const totalSessions = allSessions.length;
    const activeSessions = allSessions.filter(s => !s.invalidated).length;
    const invalidatedSessions = allSessions.filter(s => s.invalidated).length;
    const completedSurveys = allSurveys.length;
    
    const pendingOtps = allOtpSubmissions.filter(o => o.status === "pending").length;
    const approvedOtps = allOtpSubmissions.filter(o => o.status === "approved").length;
    const declinedOtps = allOtpSubmissions.filter(o => o.status === "declined").length;
    
    const emailVerifications = allOtpSubmissions.filter(o => o.otpType === "email").length;
    const phoneVerifications = allOtpSubmissions.filter(o => o.otpType === "phone").length;
    
    const verifiedUsers = allUserInfo.filter(u => u.emailVerified && u.phoneVerified).length;

    return {
      totalSessions,
      activeSessions,
      invalidatedSessions,
      completedSurveys,
      pendingOtps,
      approvedOtps,
      declinedOtps,
      emailVerifications,
      phoneVerifications,
      verifiedUsers,
    };
  },
});

/**
 * Get recent sessions
 */
export const getRecentSessions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    
    const sessions = await ctx.db
      .query("sessions")
      .order("desc")
      .take(limit);

    return sessions;
  },
});

/**
 * Get recent OTP submissions
 */
export const getRecentOtpSubmissions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    
    const submissions = await ctx.db
      .query("otpSubmissions")
      .order("desc")
      .take(limit);

    return submissions;
  },
});
