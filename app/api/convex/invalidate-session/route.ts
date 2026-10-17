import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  const requestTimestamp = new Date().toISOString();
  const requestId = Math.random().toString(36).substring(7);

  try {
    console.log(`\n${'═'.repeat(70)}`);
    console.log(`🔴 [${requestTimestamp}] INVALIDATE SESSION API CALLED`);
    console.log(`${'═'.repeat(70)}`);
    console.log(`📍 Request ID: ${requestId}`);
    console.log(`🌐 Method: POST`);
    console.log(`📡 Route: /api/convex/invalidate-session`);

    const { sessionId, reason } = await request.json();

    console.log(`${'─'.repeat(70)}`);
    console.log(`📋 Request Payload:`);
    console.log(`   sessionId: ${sessionId}`);
    console.log(`   reason: ${reason || '(not provided)'}`);

    if (!sessionId || !process.env.NEXT_PUBLIC_CONVEX_URL) {
      console.error(`❌ Validation failed`);
      console.error(`   sessionId present: ${!!sessionId}`);
      console.error(`   CONVEX_URL configured: ${!!process.env.NEXT_PUBLIC_CONVEX_URL}`);
      console.log(`${'═'.repeat(70)}\n`);

      return NextResponse.json(
        {
          error: "Missing sessionId or NEXT_PUBLIC_CONVEX_URL",
          success: false,
          requestId,
          timestamp: requestTimestamp,
        },
        { status: 400 }
      );
    }

    console.log(`✅ Validation passed`);
    console.log(`${'─'.repeat(70)}`);
    console.log(`📤 Calling Convex mutation: api.sessions.invalidateSession`);
    console.log(`   Payload: {`);
    console.log(`     sessionId: "${sessionId}",`);
    console.log(`     reason: "${reason || "Session invalidated by administrator"}"`);
    console.log(`   }`);

    // Call the mutation with proper API reference
    const result = await convex.mutation(api.sessions.invalidateSession, {
      sessionId,
      reason: reason || "Session invalidated by administrator",
    });

    console.log(`✅ Convex mutation executed successfully`);
    console.log(`${'─'.repeat(70)}`);
    console.log(`📊 Response:`);
    console.log(`   success: ${result.success}`);
    console.log(`   sessionId: ${result.sessionId}`);
    console.log(`${'═'.repeat(70)}\n`);

    return NextResponse.json(
      {
        ...result,
        requestId,
        timestamp: requestTimestamp,
      },
      { status: 200 }
    );
  } catch (error) {
    const errorTimestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : 'N/A';

    console.error(`\n${'═'.repeat(70)}`);
    console.error(`❌ [${errorTimestamp}] API ERROR`);
    console.error(`${'═'.repeat(70)}`);
    console.error(`📍 Request ID: ${requestId}`);
    console.error(`⏱️  Duration: ${Date.now() - new Date(requestTimestamp).getTime()}ms`);
    console.error(`${'─'.repeat(70)}`);
    console.error(`❗ Error Type: ${error?.constructor?.name || 'Unknown'}`);
    console.error(`📝 Message: ${errorMessage}`);
    console.error(`📚 Stack Trace:`);
    console.error(errorStack);
    console.error(`${'═'.repeat(70)}\n`);

    return NextResponse.json(
      {
        error: errorMessage,
        success: false,
        requestId,
        timestamp: errorTimestamp,
      },
      { status: 500 }
    );
  }
}
