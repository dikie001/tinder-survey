import { api } from '@/convex/_generated/api';
import { ConvexHttpClient } from 'convex/browser';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) {
      throw new Error('NEXT_PUBLIC_CONVEX_URL is not set');
    }

    const convex = new ConvexHttpClient(url);

    console.log(`\n${'═'.repeat(70)}`);
    console.log(`🧹 [${new Date().toISOString()}] API: Clear All Data - INITIATED`);
    console.log(`${'═'.repeat(70)}`);

    const result = await convex.mutation(api.sessions.clearAllData);

    console.log(`✅ Clear all data successful`);
    console.log(`📊 Results:`, JSON.stringify(result.results, null, 2));
    console.log(`📈 Total deleted: ${result.totalDeleted}`);
    console.log(`${'═'.repeat(70)}\n`);

    return NextResponse.json({
      message: 'All data cleared successfully',
      ...result,
    });
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    return NextResponse.json(
      {
        error: 'Failed to clear data',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
