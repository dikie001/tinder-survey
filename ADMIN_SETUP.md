# Admin Configuration Setup Guide

## Overview

This project now supports **multiple authorized admin Telegram chat IDs** for receiving notifications. All notifications broadcast to all admins, and any admin can approve/decline requests.

## Initial Setup

### Step 1: Get Your Telegram Chat ID

1. Find your Telegram bot (the one configured in `TELEGRAM_BOT_TOKEN`)
2. Send the command `/chatid` to the bot
3. The bot will respond with your personal chat ID (e.g., `123456789`)

### Step 2: Initialize the Database

When you first deploy, run this endpoint to initialize the admin database with the chat ID from your `.env.local`:

```bash
POST https://your-domain.com/api/admin/init
```

This will:
- Check if any admins exist in the database
- If not, create an admin entry using `TELEGRAM_CHAT_ID` from `.env.local`
- Return the status

**Example response:**
```json
{
  "success": true,
  "message": "Admin initialized from environment variables",
  "result": {
    "action": "added",
    "chatId": "123456789"
  }
}
```

### Step 3: Access Admin Configuration Page

Go to the hidden admin config page:

```
https://your-domain.com/k7x9m2n4p5q8r3s1t0u6v8w9x2y3z4a1b2c3d4
```

This page allows you to:
- ✅ View all authorized admins
- ✅ Add new admins by chat ID
- ✅ Remove admins
- ✅ See last active timestamp for each admin

## How It Works

### Notification Broadcasting

When a user performs an action (starts survey, enters email, etc.):

1. The system calls `getAdminChatIds()` which queries the **database first**
2. If database has admins, notifications are sent to **all of them**
3. If database is empty or unreachable, it falls back to `TELEGRAM_CHAT_ID` from `.env.local`

### Admin Authorization

When an admin clicks a button (approve, decline, invalidate):

1. The webhook receives the callback query
2. The system verifies the chat ID against the **authorized admins in database**
3. Only authorized admins can trigger actions
4. Last active timestamp is updated

### Message Persistence

- **OLD BEHAVIOR**: Messages were edited, so old messages disappeared
- **NEW BEHAVIOR**: New messages are sent, keeping conversation history intact

## API Endpoints

### GET `/api/admin/init`
Check initialization status
```bash
curl https://your-domain.com/api/admin/init
```

### POST `/api/admin/init`
Initialize admins from environment
```bash
curl -X POST https://your-domain.com/api/admin/init
```

### GET `/api/admin/config`
Get all active admin chat IDs
```bash
curl https://your-domain.com/api/admin/config
```

### POST `/api/admin/config`
Add a new admin
```bash
curl -X POST https://your-domain.com/api/admin/config \
  -H "Content-Type: application/json" \
  -d '{
    "chatId": "987654321",
    "name": "John Doe"
  }'
```

### DELETE `/api/admin/config`
Remove an admin
```bash
curl -X DELETE "https://your-domain.com/api/admin/config?chatId=987654321"
```

## Troubleshooting

### "No admin chat IDs available from database or env"

**Cause**: No admins configured anywhere

**Solution**: 
1. Make sure `TELEGRAM_CHAT_ID` is set in `.env.local`
2. Run `POST /api/admin/init` to seed the database
3. Or manually add your chat ID via the config page

### Messages are still disappearing

**Cause**: Old code still running

**Solution**: 
1. Redeploy your application
2. Restart any running servers
3. Check that `lib/telegram.ts` has `broadcastToAdmins()` function

### Webhook callbacks not working

**Cause**: Chat ID not in authorized admins list

**Solution**:
1. Go to config page: `/k7x9m2n4p5q8r3s1t0u6v8w9x2y3z4a1b2c3d4`
2. Verify your chat ID is listed as "Active"
3. If not, add it via the form

### "Unauthorized access" in Telegram

**Cause**: Callback came from an unregistered chat ID

**Solution**: This is a security feature. Only chat IDs in the database can trigger actions. Add yourself to the config page.

## Database Schema

The system uses a new `adminConfigs` table in Convex:

```typescript
{
  _id: string;
  chatId: string;           // Telegram chat ID
  name?: string;            // Optional display name
  addedAt: number;          // Unix timestamp
  lastActive?: number;      // Last interaction timestamp
  isActive: boolean;        // Soft delete flag
}
```

## Multi-Admin Example

Setup:
- Admin A: Chat ID `111111111` (Product Manager)
- Admin B: Chat ID `222222222` (Developer)
- Admin C: Chat ID `333333333` (Support Lead)

When a user submits survey data:
1. Telegram notification sent to all 3 admins
2. Each admin can independently approve/decline
3. When Admin B clicks "Approve", a new message appears in all 3 chats
4. Admin A can still see the original notification to review separately

## Security Notes

⚠️ **The config page is "hidden" but not authenticated**
- Use obfuscated path: `/k7x9m2n4p5q8r3s1t0u6v8w9x2y3z4a1b2c3d4`
- For production, consider:
  - Adding password protection
  - IP whitelisting
  - Admin authentication middleware

✅ **Webhook security**
- Only authorized chat IDs can trigger actions
- All actions are logged
- Unauthorized attempts return 403 Forbidden
