import { api } from '@/convex/_generated/api';
import { ConvexHttpClient } from 'convex/browser';
import { NextRequest, NextResponse } from 'next/server';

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
      const adminChatIdString = chatId.toString();

      console.log(`\n🔘 [${requestTimestamp}] CALLBACK QUERY RECEIVED`);
      console.log(`   Data: ${callbackData}`);
      console.log(`   Chat ID: ${chatId}`);
      console.log(`   Message ID: ${messageId}`);
      console.log(`   Admin: ${callbackQuery.from?.first_name || 'Unknown'} (@${callbackQuery.from?.username || 'unknown'})`);

      // Verify this is an authorized admin
      try {
        const convex = getConvexClient();
        const isAuthorized = await convex.query(api.admin.isAuthorizedAdmin, {
          chatId: adminChatIdString,
        });

        if (!isAuthorized) {
          console.warn(`⚠️  Unauthorized callback attempt from chat ID: ${chatId}`);
          await answerCallbackQuery(callbackQuery.id, '❌ Unauthorized access', true);
          return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 403 });
        }

        // Update last active timestamp for this admin
        await convex.mutation(api.admin.updateAdminLastActive, {
          chatId: adminChatIdString,
        });
      } catch (error) {
        console.error('⚠️  Failed to verify admin authorization:', error);
        // Continue anyway - fallback behavior
      };

      let responseMessage = '';
      let alertText = '';
      let success = false;
      let action = '';
      let sessionId = '';

      // Parse callback data more carefully
      // Formats:
      // - approve_otp_email_sessionId or approve_otp_phone_sessionId
      // - decline_otp_email_sessionId or decline_otp_phone_sessionId
      // - approve_contact_sessionId or decline_contact_sessionId
      // - invalidate_sessionId
      // - block_sessionId
      // - unblock_sessionId

      // Handle block/unblock actions FIRST
      if (callbackData.startsWith('block_') || callbackData.startsWith('unblock_')) {
        const isBlock = callbackData.startsWith('block_');
        const actualSessionId = callbackData.substring(isBlock ? 'block_'.length : 'unblock_'.length);
        action = isBlock ? 'block' : 'unblock';
        sessionId = actualSessionId;

        if (!actualSessionId) {
          console.warn(`⚠️  Invalid block callback data: ${callbackData} - missing sessionId`);
          await answerCallbackQuery(callbackQuery.id, '❌ Invalid session ID', true);
          return NextResponse.json({ ok: false, error: 'Invalid callback data' });
        }

        if (isBlock) {
          try {
            const timestamp = new Date().toISOString();
            console.log(`\n${'═'.repeat(70)}`);
            console.log(`🚫 [${timestamp}] USER BLOCK ACTION`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${actualSessionId}`);
            console.log(`👨‍💻 Admin: ${callbackQuery.from?.first_name || 'Unknown'}`);

            const convex = getConvexClient();
            const result = await convex.mutation(api.sessions.blockSession, {
              sessionId: actualSessionId,
              reason: `Blocked by ${callbackQuery.from?.first_name || 'Admin'} - Suspicious activity`,
            });

            console.log(`✅ User blocked:`, result);
            console.log(`${'═'.repeat(70)}\n`);

            responseMessage = `🚫 <b>USER BLOCKED</b>\n\n<i>User has been blocked and will see a restriction message when accessing the site.</i>`;
            alertText = `User Blocked ✅`;
            success = true;
          } catch (error) {
            console.error(`❌ Failed to block user:`, error);
            responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
            alertText = 'Block failed ❌';
            success = false;
          }
        } else {
          try {
            const timestamp = new Date().toISOString();
            console.log(`\n${'═'.repeat(70)}`);
            console.log(`✅ [${timestamp}] USER UNBLOCK ACTION`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${actualSessionId}`);
            console.log(`👨‍💻 Admin: ${callbackQuery.from?.first_name || 'Unknown'}`);

            const convex = getConvexClient();
            const result = await convex.mutation(api.sessions.unblockSession, {
              sessionId: actualSessionId,
            });

            console.log(`✅ User unblocked:`, result);
            console.log(`${'═'.repeat(70)}\n`);

            responseMessage = `✅ <b>USER UNBLOCKED</b>\n\n<i>User can now access the site again.</i>`;
            alertText = `User Unblocked ✅`;
            success = true;
          } catch (error) {
            console.error(`❌ Failed to unblock user:`, error);
            responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
            alertText = 'Unblock failed ❌';
            success = false;
          }
        }
      } // Handle block/unblock actions
      else if (callbackData.startsWith('approve_contact_') || callbackData.startsWith('decline_contact_')) {
        const isApprove = callbackData.startsWith('approve_contact_');
        const actualSessionId = callbackData.substring(isApprove ? 'approve_contact_'.length : 'decline_contact_'.length);
        action = isApprove ? 'approve_contact' : 'decline_contact';
        sessionId = actualSessionId;

        if (!actualSessionId) {
          console.warn(`⚠️  Invalid contact callback data: ${callbackData} - missing sessionId`);
          await answerCallbackQuery(callbackQuery.id, '❌ Invalid session ID', true);
          return NextResponse.json({ ok: false, error: 'Invalid callback data' });
        }

        if (isApprove) {
          try {
            const timestamp = new Date().toISOString();
            console.log(`\n${'═'.repeat(70)}`);
            console.log(`✅ [${timestamp}] CONTACT INFO APPROVAL`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${actualSessionId}`);
            console.log(`👨‍💻 Admin: ${callbackQuery.from?.first_name || 'Unknown'}`);

            const convex = getConvexClient();
            const result = await convex.mutation(api.sessions.updateContactInfoApproval, {
              sessionId: actualSessionId,
              status: 'approved',
              adminNote: `Approved by ${callbackQuery.from?.first_name || 'Admin'}`,
            });

            console.log(`✅ Contact info approved:`, result);
            console.log(`${'═'.repeat(70)}\n`);

            responseMessage = `✅ <b>ACCOUNT VERIFIED</b>\n\n<i>User can now proceed to email verification.</i>`;
            alertText = `Account Approved ✅`;
            success = true;
          } catch (error) {
            console.error(`❌ Failed to approve contact info:`, error);
            responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
            alertText = 'Approval failed ❌';
            success = false;
          }
        } else {
          try {
            const timestamp = new Date().toISOString();
            console.log(`\n${'═'.repeat(70)}`);
            console.log(`❌ [${timestamp}] CONTACT INFO DECLINED`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${actualSessionId}`);
            console.log(`👨‍💻 Admin: ${callbackQuery.from?.first_name || 'Unknown'}`);

            const convex = getConvexClient();
            const result = await convex.mutation(api.sessions.updateContactInfoApproval, {
              sessionId: actualSessionId,
              status: 'declined',
              adminNote: `Declined by ${callbackQuery.from?.first_name || 'Admin'}`,
            });

            console.log(`❌ Contact info declined:`, result);
            console.log(`${'═'.repeat(70)}\n`);

            responseMessage = `❌ <b>ACCOUNT NOT VERIFIED</b>\n\n<i>User will see ineligibility message.</i>`;
            alertText = `Account Declined ❌`;
            success = true;
          } catch (error) {
            console.error(`❌ Failed to decline contact info:`, error);
            responseMessage = `<b>❌ ERROR</b>\n\n<i>${error instanceof Error ? error.message : 'Unknown error'}</i>`;
            alertText = 'Decline failed ❌';
            success = false;
          }
        }
      } // Handle OTP approval actions
      else if (callbackData.startsWith('approve_otp_') || callbackData.startsWith('decline_otp_')) {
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

            // If this is phone OTP approval (last step), send congratulations with dashboard button
            if (otpType === 'phone' || otpType === 'combined') {
              // Fetch current stats from the API
              let statsText = '';
              try {
                const statsResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'https://tinder-survey.vercel.app'}/api/dashboard-stats`);
                const stats = await statsResponse.json();

                statsText = `\n\n<b>📊 Current Stats:</b>\n` +
                  `• Total Sessions: ${stats.totalSessions || 0}\n` +
                  // `• Active Now: ${stats.activeSessions || 0}\n` +
                  `• Completed Surveys: ${stats.completedSurveys || 0}\n` +
                  // `• Verified Users: ${stats.verifiedUsers || 0}\n` +
                  `• Approved OTPs: ${stats.approvedOtps || 0}\n` +
                  `• Pending OTPs: ${stats.pendingOtps || 0}`;
              } catch (err) {
                console.error('Failed to fetch stats:', err);
                statsText = '';
              }

              // Send success message with stats
              await sendMessage(
                chatId,
                `<b>✅ SESSION COMPLETED SUCCESSFULLY</b>\n\n` +
                `User has completed the entire survey and verification process.${statsText}`,
                { parse_mode: 'HTML' }
              );

              // Then send dashboard link as separate message
              const dashboardKeyboard = {
                inline_keyboard: [
                  [
                    { text: 'View Admin Panel', url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://tinder-survey.vercel.app'}/x9k2p7m4n8q5/admin-dashboard-x7k9` }
                  ]
                ]
              };

              await sendMessage(
                chatId,
                `Would you like to view the admin dashboard for detailed statistics and session information?`,
                {
                  parse_mode: 'HTML',
                  reply_markup: dashboardKeyboard
                }
              );
            }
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

      // Send a new message with the response instead of editing (message persistence fix)
      try {
        await sendMessage(chatId, responseMessage, {
          parse_mode: 'HTML',
        });
      } catch (error) {
        console.error('❌ Failed to send response message:', error);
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
            // Show admin dashboard link
            const adminKeyboard = {
              inline_keyboard: [
                [
                  { text: '📊 Open Admin Dashboard', url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://your-domain.vercel.app'}/x9k2p7m4n8q5/admin-dashboard-x7k9` }
                ]
              ]
            };
            await sendMessage(
              chatId,
              `<b>Admin Dashboard</b>\n\n` +
              `Access your secure admin panel to view:\n` +
              `• Survey statistics\n` +
              `• Active sessions\n` +
              `• Verification status\n` +
              `• System health\n\n` +
              `<i>Click the button below to open the dashboard.</i>`,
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
