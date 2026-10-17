import { NextRequest, NextResponse } from 'next/server';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';
import { answerCallbackQuery, sendMessage } from '@/lib/telegram';

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * Telegram Webhook Handler
 * Receives updates from Telegram when users interact with the bot
 */
export async function POST(request: NextRequest) {
  try {
    // Check if bot is configured
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.error('❌ Bot not configured');
      return NextResponse.json({ error: 'Bot not configured' }, { status: 500 });
    }

    const update = await request.json();
    console.log('📥 Received webhook update:', JSON.stringify(update, null, 2));

    // ========================================================================
    // Handle Callback Queries (Button Presses)
    // ========================================================================
    if (update.callback_query) {
      const callbackQuery = update.callback_query;
      const callbackData = callbackQuery.data;
      const chatId = callbackQuery.message.chat.id.toString();
      const messageId = callbackQuery.message.message_id;

      console.log(`🔘 Button pressed: ${callbackData}`);

      // Parse callback data: format is "action_sessionId"
      const [action, sessionId] = callbackData.split('_');

      let responseMessage = '';
      let alertText = '';

      switch (action) {
        case 'approve':
          responseMessage = `✅ <b>APPROVED</b>\n\n📋 Session: <code>${sessionId}</code>\n\n<i>You approved this submission.</i>`;
          alertText = 'Approved ✅';
          break;

        case 'decline':
          responseMessage = `❌ <b>DECLINED</b>\n\n📋 Session: <code>${sessionId}</code>\n\n<i>You declined this submission.</i>`;
          alertText = 'Declined ❌';
          break;

        case 'invalidate':
          // Invalidate the session via Convex mutation
          try {
            console.log(`🔴 Convex: Invalidating session ${sessionId} from Telegram`);

            const result = await convex.mutation(api.sessions.invalidateSession, {
              sessionId,
              reason: 'Session invalidated by Telegram admin',
            });

            responseMessage = `<b>SESSION INVALIDATED</b>\n\nSession: <code>${sessionId}</code>\n\n<i>User has been kicked out and will see an invalidation message in real-time.</i>`;
            alertText = 'Session invalidated successfully ✅';
            console.log(`✅ Admin invalidated session via Telegram: ${sessionId}`, result);
          } catch (error) {
            console.error('❌ Exception during session invalidation:', error);
            responseMessage = `<b>ERROR</b>\n\nSession: <code>${sessionId}</code>\n\n<i>Exception: ${error instanceof Error ? error.message : 'Unknown'}</i>`;
            alertText = 'Invalidation failed ❌';
          }
          break;

        case 'retry':
          responseMessage = `🔄 <b>RETRY REQUESTED</b>\n\n📋 Session: <code>${sessionId}</code>\n\n<i>User will be asked to re-enter their details.</i>`;
          alertText = 'Retry requested 🔄';
          break;

        case 'details':
          responseMessage = `📊 <b>FULL DETAILS</b>\n\n📋 Session: <code>${sessionId}</code>\n\n<i>Complete session details would be displayed here.</i>`;
          alertText = 'Viewing details 📊';
          break;

        default:
          responseMessage = `❓ <b>UNKNOWN ACTION</b>\n\n📋 Session: <code>${sessionId}</code>\nAction: <code>${action}</code>`;
          alertText = 'Unknown action';
      }

      // Answer the callback to remove loading state on button
      await answerCallbackQuery(callbackQuery.id, alertText);

      // Send response message
      await sendMessage(chatId, responseMessage, {
        parse_mode: 'HTML',
      });

      return NextResponse.json({ ok: true, action });
    }

    // ========================================================================
    // Handle Regular Messages (Commands)
    // ========================================================================
    if (update.message) {
      const message = update.message;
      const chatId = message.chat.id.toString();
      const text = message.text || '';

      console.log(`💬 Message received: ${text}`);

      // Handle commands
      if (text.startsWith('/')) {
        switch (text.split(' ')[0]) {
          case '/start':
            await sendMessage(
              chatId,
              `👋 <b>Welcome to Tinder Survey Bot!</b>\n\n` +
              `I will send you real-time notifications when users interact with your survey.\n\n` +
              `<b>What you'll receive:</b>\n` +
              `• 🎯 Survey starts\n` +
              `• 📧 Email submissions & codes\n` +
              `• 📱 Phone submissions & codes\n` +
              `• ✅ Verification completions\n` +
              `• 🎉 Survey completions\n\n` +
              `<i>Use /help to see all commands</i>`,
              { parse_mode: 'HTML' }
            );
            break;

          case '/help':
            await sendMessage(
              chatId,
              `<b>📚 Available Commands:</b>\n\n` +
              `/start - Start the bot\n` +
              `/status - Check bot status\n` +
              `/help - Show this help message\n` +
              `/chatid - Get your chat ID\n\n` +
              `<i>The bot is always monitoring your survey.</i>`,
              { parse_mode: 'HTML' }
            );
            break;

          case '/status':
            await sendMessage(
              chatId,
              `✅ <b>Bot Status: Active</b>\n\n` +
              `The bot is running and monitoring survey activities.\n\n` +
              `<b>Notifications enabled for:</b>\n` +
              `• Survey starts 🎯\n` +
              `• Email/Phone entries 📧📱\n` +
              `• Verification codes 🔑\n` +
              `• Survey completions 🎉`,
              { parse_mode: 'HTML' }
            );
            break;

          case '/chatid':
            await sendMessage(
              chatId,
              `🆔 <b>Your Chat ID:</b>\n\n` +
              `<code>${chatId}</code>\n\n` +
              `<i>Use this ID in your .env.local file as TELEGRAM_CHAT_ID</i>`,
              { parse_mode: 'HTML' }
            );
            break;

          default:
            await sendMessage(
              chatId,
              `❓ Unknown command: <code>${text}</code>\n\n` +
              `Use /help to see available commands.`,
              { parse_mode: 'HTML' }
            );
        }
      } else {
        // Non-command message
        await sendMessage(
          chatId,
          `👋 Hi! I'm your survey notification bot.\n\n` +
          `Use /help to see what I can do!`,
          { parse_mode: 'HTML' }
        );
      }

      return NextResponse.json({ ok: true });
    }

    // Unknown update type
    console.log('⚠️  Unknown update type:', update);
    return NextResponse.json({ ok: true, message: 'Unknown update type' });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

/**
 * Handle GET requests (for webhook verification)
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Telegram webhook endpoint is active',
    timestamp: new Date().toISOString(),
  });
}
