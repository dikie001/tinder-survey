import { api } from '@/convex/_generated/api';
import { ConvexHttpClient } from 'convex/browser';
import { NextRequest, NextResponse } from 'next/server';

const getConvexClient = () => {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error('NEXT_PUBLIC_CONVEX_URL is not set');
  }
  return new ConvexHttpClient(url);
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Missing sessionId' },
        { status: 400 }
      );
    }

    const convex = getConvexClient();
    const result = await convex.mutation(api.sessions.unblockSession, {
      sessionId,
    });

    console.log(`✅ User unblocked via API: ${sessionId}`);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('Error unblocking user:', error);
    return NextResponse.json(
      {
        error: 'Failed to unblock user',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
