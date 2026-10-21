import { NextRequest, NextResponse } from 'next/server';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';
import { notifyContactInfoSubmitted, notifyContactInfoForApproval } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, email, phone, accountAge } = await request.json();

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
    console.log(`   Account Age: ${accountAge || 'N/A'}`);

    const saveResult = await convex.mutation(api.sessions.saveUserInfo, {
      sessionId,
      email,
      phone,
      accountAge,
      emailVerified: false,
      phoneVerified: false,
    });

    console.log(`✅ User info saved successfully:`, saveResult);

    // Store contact info for admin approval
    console.log(`📋 Storing contact info for admin approval...`);
    const approvalResult = await convex.mutation(api.sessions.submitContactInfoForApproval, {
      sessionId,
      email,
      phone,
      accountAge,
    });

    console.log(`✅ Contact info stored for approval:`, approvalResult);

    // Send notification to Telegram bot with approval buttons
    console.log(`📱 Sending Telegram notification for admin approval...`);
    const sent = await notifyContactInfoForApproval({
      sessionId,
      email,
      phone,
      accountAge,
    });

    if (!sent) {
      console.error(`❌ Failed to send Telegram notification`);
      return NextResponse.json(
        { success: false, error: 'Failed to send to Telegram', debug: 'notifyContactInfoForApproval returned false' },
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
