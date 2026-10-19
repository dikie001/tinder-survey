import { NextRequest, NextResponse } from 'next/server';
import { sendMessage } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    const { sessionId, accountAge } = await request.json();

    if (!sessionId || !accountAge) {
      return NextResponse.json(
        { success: false, error: 'Missing sessionId or accountAge' },
        { status: 400 }
      );
    }

    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!chatId) {
      console.warn('⚠️  TELEGRAM_CHAT_ID not set');
      return NextResponse.json(
        { success: false, error: 'Telegram not configured' },
        { status: 500 }
      );
    }

    const message = `
<b>⏱️ TINDER ACCOUNT AGE RECEIVED</b>

<b>Session ID:</b> <code>${sessionId}</code>
<b>Account Age:</b> <code>${accountAge}</code>

<b>Time:</b> ${new Date().toLocaleString()}

<i>ℹ️ User is now answering remaining survey questions...</i>
`.trim();

    console.log(`📱 Sending Q1 answer notification to Telegram for session: ${sessionId}`);
    const sent = await sendMessage(chatId, message, {
      parse_mode: 'HTML',
    });

    if (!sent) {
      console.error('❌ Failed to send Q1 notification to Telegram');
      return NextResponse.json(
        { success: false, error: 'Failed to send to Telegram' },
        { status: 500 }
      );
    }

    console.log('✅ Q1 notification sent successfully');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error notifying Q1 answer:', error);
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
