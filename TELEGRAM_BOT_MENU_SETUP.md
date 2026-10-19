# Telegram Bot Menu Setup

This guide explains how to set up the persistent commands menu in your Telegram bot.

## What is the Bot Menu?

The bot menu is the dropdown that appears when users click the **☰ button** (three horizontal lines) next to the message input in Telegram. It shows all available bot commands.

## Setup Instructions

### Option 1: Using npm script (Recommended)

```bash
npm run setup-bot-menu
```

### Option 2: Using Node directly

```bash
node scripts/setup-bot-menu.js
```

### Option 3: Manual API call

You can also set up commands manually using curl:

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setMyCommands" \
  -H "Content-Type: application/json" \
  -d '{
    "commands": [
      {"command": "start", "description": "Start the bot"},
      {"command": "admin", "description": "Admin dashboard"},
      {"command": "status", "description": "Check bot status"},
      {"command": "help", "description": "Show help message"},
      {"command": "chatid", "description": "Get your chat ID"}
    ]
  }'
```

## Verification

After running the setup:

1. Open your Telegram bot chat
2. Look for the **☰ button** next to the message input
3. Click it to see the dropdown menu with all commands
4. If you don't see it immediately, try:
   - Switching to another chat and back
   - Restarting your Telegram app

## Available Commands

Once set up, users will see these commands:

- `/start` - Start the bot
- `/admin` - Admin dashboard (with interactive buttons)
- `/status` - Check bot status
- `/help` - Show help message
- `/chatid` - Get your chat ID

## Updating Commands

To add/remove/modify commands:

1. Edit `scripts/setup-bot-menu.js`
2. Modify the `commands` array
3. Run the setup script again

The changes will take effect immediately for all users!

## Troubleshooting

**Menu not appearing?**
- Make sure `TELEGRAM_BOT_TOKEN` is set in `.env.local`
- Verify the script ran successfully (should show green checkmarks)
- Try restarting Telegram app

**Commands not updating?**
- Run the setup script again
- Clear Telegram cache (Settings → Data and Storage → Clear cache)
- Switch chats or restart app

## Notes

- This is a **one-time setup** (unless you want to change commands)
- The menu is **persistent** - it stays even after bot restarts
- Users see it immediately when they open the chat
- No code changes needed in your bot handlers
