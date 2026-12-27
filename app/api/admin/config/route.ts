import { ConvexHttpClient } from 'convex/browser';
import { NextRequest, NextResponse } from 'next/server';
import { api } from '@/convex/_generated/api';

const getConvexClient = () => {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error('NEXT_PUBLIC_CONVEX_URL is not set');
  }
  return new ConvexHttpClient(url);
};

/**
 * GET - Retrieve all authorized admin chat IDs
 */
export async function GET(request: NextRequest) {
  try {
    const convex = getConvexClient();

    // Get all active admin chat IDs
    const activeChatIds = await convex.query(api.admin.getActiveAdminChatIds);

    return NextResponse.json({
      success: true,
      chatIds: activeChatIds,
      count: activeChatIds.length,
    });
  } catch (error) {
    console.error('Error retrieving admin config:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve admin config',
      },
      { status: 500 }
    );
  }
}

/**
 * POST - Add or update an admin chat ID
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { chatId, name } = body;

    if (!chatId) {
      return NextResponse.json(
        { success: false, error: 'chatId is required' },
        { status: 400 }
      );
    }

    const convex = getConvexClient();

    // Add admin
    const result = await convex.mutation(api.admin.addAdminChatId, {
      chatId: String(chatId),
      name: name ? String(name) : undefined,
    });

    return NextResponse.json({
      success: true,
      action: result.action,
      chatId: result.chatId,
      message: `Admin ${result.action === 'added' ? 'added' : 'updated'} successfully`,
    });
  } catch (error) {
    console.error('Error adding admin:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add admin',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Remove an admin chat ID
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get('chatId');

    if (!chatId) {
      return NextResponse.json(
        { success: false, error: 'chatId query parameter is required' },
        { status: 400 }
      );
    }

    const convex = getConvexClient();

    // Remove admin
    const result = await convex.mutation(api.admin.removeAdminChatId, {
      chatId,
    });

    return NextResponse.json({
      success: true,
      chatId: result.chatId,
      message: 'Admin removed successfully',
    });
  } catch (error) {
    console.error('Error removing admin:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to remove admin',
      },
      { status: 500 }
    );
  }
}
