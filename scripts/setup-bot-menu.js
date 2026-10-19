/**
 * Setup Telegram Bot Commands Menu
 * Run this script once to set up the persistent command menu in your Telegram bot
 * 
 * Usage: node scripts/setup-bot-menu.js
 */

require('dotenv').config({ path: '.env.local' });

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

if (!TELEGRAM_BOT_TOKEN) {
  console.error('❌ TELEGRAM_BOT_TOKEN is not set in environment variables');
  console.error('   Make sure .env.local file exists with TELEGRAM_BOT_TOKEN');
  process.exit(1);
}

const commands = [
  { command: 'start', description: 'Start the bot' },
  { command: 'admin', description: 'Admin dashboard' },
  { command: 'status', description: 'Check bot status' },
  { command: 'help', description: 'Show help message' },
  { command: 'chatid', description: 'Get your chat ID' },
];

async function setupBotCommands() {
  try {
    console.log('🤖 Setting up Telegram bot commands menu...\n');

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setMyCommands`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ commands }),
    });

    const data = await response.json();

    if (data.ok) {
      console.log('✅ Bot commands menu set up successfully!\n');
      console.log('📋 Commands registered:');
      commands.forEach(cmd => {
        console.log(`   /${cmd.command} - ${cmd.description}`);
      });
      console.log('\n💡 Users will now see a menu button (☰) next to the message input');
      console.log('   They can click it to see all available commands!');
      console.log('\n🔄 Restart your Telegram app or switch chats to see the menu');
    } else {
      console.error('❌ Failed to set up commands:', data.description);
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error setting up bot commands:', error);
    process.exit(1);
  }
}

setupBotCommands();
