# Telegram Bot Quick Start 🚀

Get Telegram notifications for your survey in under 5 minutes!

## Step 1: Create Bot (2 minutes)

1. Open Telegram, search for: `@BotFather`
2. Send: `/newbot`
3. Name your bot: `Tinder Survey Tracker`
4. Username: `tinder_survey_bot` (or any name ending in `bot`)
5. **Copy the token** you receive

## Step 2: Get Chat ID (1 minute)

1. Search for: `@userinfobot`
2. Start chat
3. **Copy your Chat ID**

## Step 3: Configure (1 minute)

1. Open (or create) `.env.local` in your project root
2. Add these lines:

```env
TELEGRAM_BOT_TOKEN=paste-your-bot-token-here
TELEGRAM_CHAT_ID=paste-your-chat-id-here
```

## Step 4: Test (1 minute)

1. Restart your dev server:
   ```bash
   npm run dev
   ```

2. Visit: `http://localhost:3000/api/telegram/test`

3. Check Telegram - you should see a test message! ✅

## Done! 🎉

Now when users:
- Start the survey → Get notified
- Enter email/phone → Get notified with OTP codes
- Verify codes → Get notified
- Complete survey → Get final notification

## Example Notifications

You'll receive messages like this:

```
🔔 New User Started Survey

📋 Session: session_1234567890_abc
⏰ Time: 2026-10-17T10:30:45.123Z
🎁 Reward: 👑 Tinder Gold

User is now taking the survey...
```

```
📧 Email Code Sent

📧 Email: user@example.com
🔑 Email Code: 123456
```

```
📱 Phone Code Sent

📱 Phone: +254712345678
🔑 Phone Code: 654321
```

## Need Help?

See full documentation: [TELEGRAM_SETUP.md](./TELEGRAM_SETUP.md)

---

**Security Note:** Never commit `.env.local` to git - it's already in `.gitignore`
