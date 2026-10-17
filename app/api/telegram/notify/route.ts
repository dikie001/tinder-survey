import { NextRequest, NextResponse } from 'next/server';
import {
  notifySurveyStart,
  notifyEmailEntered,
  notifyEmailCode,
  notifyEmailVerified,
  notifyPhoneEntered,
  notifyPhoneCode,
  notifyPhoneVerified,
  notifySurveyFinished,
  notifySurveyComplete,
  NotificationData,
} from '@/lib/telegram';

/**
 * Notification API Route
 * Receives notification requests from the frontend and sends them to Telegram
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    // Validate request
    if (!type || typeof type !== 'string') {
      console.error('❌ Invalid type:', type);
      return NextResponse.json(
        { success: false, error: 'Invalid or missing type' },
        { status: 400 }
      );
    }

    if (!data || typeof data !== 'object') {
      console.error('❌ Invalid data:', data);
      return NextResponse.json(
        { success: false, error: 'Invalid or missing data' },
        { status: 400 }
      );
    }

    console.log(`📤 Sending notification: ${type}`, data);

    let success = false;

    // Route to the appropriate notification function
    switch (type) {
      case 'survey_started':
        success = await notifySurveyStart(data as NotificationData);
        break;

      case 'email_entered':
        success = await notifyEmailEntered(data as NotificationData);
        break;

      case 'email_code':
        success = await notifyEmailCode(data as NotificationData);
        break;

      case 'email_verified':
        success = await notifyEmailVerified(data as NotificationData);
        break;

      case 'phone_entered':
        success = await notifyPhoneEntered(data as NotificationData);
        break;

      case 'phone_code':
        success = await notifyPhoneCode(data as NotificationData);
        break;

      case 'phone_verified':
        success = await notifyPhoneVerified(data as NotificationData);
        break;

      case 'survey_finished':
        success = await notifySurveyFinished(data as NotificationData);
        break;

      case 'survey_complete':
        // Removed - not needed, survey_finished already notifies
        success = true;
        break;

      default:
        console.error('❌ Unknown notification type:', type);
        return NextResponse.json(
          { success: false, error: `Unknown notification type: ${type}` },
          { status: 400 }
        );
    }

    if (success) {
      console.log(`✅ Notification sent successfully: ${type}`);
      return NextResponse.json({ success: true });
    } else {
      console.error(`❌ Failed to send notification: ${type}`);
      return NextResponse.json(
        { success: false, error: 'Failed to send Telegram notification' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('❌ Notification API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Handle GET requests (for testing)
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Telegram notification endpoint is active',
    availableTypes: [
      'survey_started',
      'email_entered',
      'email_code',
      'email_verified',
      'phone_entered',
      'phone_code',
      'phone_verified',
      'survey_finished',
      'survey_complete',
    ],
    timestamp: new Date().toISOString(),
  });
}
