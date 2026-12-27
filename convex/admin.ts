import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Get all active admin chat IDs
 */
export const getActiveAdminChatIds = query({
  args: {},
  handler: async (ctx) => {
    const admins = await ctx.db
      .query("adminConfigs")
      .withIndex("by_isActive", (q) => q.eq("isActive", true))
      .collect();

    return admins.map((admin) => admin.chatId);
  },
});

/**
 * Get all admins (active and inactive)
 */
export const getAllAdmins = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("adminConfigs").collect();
  },
});

/**
 * Add or update an admin chat ID
 */
export const addAdminChatId = mutation({
  args: {
    chatId: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if admin already exists
    const existingAdmin = await ctx.db
      .query("adminConfigs")
      .withIndex("by_chatId", (q) => q.eq("chatId", args.chatId))
      .unique();

    if (existingAdmin) {
      // Update existing admin
      await ctx.db.patch(existingAdmin._id, {
        isActive: true,
        lastActive: Date.now(),
        name: args.name || existingAdmin.name,
      });

      return { success: true, action: "updated", chatId: args.chatId };
    }

    // Add new admin
    const adminId = await ctx.db.insert("adminConfigs", {
      chatId: args.chatId,
      name: args.name,
      addedAt: Date.now(),
      lastActive: Date.now(),
      isActive: true,
    });

    return { success: true, action: "added", chatId: args.chatId, adminId };
  },
});

/**
 * Remove an admin chat ID (soft delete - marks as inactive)
 */
export const removeAdminChatId = mutation({
  args: {
    chatId: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await ctx.db
      .query("adminConfigs")
      .withIndex("by_chatId", (q) => q.eq("chatId", args.chatId))
      .unique();

    if (!admin) {
      throw new Error(`Admin with chat ID ${args.chatId} not found`);
    }

    await ctx.db.patch(admin._id, {
      isActive: false,
    });

    return { success: true, action: "removed", chatId: args.chatId };
  },
});

/**
 * Update admin last active timestamp
 */
export const updateAdminLastActive = mutation({
  args: {
    chatId: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await ctx.db
      .query("adminConfigs")
      .withIndex("by_chatId", (q) => q.eq("chatId", args.chatId))
      .unique();

    if (admin) {
      await ctx.db.patch(admin._id, {
        lastActive: Date.now(),
      });
    }

    return { success: true };
  },
});

/**
 * Check if a chat ID is an authorized admin
 */
export const isAuthorizedAdmin = query({
  args: {
    chatId: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await ctx.db
      .query("adminConfigs")
      .withIndex("by_chatId", (q) => q.eq("chatId", args.chatId))
      .unique();

    return admin && admin.isActive;
  },
});
