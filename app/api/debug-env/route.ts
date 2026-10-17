import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasToken: !!process.env.TELEGRAM_BOT_TOKEN,
    hasChatId: !!process.env.TELEGRAM_CHAT_ID,
    tokenLength: process.env.TELEGRAM_BOT_TOKEN?.length || 0,
    tokenPrefix: process.env.TELEGRAM_BOT_TOKEN?.substring(0, 10) || 'NOT_SET',
    nodeEnv: process.env.NODE_ENV,
    allEnvKeys: Object.keys(process.env).filter(k => k.includes('TELEGRAM')),
  });
}
