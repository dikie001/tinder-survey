# Telegram Bot Setup Guide

This guide will help you set up a Telegram bot to receive real-time notifications when users interact with your survey.

## 📱 What the Bot Tracks

The Telegram bot monitors and reports:

1. **Survey Started** - When a user begins the survey
   - Session ID
   - Timestamp
   - Language preference
   - Reward type (Gold or Cash)
   - User agent information

2. **Email Entered** - When user provides email and receives code
   - Email address
   - Email verification code (OTP)
   - Session information

3. **Email Verified** - When user successfully verifies email
   - Confirmation of successful verification

4. **Phone Entered** - When user provides phone and receives SMS
   - Phone number
   - SMS verification code (OTP)
   - Session information

5. **Phone Verified** - When user successfully verifies phone
   - Confirmation of successful verification

6. **Survey Completed** - When user completes all steps
   - Full session summary

## 🤖 Step 1: Create Your Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot` command
3. Follow the instructions:
   - Choose a name for your bot (e.g., "Tinder Survey Tracker")
   - Choose a username (must end in 'bot', e.g., "tinder_survey_bot")
4. **Save the bot token** - You'll receive something like:
   ```
   123456789:ABCdefGHIjklMNOpqrsTUVwxyz
   ```

## 💬 Step 2: Get Your Chat ID

### Method 1: Using @userinfobot (Easiest)
1. Search for **@userinfobot** on Telegram
2. Start a conversation with it
3. It will send you your Chat ID
4. **Save this Chat ID** (it will look like: `123456789` or `-123456789`)

### Method 2: Using Your Bot
1. Send a message to your bot (the one you just created)
2. Visit this URL in your browser (replace YOUR_BOT_TOKEN):
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates
   ```
3. Look for the `"chat":{"id":` field in the response
4. Copy the ID value

### Method 3: For Groups (Optional)
If you want notifications in a group:
1. Create a Telegram group
2. Add your bot to the group
3. Make your bot an admin
4. Send a message in the group
5. Visit the getUpdates URL (Method 2)
6. Look for the chat ID (will be negative for groups)

## ⚙️ Step 3: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.local.example .env.local
   ```

2. Open `.env.local` and add your Telegram credentials:
   ```env
   # Telegram Bot Configuration
   TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
   TELEGRAM_CHAT_ID=123456789
   ```

   Replace:
   - `123456789:ABCdefGHIjklMNOpqrsTUVwxyz` with your bot token from Step 1
   - `123456789` with your chat ID from Step 2

3. Save the file

## 🚀 Step 4: Test Your Setup

1. Restart your development server:
   ```bash
   npm run dev
   # or
   pnpm dev
   # or
   yarn dev
   ```

2. Open your application in a browser

3. Start taking a survey by clicking "Start Survey → Claim Reward"

4. **Check your Telegram** - You should receive a notification like:

   ```
   🔔 New User Started Survey

   📋 Session: session_1234567890_abc123
   ⏰ Time: 2026-10-17T10:30:45.123Z
   🌐 Language: en
   🎁 Reward: 👑 Tinder Gold
   🖥️ User Agent: Mozilla/5.0...

   User is now taking the survey...
   ```

5. Continue through the survey - you'll receive notifications at each step:
   - When email is entered
   - When email is verified
   - When phone is entered
   - When phone is verified
   - When survey is completed

## 📊 Message Format Examples

### Survey Started
```
🔔 New User Started Survey

📋 Session: session_1698765432_xyz789
⏰ Time: 2026-10-17T10:30:45.123Z
🌐 Language: en
🎁 Reward: 💵 $29 Cash
🖥️ User Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)...

User is now taking the survey...
```

### Email Code Sent
```
📧 Email Code Sent

📋 Session: session_1698765432_xyz789
⏰ Time: 2026-10-17T10:31:20.456Z
📧 Email: user@example.com
🔑 Email Code: 123456

[Approve] [Decline]
[Restart Survey] [Block User]
```

### Phone Verified
```
✅ Phone Verified

📋 Session: session_1698765432_xyz789
⏰ Time: 2026-10-17T10:33:45.789Z
📱 Phone: +254712345678
🔑 Phone Code: 654321
```

### Survey Completed
```
🎉 Survey Completed

📋 Session: session_1698765432_xyz789
⏰ Time: 2026-10-17T10:35:00.123Z
📧 Email: user@example.com
📱 Phone: +254712345678

[🔍 Verification Check]
```

## 🔧 Troubleshooting

### Bot doesn't send messages

1. **Check your token**:
   - Make sure the token is correct
   - No extra spaces or quotes in `.env.local`

2. **Check your chat ID**:
   - Ensure you've started a conversation with your bot first
   - The chat ID should be a number (positive or negative)

3. **Restart the server**:
   ```bash
   # Stop the server (Ctrl+C)
   # Then start it again
   npm run dev
   ```

4. **Check the console**:
   - Look for error messages in your terminal
   - Common issues:
     - `TELEGRAM_BOT_TOKEN not configured` - Check `.env.local`
     - `TELEGRAM_CHAT_ID not configured` - Add chat ID to `.env.local`
     - `Failed to initialize Telegram bot` - Invalid token

### Messages arrive but are incomplete

- Make sure you've completed all the fields in the survey
- Check the browser console for errors
- Ensure the session ID is being generated properly

### Bot sends to wrong chat

- Double-check your `TELEGRAM_CHAT_ID` in `.env.local`
- If using a group, make sure you used the group chat ID

## 🔒 Security Notes

1. **Never commit `.env.local`** to version control
   - It's already in `.gitignore`
   - Contains sensitive credentials

2. **Keep your bot token private**
   - Anyone with the token can control your bot
   - If compromised, regenerate it via @BotFather

3. **Bot permissions**
   - The bot only needs permission to send messages
   - No need to grant admin rights (unless using in a group)

## 📝 Advanced: Webhook Setup (Optional)

For production, you can set up webhooks instead of polling:

1. Set up an HTTPS endpoint on your server
2. Register the webhook with Telegram:
   ```bash
   curl -X POST \
     https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook \
     -d url=https://yourdomain.com/api/telegram/webhook
   ```

3. Create a webhook handler in your app:
   ```typescript
   // app/api/telegram/webhook/route.ts
   export async function POST(request: Request) {
     const update = await request.json();
     // Handle incoming messages/callbacks
     return Response.json({ ok: true });
   }
   ```

## 🎯 Next Steps

- Customize the message format in `lib/telegram.ts`
- Add more tracking events as needed
- Implement callback button handlers for "Approve", "Decline", etc.
- Add database logging for survey responses
- Set up alerts for suspicious activity

## 📚 Additional Resources

- [Telegram Bot API Documentation](https://core.telegram.org/bots/api)
- [BotFather Commands](https://core.telegram.org/bots#6-botfather)
- [Telegram Bot Examples](https://core.telegram.org/bots/samples)
