import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

async function checkSessionStatus(sessionId: string) {
  const checkTimestamp = new Date().toISOString();

  if (!sessionId || !process.env.NEXT_PUBLIC_CONVEX_URL) {
    console.error(`❌ [${checkTimestamp}] Missing sessionId or NEXT_PUBLIC_CONVEX_URL`);
    throw new Error("Missing sessionId or NEXT_PUBLIC_CONVEX_URL");
  }

  console.log(`🔍 [${checkTimestamp}] Checking session status: ${sessionId}`);

  // Call the query directly with proper API reference
  const result = await convex.query(api.sessions.getSessionStatus, {
    sessionId,
  });

  console.log(`✅ [${checkTimestamp}] Session status retrieved:`, {
    exists: result.exists,
    invalidated: result.invalidated,
    invalidatedReason: result.invalidatedReason,
  });

  return result;
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");

    if (!sessionId) {
      console.error("❌ Missing sessionId query parameter");
      return NextResponse.json(
        { error: "Missing sessionId query parameter", invalidated: false },
        { status: 400 }
      );
    }

    const result = await checkSessionStatus(sessionId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const timestamp = new Date().toISOString();
    console.error(`❌ [${timestamp}] GET Error checking session status:`, error instanceof Error ? error.message : String(error));
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        invalidated: false,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();

    const result = await checkSessionStatus(sessionId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const timestamp = new Date().toISOString();
    console.error(`❌ [${timestamp}] POST Error checking session status:`, error instanceof Error ? error.message : String(error));
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        invalidated: false,
      },
      { status: 500 }
    );
  }
}
