import { ConvexHttpClient } from 'convex/browser';
import { NextRequest, NextResponse } from 'next/server';
import { api } from '@/convex/_generated/api';

/**
 * Initialize admin chat IDs from environment variables
 * This endpoint is called once to seed the database
 */
export async function POST(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) {
      return NextResponse.json(
        { success: false, error: 'NEXT_PUBLIC_CONVEX_URL is not set' },
        { status: 500 }
      );
    }

    const convex = new ConvexHttpClient(url);

    // Check if any admins exist
    const existingAdmins = await convex.query(api.admin.getAllAdmins);

    if (existingAdmins && existingAdmins.length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Admins already initialized',
        count: existingAdmins.length,
      });
    }

    // Initialize from environment variables
    const envChatId = process.env.TELEGRAM_CHAT_ID;

    if (!envChatId) {
      return NextResponse.json({
        success: false,
        error: 'TELEGRAM_CHAT_ID is not set in environment',
      });
    }

    // Add the env chat ID to the database
    const result = await convex.mutation(api.admin.addAdminChatId, {
      chatId: envChatId,
      name: 'Default Admin (from ENV)',
    });

    return NextResponse.json({
      success: true,
      message: 'Admin initialized from environment variables',
      result,
    });
  } catch (error) {
    console.error('Error initializing admin:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to initialize admin',
      },
      { status: 500 }
    );
  }
}

/**
 * GET - Check initialization status
 */
export async function GET(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) {
      return NextResponse.json(
        { success: false, error: 'NEXT_PUBLIC_CONVEX_URL is not set' },
        { status: 500 }
      );
    }

    const convex = new ConvexHttpClient(url);
    const admins = await convex.query(api.admin.getAllAdmins);

    return NextResponse.json({
      success: true,
      initialized: admins && admins.length > 0,
      adminCount: admins?.length || 0,
      admins: admins || [],
    });
  } catch (error) {
    console.error('Error checking admin status:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to check status',
      },
      { status: 500 }
    );
  }
}
