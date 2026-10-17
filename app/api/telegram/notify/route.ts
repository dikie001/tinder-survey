import { NextRequest, NextResponse } from 'next/server';
import { notifySurveyStarted, notifyUserDetails, SurveyStartData, UserDetailsData } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (!type || typeof type !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid type' },
        { status: 400 }
      );
    }

    if (!data || typeof data !== 'object') {
      return NextResponse.json(
        { error: 'Missing or invalid data' },
        { status: 400 }
      );
    }

    let success = false;

    switch (type) {
      case 'survey_started':
        success = await notifySurveyStarted(data as SurveyStartData);
        break;
      case 'user_details':
        success = await notifyUserDetails(data as UserDetailsData);
        break;
      default:
        return NextResponse.json(
          { error: 'Unknown notification type' },
          { status: 400 }
        );
    }

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { error: 'Failed to send Telegram notification', success: false },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
