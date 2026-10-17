# Telegram Bot Integration Guide

## Overview

This project uses a Telegram bot for real-time admin monitoring and approval of OTP submissions. When users submit OTPs (email or phone), they are NOT sent to Tinder servers. Instead, they are sent to a Telegram bot where an admin must manually approve or decline them.

## Architecture

```
User submits OTP
    ↓
POST /api/otp/submit
    ↓
Store in Convex (status: pending)
    ↓
Send notification to Telegram Bot
    ↓
Admin sees message with Approve/Decline buttons
    ↓
Admin clicks button
    ↓
Telegram webhook receives callback
    ↓
Update Convex (status: approved/declined)
    ↓
Client polls Convex and detects status change
    ↓
User sees success/error message
```

## Setup

### 1. Create Telegram Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow instructions to create your bot
4. Copy the bot token (format: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`)

### 2. Get Your Chat ID

1. Start your bot in Telegram
2. Send `/start` to your bot
3. Send `/chatid` to get your chat ID
4. Copy the chat ID

### 3. Configure Environment Variables

Add these to your `.env` or `.env.local`:

```bash
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
NEXT_PUBLIC_CONVEX_URL=your_convex_url_here
```

### 4. Set Webhook

Once deployed, set the webhook URL:

```
https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://your-domain.com/api/telegram/webhook
```

Replace:
- `<YOUR_BOT_TOKEN>` with your actual bot token
- `https://your-domain.com` with your deployed domain (e.g., Vercel URL)

Verify webhook is set:
```
https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getWebhookInfo
```

## Convex Schema

The following tables are used:

### `sessions`
- Tracks user sessions
- Can be invalidated in real-time

### `otpSubmissions`
- Stores OTP submissions awaiting approval
- Fields:
  - `sessionId`: User's session ID
  - `otpType`: "email" or "phone"
  - `otpValue`: The 6-digit OTP code
  - `contactInfo`: Email address or phone number
  - `status`: "pending", "approved", or "declined"
  - `submittedAt`: Timestamp
  - `approvedAt`: Timestamp (optional)
  - `adminNote`: Admin's note (optional)

## API Endpoints

### POST `/api/otp/submit`
Submit an OTP for admin approval.

**Request:**
```json
{
  "sessionId": "abc123",
  "otpType": "email",
  "otpValue": "123456",
  "contactInfo": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "status": "pending",
  "message": "OTP submitted for admin approval. Please wait..."
}
```

### POST `/api/telegram/webhook`
Receives updates from Telegram (button clicks, messages, etc.)

Handles:
- `approve_otp_email_sessionId` - Approve email OTP
- `approve_otp_phone_sessionId` - Approve phone OTP
- `decline_otp_email_sessionId` - Decline email OTP
- `decline_otp_phone_sessionId` - Decline phone OTP
- `invalidate_sessionId` - Invalidate session

### GET `/api/telegram/webhook`
Health check endpoint.

## Telegram Bot Commands

- `/start` - Welcome message
- `/help` - Show available commands
- `/status` - Check bot status
- `/chatid` - Get your chat ID

## Convex Functions

### Mutations

#### `submitOtpForApproval`
```typescript
{
  sessionId: string,
  otpType: "email" | "phone",
  otpValue: string,
  contactInfo: string
}
```

#### `updateOtpApproval`
```typescript
{
  sessionId: string,
  otpType: "email" | "phone",
  status: "approved" | "declined",
  adminNote?: string
}
```

#### `invalidateSession`
```typescript
{
  sessionId: string,
  reason?: string
}
```

### Queries

#### `getOtpApprovalStatus`
```typescript
{
  sessionId: string,
  otpType: "email" | "phone"
}
```

Returns:
```typescript
{
  exists: boolean,
  status: "pending" | "approved" | "declined",
  otpValue?: string,
  contactInfo?: string,
  submittedAt?: number,
  approvedAt?: number,
  adminNote?: string
}
```

#### `getSessionStatus`
```typescript
{
  sessionId: string
}
```

Returns:
```typescript
{
  exists: boolean,
  invalidated: boolean,
  invalidatedAt?: number,
  invalidatedReason?: string
}
```

## Client-Side Implementation

### OTP Submission Flow

1. User enters OTP
2. Submit to `/api/otp/submit`
3. Show loading state
4. Subscribe to Convex `getOtpApprovalStatus` query (real-time)
5. When status changes to "approved", proceed to next step
6. When status changes to "declined", show error message

### Example (React with Convex)

```typescript
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function OtpVerification({ sessionId, otpType }) {
  const [otp, setOtp] = useState("");
  const [submitted, setSubmitted] = useState(false);
  
  // Real-time subscription to approval status
  const approvalStatus = useQuery(
    api.sessions.getOtpApprovalStatus,
    submitted ? { sessionId, otpType } : "skip"
  );

  const handleSubmit = async () => {
    await fetch("/api/otp/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        otpType,
        otpValue: otp,
        contactInfo: email // or phone
      })
    });
    setSubmitted(true);
  };

  useEffect(() => {
    if (approvalStatus?.status === "approved") {
      // Proceed to next step
      onApproved();
    } else if (approvalStatus?.status === "declined") {
      // Show error
      onDeclined();
    }
  }, [approvalStatus]);

  return (
    // UI implementation
  );
}
```

## Logging

All actions are logged with timestamps and detailed information:

### Server-side logs:
- Telegram webhook receives update
- Button clicks (with admin info)
- Convex mutations (with payloads)
- API requests (with request IDs)

### Client-side logs:
- Session monitor activation
- Real-time invalidation detection
- Approval status changes

## Security Considerations

1. **Webhook Validation**: Consider adding webhook secret validation
2. **Rate Limiting**: Implement rate limiting on OTP submissions
3. **Admin Authorization**: Only allow authorized chat IDs to use bot commands
4. **Session Validation**: Always validate session IDs before processing
5. **OTP Format**: Validate OTP format (6 digits) before submission

## Troubleshooting

### Bot not receiving updates
1. Check webhook is set: `/getWebhookInfo`
2. Verify `TELEGRAM_BOT_TOKEN` is correct
3. Ensure webhook URL is publicly accessible (HTTPS required)
4. Check server logs for webhook errors

### OTP approval not working
1. Check Convex logs for mutation errors
2. Verify `NEXT_PUBLIC_CONVEX_URL` is set
3. Check client is subscribed to `getOtpApprovalStatus`
4. Verify session ID matches

### Session invalidation not working
1. Check Convex logs for `invalidateSession` mutation
2. Verify `SessionMonitor` component is mounted
3. Check real-time subscription is active
4. Verify session ID exists in database

## Development vs Production

### Development (Local)
- Use ngrok or similar to expose webhook endpoint
- Set webhook to ngrok URL
- Monitor console logs for debugging

### Production (Vercel/etc.)
- Set webhook to production URL
- Monitor Vercel logs or deployment logs
- Enable error reporting/monitoring

## Example Telegram Message

When user submits email OTP:

```
📧 EMAIL OTP SUBMITTED

Session: abc123xyz
Email: user@example.com
OTP Code: 123456
Time: 10/17/2026, 12:34:56 PM

⚠️ ADMIN ACTION REQUIRED
User is waiting for approval to continue...

[✅ Approve OTP] [❌ Decline OTP]
[🚫 Invalidate Session]
```

## Notes for AI Agents

- **DO NOT** modify the OTP approval flow to go directly to Tinder servers
- **ALWAYS** send OTPs to Telegram for admin approval first
- **NEVER** skip the admin approval step
- **MAINTAIN** real-time subscriptions for status updates
- **LOG** all actions comprehensively for debugging
- **VALIDATE** all inputs before processing
- The webhook endpoint MUST be public and HTTPS
- Convex real-time subscriptions are the primary notification mechanism (no polling unless explicitly requested)
