import { NextRequest, NextResponse } from 'next/server';
import { getMe, sendMessage } from '@/lib/telegram';

/**
 * Test endpoint to verify Telegram bot is working
 * Visit: /api/telegram/test
 */
export async function GET(request: NextRequest) {
  try {
    // Check if token is set
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return NextResponse.json({
        success: false,
        error: 'Bot not configured',
        message: 'TELEGRAM_BOT_TOKEN is not set in environment variables',
      }, { status: 500 });
    }

    // Check if chat ID is set
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!chatId) {
      return NextResponse.json({
        success: false,
        error: 'Chat ID not configured',
        message: 'TELEGRAM_CHAT_ID is not set in environment variables',
        instructions: [
          '1. Send /start to your bot on Telegram',
          '2. Visit: https://api.telegram.org/bot' + process.env.TELEGRAM_BOT_TOKEN + '/getUpdates',
          '3. Find your chat ID in the response',
          '4. Add it to .env.local as TELEGRAM_CHAT_ID',
        ],
      }, { status: 500 });
    }

    // Get bot info
    const botInfo = await getMe();

    // Send a test message
    const testMessage = `
🧪 <b>TEST MESSAGE</b>

✅ Bot is working correctly!
🤖 Bot: @${botInfo.username}
🆔 Chat ID: <code>${chatId}</code>
⏰ Time: ${new Date().toLocaleString()}

<i>This is an automated test message.</i>
    `.trim();

    const messageSent = await sendMessage(chatId, testMessage, {
      parse_mode: 'HTML',
    });

    if (messageSent) {
      return NextResponse.json({
        success: true,
        message: 'Test message sent successfully!',
        bot: {
          id: botInfo.id,
          username: botInfo.username,
          first_name: botInfo.first_name,
        },
        chatId: chatId,
        timestamp: new Date().toISOString(),
      });
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to send message',
        message: 'Check your TELEGRAM_CHAT_ID',
      }, { status: 500 });
    }
  } catch (error) {
    console.error('❌ Test endpoint error:', error);
    return NextResponse.json({
      success: false,
      error: 'Test failed',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 });
  }
}

/**
 * POST endpoint to send custom test messages
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message) {
      return NextResponse.json({
        success: false,
        error: 'Message is required',
      }, { status: 400 });
    }

    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!chatId) {
      return NextResponse.json({
        success: false,
        error: 'TELEGRAM_CHAT_ID not configured',
      }, { status: 500 });
    }

    const sent = await sendMessage(chatId, message, {
      parse_mode: 'HTML',
    });

    if (sent) {
      return NextResponse.json({
        success: true,
        message: 'Custom message sent',
      });
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to send message',
      }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
