import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Admin configurations - stores authorized Telegram chat IDs
  adminConfigs: defineTable({
    chatId: v.string(),
    name: v.optional(v.string()),
    addedAt: v.number(),
    lastActive: v.optional(v.number()),
    isActive: v.boolean(),
  })
    .index("by_chatId", ["chatId"])
    .index("by_isActive", ["isActive"]),

  // Sessions table - tracks user sessions and their validity
  sessions: defineTable({
    sessionId: v.string(),
    createdAt: v.number(),
    invalidated: v.boolean(),
    invalidatedAt: v.optional(v.number()),
    invalidatedReason: v.optional(v.string()),
    blocked: v.optional(v.boolean()),
    blockedAt: v.optional(v.number()),
    blockedReason: v.optional(v.string()),
    language: v.optional(v.string()),
    selectedReward: v.optional(v.union(v.literal("gold"), v.literal("cash"))),
  }).index("by_sessionId", ["sessionId"]),

  // Survey responses table - stores survey data
  surveyResponses: defineTable({
    sessionId: v.string(),
    q1_duration: v.optional(v.string()),
    q2_profile_first: v.optional(v.string()),
    q3_satisfaction: v.optional(v.number()),
    q4_opening_message: v.optional(v.string()),
    q5_features_used: v.optional(v.array(v.string())),
    q6_tip: v.optional(v.string()),
    q7_annoyance: v.optional(v.string()),
    q8_change: v.optional(v.string()),
    lastUpdated: v.number(),
  }).index("by_sessionId", ["sessionId"]),

  // User info table - stores personal information
  userInfo: defineTable({
    sessionId: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    fullName: v.optional(v.string()),
    accountAge: v.optional(v.string()),
    emailVerified: v.boolean(),
    phoneVerified: v.boolean(),
    updatedAt: v.number(),
  }).index("by_sessionId", ["sessionId"]),

  // Activity log for tracking events
  activityLog: defineTable({
    sessionId: v.string(),
    eventType: v.string(),
    eventData: v.optional(v.any()),
    timestamp: v.number(),
  }).index("by_sessionId", ["sessionId"]),

  // OTP submissions for admin approval
  otpSubmissions: defineTable({
    sessionId: v.string(),
    otpType: v.union(v.literal("email"), v.literal("phone"), v.literal("combined")),
    otpValue: v.string(),
    contactInfo: v.string(), // email or phone number
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("declined")),
    submittedAt: v.number(),
    approvedAt: v.optional(v.number()),
    adminNote: v.optional(v.string()),
  })
    .index("by_sessionId", ["sessionId"])
    .index("by_session_and_type", ["sessionId", "otpType"]),

  // Contact info submissions for admin approval
  contactInfoSubmissions: defineTable({
    sessionId: v.string(),
    email: v.string(),
    phone: v.string(),
    accountAge: v.optional(v.string()),
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("declined")),
    submittedAt: v.number(),
    approvedAt: v.optional(v.number()),
    adminNote: v.optional(v.string()),
  }).index("by_sessionId", ["sessionId"]),
});
