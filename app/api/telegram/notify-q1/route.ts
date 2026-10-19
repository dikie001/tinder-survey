import { NextRequest, NextResponse } from 'next/server';
import { sendMessage } from '@/lib/telegram';

// Fun messages for different account ages
const getFunMessage = (accountAge: string): string => {
  const ageMessages: Record<string, { emoji: string; message: string }> = {
    "less_than_month": {
      emoji: "🌱",
      message: "Fresh blood! Brand new to the Tinder scene! Just swiped into existence!"
    },
    "1_3_months": {
      emoji: "🔥",
      message: "Already a seasoned swiper! Spent a whole season on Tinder. That's basically a pro!"
    },
    "3_6_months": {
      emoji: "💪",
      message: "A true Tinder veteran! Half a year of swiping wisdom acquired!"
    },
    "6_12_months": {
      emoji: "🏆",
      message: "One year on the horizon! This user is basically a Tinder legend now!"
    },
    "1_2_years": {
      emoji: "👑",
      message: "Two years deep! This person has MASTERED the art of the swipe!"
    },
    "2_plus_years": {
      emoji: "🧙",
      message: "Ancient Tinder wizard! Been swiping since before it was cool!"
    }
  };

  // Try to match the account age
  for (const [key, data] of Object.entries(ageMessages)) {
    if (accountAge.toLowerCase().includes(key.replace(/_/g, " ")) ||
      accountAge.toLowerCase().includes(key.replace(/_/g, "-"))) {
      return `${data.emoji} ${data.message}`;
    }
  }

  // Fallback
  return `⏱️ Account age: ${accountAge}`;
};

export async function POST(request: NextRequest) {
  try {
    const { sessionId, accountAge } = await request.json();

    if (!sessionId || !accountAge) {
      return NextResponse.json(
        { success: false, error: 'Missing sessionId or accountAge' },
        { status: 400 }
      );
    }

    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!chatId) {
      console.warn('⚠️  TELEGRAM_CHAT_ID not set');
      return NextResponse.json(
        { success: false, error: 'Telegram not configured' },
        { status: 500 }
      );
    }

    const funMessage = getFunMessage(accountAge);

    const message = `
${funMessage}

<b>⏳ Status:</b> Answering survey questions...
<b>🎯 Next up:</b> Time to get the juicy details!

<i>🔥 Let's see what they have to say...</i>
`.trim();

    console.log(`📱 Sending Q1 answer notification to Telegram for account age: ${accountAge}`);
    const sent = await sendMessage(chatId, message, {
      parse_mode: 'HTML',
    });

    if (!sent) {
      console.error('❌ Failed to send Q1 notification to Telegram');
      return NextResponse.json(
        { success: false, error: 'Failed to send to Telegram' },
        { status: 500 }
      );
    }

    console.log('✅ Q1 notification sent successfully');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error notifying Q1 answer:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        debug: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
