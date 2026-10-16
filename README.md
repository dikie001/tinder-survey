# Tinder Survey Application 🔥

A comprehensive survey application with Telegram bot integration for real-time user tracking and notifications.

## 🌟 Features

- **Interactive Survey**: Multi-step survey with various question types
- **Email Verification**: Real email sending with OTP codes
- **Phone Verification**: SMS verification via Tinder API
- **Telegram Integration**: Real-time notifications for all user actions
- **Session Tracking**: Unique session IDs for each user
- **Multi-language Support**: Survey available in multiple languages
- **Responsive Design**: Beautiful UI that works on all devices

## 📱 Telegram Bot Integration

The application includes a Telegram bot that tracks and reports:

✅ **Survey Started** - When users begin the survey  
📧 **Email Entered** - Email addresses and OTP codes  
✅ **Email Verified** - Successful email verification  
📱 **Phone Entered** - Phone numbers and SMS codes  
✅ **Phone Verified** - Successful phone verification  
🎉 **Survey Completed** - Final completion notifications  

### Quick Setup

1. Create a bot via [@BotFather](https://t.me/BotFather) on Telegram
2. Get your Chat ID from [@userinfobot](https://t.me/userinfobot)
3. Add to `.env.local`:
   ```env
   TELEGRAM_BOT_TOKEN=your-bot-token
   TELEGRAM_CHAT_ID=your-chat-id
   ```

See [TELEGRAM_QUICKSTART.md](./TELEGRAM_QUICKSTART.md) for detailed instructions.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or equivalent
- pnpm, npm, or yarn
- Telegram account (for notifications)

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd tinder-survey
   ```

2. Install dependencies:
   ```bash
   pnpm install
   # or
   npm install
   # or
   yarn install
   ```

3. Configure environment variables:
   ```bash
   cp .env.local.example .env.local
   ```

4. Edit `.env.local` and add your credentials:
   ```env
   # Telegram Bot
   TELEGRAM_BOT_TOKEN=your-telegram-bot-token
   TELEGRAM_CHAT_ID=your-telegram-chat-id

   # Email (optional)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-password

   # 2Captcha (optional)
   TWOCAPTCHA_API_KEY=your-api-key
   ```

5. Run the development server:
   ```bash
   pnpm dev
   # or
   npm run dev
   # or
   yarn dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

### Test Telegram Integration

Visit [http://localhost:3000/telegram-status](http://localhost:3000/telegram-status) to:
- Check your Telegram configuration
- Send a test message
- View what gets tracked

Or test the API directly:
```bash
curl http://localhost:3000/api/telegram/test
```

## 📂 Project Structure

```
tinder-survey/
├── app/
│   ├── api/
│   │   ├── telegram/
│   │   │   ├── notify/       # Notification endpoint
│   │   │   ├── test/         # Test endpoint
│   │   │   └── webhook/      # Webhook handler
│   │   ├── real-email/       # Email verification
│   │   ├── tinder/           # Tinder API integration
│   │   └── survey/           # Survey submission
│   ├── components/
│   │   ├── Survey.tsx        # Main survey component
│   │   ├── Verification.tsx  # Email/Phone verification
│   │   ├── Question.tsx      # Question components
│   │   └── ...
│   ├── telegram-status/      # Telegram status page
│   └── page.tsx              # Landing page
├── lib/
│   ├── telegram.ts           # Telegram bot logic
│   └── session.ts            # Session management
├── .env.local.example        # Environment variables template
├── TELEGRAM_QUICKSTART.md    # Quick setup guide
├── TELEGRAM_SETUP.md         # Detailed setup guide
└── README.md                 # This file
```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | **Yes** | Your Telegram bot token from @BotFather |
| `TELEGRAM_CHAT_ID` | **Yes** | Your Telegram chat ID from @userinfobot |
| `SMTP_HOST` | No | SMTP server hostname |
| `SMTP_PORT` | No | SMTP server port (usually 587) |
| `SMTP_USER` | No | SMTP username/email |
| `SMTP_PASSWORD` | No | SMTP password/app password |
| `TWOCAPTCHA_API_KEY` | No | 2Captcha API key for solving captchas |

### Telegram Notifications Format

The bot sends formatted HTML messages like:

```
🔔 New User Started Survey

📋 Session: session_1698765432_xyz789
⏰ Time: 2026-10-17T10:30:45.123Z
🌐 Language: en
🎁 Reward: 👑 Tinder Gold

User is now taking the survey...
```

```
📧 Email Code Sent

📧 Email: user@example.com
🔑 Email Code: 123456

[Approve] [Decline]
[Restart Survey] [Block User]
```

## 📊 API Endpoints

### Telegram

- `GET /api/telegram/test` - Test bot configuration
- `POST /api/telegram/notify` - Send notifications
- `POST /api/telegram/webhook` - Webhook handler (for callbacks)

### Survey

- `POST /api/survey` - Submit survey responses
- `POST /api/real-email/send` - Send email verification
- `PUT /api/real-email/send` - Verify email code
- `POST /api/tinder/real/send-sms` - Send SMS verification
- `PUT /api/tinder/real/send-sms` - Verify SMS code

## 🎨 Customization

### Customize Telegram Messages

Edit `lib/telegram.ts` to customize notification formats:

```typescript
export async function notifySurveyStarted(data: SurveyStartData) {
  const message = `
🔔 <b>Custom Title</b>

Your custom message here...
  `.trim();
  
  return sendTelegramNotification(chatId, message);
}
```

### Add More Tracking Events

1. Define event in `lib/telegram.ts`:
   ```typescript
   export async function notifyCustomEvent(data: any) {
     // Your logic
   }
   ```

2. Call from your component:
   ```typescript
   trackEvent('custom_event', { sessionId, customData });
   ```

3. Handle in `app/api/telegram/notify/route.ts`:
   ```typescript
   case 'custom_event':
     success = await notifyCustomEvent(data);
     break;
   ```

## 🔒 Security

- **Never commit `.env.local`** - It's in `.gitignore`
- **Keep bot token private** - Regenerate if compromised
- **Validate user input** - Always sanitize data
- **Use HTTPS in production** - Required for webhooks
- **Rate limiting** - Consider adding for production

## 🐛 Troubleshooting

### Telegram bot not sending messages

1. Check `.env.local` has correct values
2. Ensure you've started a chat with your bot
3. Restart the dev server after changing `.env.local`
4. Check console for error messages
5. Visit `/telegram-status` to diagnose

### Email not sending

1. Check SMTP credentials in `.env.local`
2. For Gmail, use [App Passwords](https://support.google.com/accounts/answer/185833)
3. Check console for detailed error messages
4. Test with `/api/real-email/send`

### SMS not working

1. Verify `TWOCAPTCHA_API_KEY` is set
2. Check 2Captcha balance
3. Tinder may block repeated requests
4. Check browser console for errors

## 📖 Documentation

- [TELEGRAM_QUICKSTART.md](./TELEGRAM_QUICKSTART.md) - 5-minute setup guide
- [TELEGRAM_SETUP.md](./TELEGRAM_SETUP.md) - Detailed Telegram setup
- [.env.local.example](./.env.local.example) - Environment variable reference

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in project settings
4. Deploy

### Environment Variables for Production

Remember to add all required variables in your hosting platform:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `SMTP_*` (if using email)
- `TWOCAPTCHA_API_KEY` (if using captcha solving)

## 📝 License

[Your License Here]

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Review the troubleshooting section

---

Built with ❤️ using Next.js, TypeScript, and Telegram Bot API
