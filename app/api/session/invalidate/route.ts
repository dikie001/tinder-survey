import { NextRequest, NextResponse } from 'next/server';

/**
 * Session Invalidation Store
 * In production, use Redis or a database
 */
const invalidatedSessions = new Set<string>();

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

    // Add session to invalidated list
    invalidatedSessions.add(sessionId);
    console.log(`🚫 Session invalidated: ${sessionId}`);

    return NextResponse.json({ 
      success: true, 
      message: 'Session invalidated successfully',
      sessionId 
    });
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

    const isInvalidated = invalidatedSessions.has(sessionId);

    return NextResponse.json({
      success: true,
      sessionId,
      invalidated: isInvalidated,
    });
  } catch (error) {
    console.error('❌ Session check error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
