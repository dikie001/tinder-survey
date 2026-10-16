import { NextResponse } from 'next/server';
import { getTelegramBot, sendTelegramNotification } from '@/lib/telegram';

export async function GET() {
  try {
    const bot = getTelegramBot();
    
    if (!bot) {
      return NextResponse.json({
        success: false,
        error: 'Telegram bot not configured',
        message: 'Please set TELEGRAM_BOT_TOKEN in your .env.local file',
      }, { status: 400 });
    }

    const chatId = process.env.TELEGRAM_CHAT_ID;
    
    if (!chatId) {
      return NextResponse.json({
        success: false,
        error: 'Chat ID not configured',
        message: 'Please set TELEGRAM_CHAT_ID in your .env.local file',
      }, { status: 400 });
    }

    // Send a test message
    const testMessage = `
🧪 <b>Telegram Bot Test</b>

✅ Your Telegram bot is configured correctly!

⏰ <b>Time:</b> ${new Date().toISOString()}
🔧 <b>Status:</b> Active and ready to receive notifications

<i>You will now receive notifications when users interact with your survey.</i>
    `.trim();

    const success = await sendTelegramNotification(chatId, testMessage);

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Test message sent successfully! Check your Telegram.',
        chatId,
      });
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to send test message',
        message: 'Check your bot token and chat ID',
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Telegram test error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}
