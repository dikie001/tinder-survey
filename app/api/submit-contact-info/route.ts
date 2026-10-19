import { NextRequest, NextResponse } from 'next/server';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';
import { notifyContactInfoSubmitted } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, email, phone } = await request.json();

    if (!sessionId || !email || !phone) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Save user info to Convex database
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      console.error('❌ NEXT_PUBLIC_CONVEX_URL not set');
      return NextResponse.json(
        { success: false, error: 'Database not configured', debug: 'No CONVEX_URL' },
        { status: 500 }
      );
    }

    const convex = new ConvexHttpClient(convexUrl);
    console.log(`💾 Saving user info for session: ${sessionId}`);
    console.log(`   Email: ${email}`);
    console.log(`   Phone: ${phone}`);

    const saveResult = await convex.mutation(api.sessions.saveUserInfo, {
      sessionId,
      email,
      phone,
      emailVerified: false,
      phoneVerified: false,
    });

    console.log(`✅ User info saved successfully:`, saveResult);

    // Send notification to Telegram bot
    console.log(`📱 Sending Telegram notification for session: ${sessionId}`);
    const sent = await notifyContactInfoSubmitted({
      sessionId,
      email,
      phone,
    });

    if (!sent) {
      console.error(`❌ Failed to send Telegram notification`);
      return NextResponse.json(
        { success: false, error: 'Failed to send to Telegram', debug: 'notifyContactInfoSubmitted returned false' },
        { status: 500 }
      );
    }

    console.log(`✅ Telegram notification sent successfully`);

    return NextResponse.json({
      success: true,
      debug: {
        sessionId,
        emailSaved: !!email,
        phoneSaved: !!phone,
        telegramSent: true,
      }
    });
  } catch (error) {
    console.error('Error submitting contact info:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        debug: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
