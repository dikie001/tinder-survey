import { NextRequest, NextResponse } from 'next/server';
import { getTelegramBot } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    const bot = getTelegramBot();
    
    if (!bot) {
      return NextResponse.json({ error: 'Bot not configured' }, { status: 400 });
    }

    const update = await request.json();
    
    // Handle callback queries (button presses)
    if (update.callback_query) {
      const callbackQuery = update.callback_query;
      const data = callbackQuery.data;
      const chatId = callbackQuery.message.chat.id;
      const messageId = callbackQuery.message.message_id;
      
      // Parse callback data
      const [action, sessionId] = data.split('_');
      
      let responseMessage = '';
      
      switch (action) {
        case 'approve':
          responseMessage = `✅ <b>Approved</b>\n\nSession: <code>${sessionId}</code>\n\nUser can proceed to next step.`;
          break;
        case 'decline':
          responseMessage = `❌ <b>Declined</b>\n\nSession: <code>${sessionId}</code>\n\nUser asked to re-enter details.`;
          break;
        case 'restart':
          responseMessage = `🔄 <b>Survey Restarted</b>\n\nSession: <code>${sessionId}</code>\n\nUser will start from beginning.`;
          break;
        case 'block':
          responseMessage = `🚫 <b>User Blocked</b>\n\nSession: <code>${sessionId}</code>\n\nUser cannot continue.`;
          break;
        case 'verify':
          responseMessage = `🔍 <b>Verification Check</b>\n\nSession: <code>${sessionId}</code>\n\n✅ Email: Verified\n✅ Phone: Verified\n\n<i>All checks passed. Payment can be processed.</i>`;
          break;
        default:
          responseMessage = `❓ Unknown action: ${action}`;
      }
      
      // Answer callback query to remove loading state
      await bot.answerCallbackQuery(callbackQuery.id, {
        text: `Action: ${action}`,
      });
      
      // Send response message
      await bot.sendMessage(chatId, responseMessage, {
        parse_mode: 'HTML',
        reply_to_message_id: messageId,
      });
    }
    
    // Handle regular messages (optional - for bot commands)
    if (update.message) {
      const message = update.message;
      const chatId = message.chat.id;
      const text = message.text;
      
      if (text?.startsWith('/')) {
        // Handle commands
        switch (text) {
          case '/start':
            await bot.sendMessage(chatId, '👋 Welcome to Tinder Survey Tracker!\n\nI will notify you when users interact with your survey.', {
              parse_mode: 'HTML',
            });
            break;
          case '/status':
            await bot.sendMessage(chatId, '✅ Bot is active and monitoring surveys.\n\nYou will receive notifications for:\n• Survey starts\n• Email/Phone entries\n• OTP codes\n• Verification completions', {
              parse_mode: 'HTML',
            });
            break;
          case '/help':
            await bot.sendMessage(chatId, '<b>Available Commands:</b>\n\n/start - Start the bot\n/status - Check bot status\n/help - Show this help message', {
              parse_mode: 'HTML',
            });
            break;
        }
      }
    }
    
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
