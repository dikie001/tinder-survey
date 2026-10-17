import { NextRequest, NextResponse } from 'next/server';
import { invalidateSession, isSessionInvalidated } from '@/lib/sessionStore';

/**
 * POST /api/session/invalidate
 * Invalidate a session by ID
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId || typeof sessionId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid or missing sessionId' },
        { status: 400 }
      );
    }

    // Invalidate the session
    const success = invalidateSession(sessionId);

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Session invalidated successfully',
        sessionId
      });
    } else {
      return NextResponse.json(
        { success: false, error: 'Failed to invalidate session' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('❌ Session invalidation error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/session/invalidate?sessionId=xxx
 * Check if a session is invalidated
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'Missing sessionId' },
        { status: 400 }
      );
    }

    const invalidated = isSessionInvalidated(sessionId);

    return NextResponse.json({
      success: true,
      sessionId,
      invalidated,
    });
  } catch (error) {
    console.error('❌ Session check error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
