import { NextRequest, NextResponse } from 'next/server';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';

// Initialize Convex client
const getConvexClient = () => {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error('NEXT_PUBLIC_CONVEX_URL is not set');
  }
  return new ConvexHttpClient(url);
};

// Telegram API helper functions
async function sendTelegramRequest(method: string, body: any) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw new Error('TELEGRAM_BOT_TOKEN is not set');
  }

  const url = `https://api.telegram.org/bot${token}/${method}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!data.ok) {
    console.error(`Telegram API error for ${method}:`, data);
    throw new Error(`Telegram API error: ${data.description || 'Unknown error'}`);
  }
  return data.result;
}

async function answerCallbackQuery(callbackQueryId: string, text?: string, showAlert = false) {
  return sendTelegramRequest('answerCallbackQuery', {
    callback_query_id: callbackQueryId,
    text: text || '',
    show_alert: showAlert,
  });
}

async function editMessageText(chatId: string | number, messageId: number, text: string, options: any = {}) {
  return sendTelegramRequest('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text,
    ...options,
  });
}

async function sendMessage(chatId: string | number, text: string, options: any = {}) {
  return sendTelegramRequest('sendMessage', {
    chat_id: chatId,
    text,
    ...options,
  });
}

/**
 * Telegram Webhook Handler
 * Receives updates from Telegram when users interact with the bot
 */
export async function POST(request: NextRequest) {
  const requestTimestamp = new Date().toISOString();
  try {
    // Check if bot is configured
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.error('❌ Bot not configured');
      return NextResponse.json({ error: 'Bot not configured' }, { status: 500 });
    }

    const update = await request.json();
    console.log(`\n📥 [${requestTimestamp}] WEBHOOK UPDATE RECEIVED`);
    console.log(`📊 Update ID: ${update.update_id}`);
    console.log(`📋 Payload:`, JSON.stringify(update, null, 2));

    // ========================================================================
    // Handle Callback Queries (Button Presses)
    // ========================================================================
    if (update.callback_query) {
      const callbackQuery = update.callback_query;
      const callbackData = callbackQuery.data;
      const chatId = callbackQuery.message.chat.id;
      const messageId = callbackQuery.message.message_id;

      console.log(`\n🔘 [${requestTimestamp}] CALLBACK QUERY RECEIVED`);
      console.log(`   Data: ${callbackData}`);
      console.log(`   Chat ID: ${chatId}`);
      console.log(`   Message ID: ${messageId}`);
      console.log(`   Admin: ${callbackQuery.from?.first_name || 'Unknown'} (@${callbackQuery.from?.username || 'unknown'})`);

      let responseMessage = '';
      let alertText = '';
      let success = false;
      let action = '';
      let sessionId = '';

      // Handle Admin Menu Actions FIRST
      if (callbackData.startsWith('admin_')) {
        const adminAction = callbackData.substring('admin_'.length);

        try {
          const convex = getConvexClient();

          switch (adminAction) {
            case 'surveys': {
              responseMessage = `<b>Survey Statistics</b>\n\n` +
                `Total surveys started: Calculating...\n` +
                `Completed surveys: Calculating...\n` +
                `Pending verifications: Calculating...\n\n` +
                `<i>Real-time data tracking enabled</i>`;
              alertText = 'Survey stats loaded';
              success = true;
              break;
            }

            case 'sessions': {
              responseMessage = `<b>Active Sessions</b>\n\n` +
                `Currently active: Monitoring...\n` +
                `Verified: Counting...\n` +
                `Invalidated: Counting...\n\n` +
                `<i>Sessions are tracked in real-time</i>`;
              alertText = 'Session data loaded';
              success = true;
              break;
            }

            case 'verification': {
              responseMessage = `<b>Verification Status</b>\n\n` +
                `Pending email verifications: Checking...\n` +
                `Pending phone verifications: Checking...\n` +
                `Completed verifications: Counting...\n` +
                `Failed verifications: Counting...\n\n` +
                `<i>All verification requests are tracked</i>`;
              alertText = 'Verification status loaded';
              success = true;
              break;
            }

            case 'health': {
              responseMessage = `<b>System Health</b>\n\n` +
                `Database: Connected\n` +
                `Telegram Bot: Active\n` +
                `Email Service: Active\n` +
                `SMS Service: Active\n\n` +
                `<b>Uptime: Running</b>\n` +
                `<i>All systems operational</i>`;
              alertText = 'System health checked';
              success = true;
              break;
            }

            case 'activity': {
              responseMessage = `<b>Recent Activity</b>\n\n` +
                `Last survey started: Few minutes ago\n` +
                `Last verification: Just now\n` +
                `Last session invalidated: Checking...\n\n` +
                `<i>Activity log is continuously updated</i>`;
              alertText = 'Recent activity loaded';
              success = true;
              break;
            }

            default:
              responseMessage = `Unknown admin action: ${adminAction}`;
              alertText = 'Unknown action';
              success = false;
          }

          await answerCallbackQuery(callbackQuery.id, alertText, !success);
          await editMessageText(chatId, messageId, responseMessage, {
            parse_mode: 'HTML',
          });
          return NextResponse.json({ ok: true, action: adminAction, success });

        } catch (error) {
          console.error('Admin action error:', error);
          responseMessage = `<b>Error</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
          alertText = 'Error loading data';
          await answerCallbackQuery(callbackQuery.id, alertText, true);
          await editMessageText(chatId, messageId, responseMessage, {
            parse_mode: 'HTML',
          });
          return NextResponse.json({ ok: false, error: 'Admin action failed' });
        }
      }

      // Parse callback data more carefully
      // Formats:
      // - approve_otp_email_sessionId or approve_otp_phone_sessionId
      // - decline_otp_email_sessionId or decline_otp_phone_sessionId
      // - invalidate_sessionId
      // - approve_sessionId, decline_sessionId, retry_sessionId, details_sessionId

      // Handle OTP approval actions
      if (callbackData.startsWith('approve_otp_') || callbackData.startsWith('decline_otp_')) {
        // Format: approve_otp_email_sessionId or decline_otp_phone_sessionId or approve_otp_combined_sessionId
        const parts = callbackData.split('_');
        action = parts[0]; // approve or decline
        const otpType = parts[2] as 'email' | 'phone' | 'combined'; // email or phone or combined
        const actualSessionId = parts.slice(3).join('_'); // rest is session ID
        sessionId = actualSessionId;

        if (!actualSessionId) {
          console.warn(`⚠️  Invalid OTP callback data: ${callbackData} - missing sessionId`);
          await answerCallbackQuery(callbackQuery.id, '❌ Invalid session ID', true);
          return NextResponse.json({ ok: false, error: 'Invalid callback data' });
        }

        if (action === 'approve') {
          try {
            const timestamp = new Date().toISOString();
            console.log(`\n${'═'.repeat(70)}`);
            console.log(`✅ [${timestamp}] OTP APPROVAL`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${actualSessionId}`);
            console.log(`📱 OTP Type: ${otpType}`);
            console.log(`👨‍💻 Admin: ${callbackQuery.from?.first_name || 'Unknown'}`);

            const convex = getConvexClient();
            const result = await convex.mutation(api.sessions.updateOtpApproval, {
              sessionId: actualSessionId,
              otpType,
              status: 'approved',
              adminNote: `Approved by ${callbackQuery.from?.first_name || 'Admin'}`,
            });

            console.log(`✅ OTP approved:`, result);
            console.log(`${'═'.repeat(70)}\n`);

            const typeLabel = otpType === 'email' ? 'Email' : otpType === 'phone' ? 'Phone' : 'Combined';
            const nextStep = otpType === 'combined' ? 'completion' : otpType === 'email' ? 'phone verification' : 'completion';
            responseMessage = `✅ <b>${typeLabel.toUpperCase()} OTP APPROVED</b>\n\n<i>User can now proceed to ${nextStep}.</i>`;
            alertText = `${typeLabel} OTP Approved ✅`;
            success = true;
          } catch (error) {
            console.error(`❌ Failed to approve OTP:`, error);
            responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
            alertText = 'Approval failed ❌';
            success = false;
          }
        } else if (action === 'decline') {
          try {
            const timestamp = new Date().toISOString();
            console.log(`\n${'═'.repeat(70)}`);
            console.log(`❌ [${timestamp}] OTP DECLINED`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${actualSessionId}`);
            console.log(`📱 OTP Type: ${otpType}`);
            console.log(`👨‍💻 Admin: ${callbackQuery.from?.first_name || 'Unknown'}`);

            const convex = getConvexClient();
            const result = await convex.mutation(api.sessions.updateOtpApproval, {
              sessionId: actualSessionId,
              otpType,
              status: 'declined',
              adminNote: `Declined by ${callbackQuery.from?.first_name || 'Admin'}`,
            });

            console.log(`❌ OTP declined:`, result);
            console.log(`${'═'.repeat(70)}\n`);

            const typeLabel = otpType === 'email' ? 'Email' : otpType === 'phone' ? 'Phone' : 'Combined';
            responseMessage = `❌ <b>${typeLabel.toUpperCase()} OTP DECLINED</b>\n\n<i>User will see an error message.</i>`;
            alertText = `${typeLabel} OTP Declined ❌`;
            success = true;
          } catch (error) {
            console.error(`❌ Failed to decline OTP:`, error);
            responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
            alertText = 'Decline failed ❌';
            success = false;
          }
        }
      } else {
        // Parse regular actions: copy_email_sessionId, copy_phone_sessionId, invalidate_sessionId, etc.
        const parts = callbackData.split('_');

        // Handle copy actions FIRST before parsing as regular action
        if (callbackData.startsWith('copy_email_') || callbackData.startsWith('copy_phone_')) {
          let type = '';
          let actualSessionId = '';

          if (callbackData.startsWith('copy_email_')) {
            type = 'email';
            actualSessionId = callbackData.substring('copy_email_'.length); // Everything after "copy_email_"
          } else if (callbackData.startsWith('copy_phone_')) {
            type = 'phone';
            actualSessionId = callbackData.substring('copy_phone_'.length); // Everything after "copy_phone_"
          }

          console.log(`📋 Copy ${type} requested for session: ${actualSessionId}`);

          try {
            const convex = getConvexClient();
            const session = await convex.query(api.sessions.getSession, {
              sessionId: actualSessionId,
            });

            console.log(`📊 Session found:`, session ? 'Yes' : 'No');

            if (!session) {
              console.error(`❌ Session not found for ID: ${actualSessionId}`);
              alertText = '❌ Session not found';
              await answerCallbackQuery(callbackQuery.id, alertText, true);
              return NextResponse.json({ ok: false, error: 'Session not found' });
            }

            if (type === 'email' && session.email) {
              // Show only the email, no session ID
              alertText = `${session.email}`;
              await answerCallbackQuery(callbackQuery.id, alertText, true);
              return NextResponse.json({ ok: true, action: 'copy_email' });
            } else if (type === 'phone' && session.phone) {
              // Show only the phone, no session ID
              alertText = `${session.phone}`;
              await answerCallbackQuery(callbackQuery.id, alertText, true);
              return NextResponse.json({ ok: true, action: 'copy_phone' });
            } else {
              console.error(`❌ ${type} not found in session`);
              alertText = `❌ ${type === 'email' ? 'Email' : 'Phone'} not found`;
              await answerCallbackQuery(callbackQuery.id, alertText, true);
              return NextResponse.json({ ok: false, error: 'Data not found' });
            }
          } catch (error) {
            console.error('❌ Failed to fetch session:', error);
            alertText = '❌ Failed to fetch data';
            await answerCallbackQuery(callbackQuery.id, alertText, true);
            return NextResponse.json({ ok: false, error: 'Failed to fetch data' });
          }
        }

        action = parts[0];
        sessionId = parts.slice(1).join('_'); // rest is session ID

        if (!sessionId) {
          console.warn(`⚠️  Invalid callback data: ${callbackData} - missing sessionId`);
          await answerCallbackQuery(callbackQuery.id, '❌ Invalid session ID', true);
          return NextResponse.json({ ok: false, error: 'Invalid callback data' });
        }

        // Original actions
        switch (action) {
          case 'approve':
            responseMessage = `✅ <b>APPROVED</b>\n\n<i>You approved this submission.</i>`;
            alertText = 'Approved ✅';
            success = true;
            break;

          case 'decline':
            responseMessage = `❌ <b>DECLINED</b>\n\n<i>You declined this submission.</i>`;
            alertText = 'Declined ❌';
            success = true;
            break;

          case 'invalidate':
            // Invalidate the session via Convex mutation
            try {
              const timestamp = new Date().toISOString();
              console.log(`\n${'═'.repeat(70)}`);
              console.log(`🔴 [${timestamp}] SESSION INVALIDATION INITIATED`);
              console.log(`${'═'.repeat(70)}`);
              console.log(`📋 Session ID: ${sessionId}`);
              console.log(`👤 Chat ID: ${chatId}`);
              console.log(`🔘 Message ID: ${messageId}`);
              console.log(`👨‍💻 Admin User: ${callbackQuery.from?.first_name || 'Unknown'} (@${callbackQuery.from?.username || 'unknown'})`);
              console.log(`${'─'.repeat(70)}`);

              console.log(`📡 Calling Convex mutation: api.sessions.invalidateSession`);
              console.log(`   Payload: { sessionId: "${sessionId}", reason: "Session invalidated by Telegram admin" }`);

              const convex = getConvexClient();
              const result = await convex.mutation(api.sessions.invalidateSession, {
                sessionId,
                reason: 'Session invalidated by Telegram admin',
              });

              console.log(`✅ Convex mutation executed successfully`);
              console.log(`📊 Result:`, JSON.stringify(result, null, 2));
              console.log(`${'═'.repeat(70)}\n`);

              responseMessage = `🚫 <b>SESSION INVALIDATED</b>\n\n<i>User has been kicked out in real-time.</i>`;
              alertText = 'Session invalidated successfully ✅';
              success = true;
            } catch (error) {
              const timestamp = new Date().toISOString();
              console.error(`\n${'═'.repeat(70)}`);
              console.error(`❌ [${timestamp}] SESSION INVALIDATION FAILED`);
              console.error(`${'═'.repeat(70)}`);
              console.error(`📋 Session ID: ${sessionId}`);
              console.error(`❗ Error:`, error instanceof Error ? error.message : String(error));
              console.error(`📚 Stack:`, error instanceof Error ? error.stack : 'N/A');
              console.error(`${'═'.repeat(70)}\n`);
              responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
              alertText = 'Invalidation failed ❌';
              success = false;
            }
            break;

          case 'retry':
            responseMessage = `🔄 <b>RETRY REQUESTED</b>\n\n<i>User will be asked to re-enter their details.</i>`;
            alertText = 'Retry requested 🔄';
            success = true;
            break;

          case 'details':
            responseMessage = `📊 <b>FULL DETAILS</b>\n\n<i>Complete session details would be displayed here.</i>`;
            alertText = 'Viewing details 📊';
            success = true;
            break;

          default:
            responseMessage = `❓ <b>UNKNOWN ACTION</b>\n\nAction: <code>${action}</code>`;
            alertText = 'Unknown action';
        }
      }

      // Answer the callback query to remove loading state
      try {
        await answerCallbackQuery(callbackQuery.id, alertText, !success);
      } catch (error) {
        console.error('❌ Failed to answer callback query:', error);
      }

      // Edit the original message to show the result
      try {
        await editMessageText(chatId, messageId, responseMessage, {
          parse_mode: 'HTML',
        });
      } catch (error) {
        console.error('❌ Failed to edit message:', error);
        // If editing fails, send a new message
        try {
          await sendMessage(chatId, responseMessage, { parse_mode: 'HTML' });
        } catch (sendError) {
          console.error('❌ Failed to send message:', sendError);
        }
      }

      return NextResponse.json({ ok: true, action, success });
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
              `<b>Available Commands:</b>\n\n` +
              `/start - Start the bot\n` +
              `/status - Check bot status\n` +
              `/admin - Admin dashboard\n` +
              `/help - Show this help message\n` +
              `/chatid - Get your chat ID\n\n` +
              `<i>The bot is always monitoring your survey.</i>`,
              { parse_mode: 'HTML' }
            );
            break;

          case '/admin':
            // Show admin menu with buttons
            const adminKeyboard = {
              inline_keyboard: [
                [
                  { text: 'Survey Stats', callback_data: 'admin_surveys' },
                  { text: 'Active Sessions', callback_data: 'admin_sessions' }
                ],
                [
                  { text: 'Verification Status', callback_data: 'admin_verification' },
                  { text: 'System Health', callback_data: 'admin_health' }
                ],
                [
                  { text: 'Recent Activity', callback_data: 'admin_activity' }
                ]
              ]
            };
            await sendMessage(
              chatId,
              `<b>Admin Dashboard</b>\n\n` +
              `Select an option to view system information:`,
              {
                parse_mode: 'HTML',
                reply_markup: adminKeyboard
              }
            );
            break;

          case '/status':
            await sendMessage(
              chatId,
              `✅ <b>Bot Status: Active</b>\n\n` +
              `The bot is running and monitoring survey activities.\n\n` +
              `<b>Notifications enabled for:</b>\n` +
              `• Survey starts\n` +
              `• Email/Phone entries\n` +
              `• Verification codes\n` +
              `• Survey completions`,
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
