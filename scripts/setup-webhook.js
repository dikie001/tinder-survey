/**
 * Telegram Webhook Setup Script
 * 
 * This script sets up the Telegram webhook for your bot.
 * 
 * Usage:
 * node scripts/setup-webhook.js <your-webhook-url>
 * 
 * Example:
 * node scripts/setup-webhook.js https://your-domain.com/api/telegram/webhook
 */

const https = require('https');

// Get bot token from environment or command line
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '8748295715:AAEtDuj5Qv9US-uewW8FJvvZnyTbjEoOj1A';
const WEBHOOK_URL = process.argv[2];

if (!WEBHOOK_URL) {
  console.error('❌ Error: Webhook URL is required');
  console.log('\nUsage:');
  console.log('  node scripts/setup-webhook.js <webhook-url>');
  console.log('\nExample:');
  console.log('  node scripts/setup-webhook.js https://your-domain.com/api/telegram/webhook');
  process.exit(1);
}

if (!BOT_TOKEN) {
  console.error('❌ Error: TELEGRAM_BOT_TOKEN not found');
  console.log('\nSet it in your environment or .env.local file');
  process.exit(1);
}

console.log('🔧 Setting up Telegram webhook...');
console.log('📋 Bot Token:', BOT_TOKEN.substring(0, 10) + '...');
console.log('🌐 Webhook URL:', WEBHOOK_URL);

// Set webhook
const setWebhookUrl = `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${encodeURIComponent(WEBHOOK_URL)}`;

https.get(setWebhookUrl, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const result = JSON.parse(data);
      
      if (result.ok) {
        console.log('✅ Webhook set successfully!');
        console.log('📊 Result:', result.result);
        
        // Get webhook info
        console.log('\n🔍 Getting webhook info...');
        const getInfoUrl = `https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo`;
        
        https.get(getInfoUrl, (infoRes) => {
          let infoData = '';
          
          infoRes.on('data', (chunk) => {
            infoData += chunk;
          });
          
          infoRes.on('end', () => {
            const infoResult = JSON.parse(infoData);
            console.log('📋 Webhook Info:');
            console.log(JSON.stringify(infoResult.result, null, 2));
          });
        });
      } else {
        console.error('❌ Failed to set webhook');
        console.error('Error:', result.description);
      }
    } catch (error) {
      console.error('❌ Error parsing response:', error);
      console.error('Response:', data);
    }
  });
}).on('error', (error) => {
  console.error('❌ Request error:', error);
});
