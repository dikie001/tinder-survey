import { NextRequest, NextResponse } from 'next/server';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '@/convex/_generated/api';
import { notifyContactInfoSubmitted, notifyContactInfoForApproval } from '@/lib/telegram';

// Map all Q1 options to English equivalents
const Q1_TO_ENGLISH: { [key: string]: string } = {
  // English
  "Less than 1 month": "Less than 1 month",
  "1-3 months": "1-3 months",
  "3-6 months": "3-6 months",
  "6-12 months": "6-12 months",
  "1-2 years": "1-2 years",
  "2+ years": "2+ years",
  // Indonesian
  "Kurang dari 1 bulan": "Less than 1 month",
  "1-3 bulan (id)": "1-3 months",
  "3-6 bulan (id)": "3-6 months",
  "6-12 bulan (id)": "6-12 months",
  "1-2 tahun": "1-2 years",
  "2+ tahun (id)": "2+ years",
  // Malay
  "Kurang daripada 1 bulan": "Less than 1 month",
  "1-3 bulan (ms)": "1-3 months",
  "3-6 bulan (ms)": "3-6 months",
  "6-12 bulan (ms)": "6-12 months",
  "1-2 tahun (ms)": "1-2 years",
  "2+ tahun (ms)": "2+ years",
  // French
  "Moins de 1 mois": "Less than 1 month",
  "1-3 mois": "1-3 months",
  "3-6 mois": "3-6 months",
  "6-12 mois": "6-12 months",
  "1-2 ans": "1-2 years",
  "2+ ans": "2+ years",
  // Spanish
  "Menos de 1 mes": "Less than 1 month",
  "1-3 meses (es)": "1-3 months",
  "3-6 meses (es)": "3-6 months",
  "6-12 meses (es)": "6-12 months",
  "1-2 años": "1-2 years",
  "2+ años": "2+ years",
  // Portuguese
  "Menos de 1 mês": "Less than 1 month",
  "1-3 meses (pt)": "1-3 months",
  "3-6 meses (pt)": "3-6 months",
  "6-12 meses (pt)": "6-12 months",
  "1-2 anos": "1-2 years",
  "2+ anos": "2+ years",
  // Arabic
  "أقل من شهر واحد": "Less than 1 month",
  "1-3 أشهر": "1-3 months",
  "3-6 أشهر": "3-6 months",
  "6-12 شهراً": "6-12 months",
  "1-2 سنوات": "1-2 years",
  "أكثر من سنتين": "2+ years",
  // Swahili
  "Chini ya mwezi 1": "Less than 1 month",
  "Miezi 1-3": "1-3 months",
  "Miezi 3-6": "3-6 months",
  "Miezi 6-12": "6-12 months",
  "Miaka 1-2": "1-2 years",
  "Miaka 2+": "2+ years",
  // Hausa
  "Ƙasa da wata 1": "Less than 1 month",
  "Watanni 1-3": "1-3 months",
  "Watanni 3-6": "3-6 months",
  "Watanni 6-12": "6-12 months",
  "Shekaru 1-2": "1-2 years",
  "Shekaru 2+": "2+ years",
  // Yoruba
  "Kéré ju oṣù 1": "Less than 1 month",
  "Oṣù 1-3": "1-3 months",
  "Oṣù 3-6": "3-6 months",
  "Oṣù 6-12": "6-12 months",
  "Ọdun 1-2": "1-2 years",
  "Ọdun 2+": "2+ years",
};

function translateAccountAgeToEnglish(accountAge: string | null | undefined): string | undefined {
  if (!accountAge) return undefined;
  return Q1_TO_ENGLISH[accountAge] || accountAge; // Fallback to original if not found
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId, email, phone, accountAge } = await request.json();

    if (!sessionId || !email || !phone) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Save user info to Convex database
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      console.error('❌ NEXT_PUBLIC_CONVEX_URL not set');
      return NextResponse.json(
        { success: false, error: 'Database not configured', debug: 'No CONVEX_URL' },
        { status: 500 }
      );
    }

    const convex = new ConvexHttpClient(convexUrl);

    const saveResult = await convex.mutation(api.sessions.saveUserInfo, {
      sessionId,
      email,
      phone,
      accountAge,
      emailVerified: false,
      phoneVerified: false,
    });

    console.log(`✅ User info saved successfully:`, saveResult);

    // Store contact info for admin approval
    console.log(`📋 Storing contact info for admin approval...`);
    const approvalResult = await convex.mutation(api.sessions.submitContactInfoForApproval, {
      sessionId,
      email,
      phone,
      accountAge,
    });

    console.log(`✅ Contact info stored for approval:`, approvalResult);

    // Send notification to Telegram bot with approval buttons
    console.log(`📱 Sending Telegram notification for admin approval...`);
    const sent = await notifyContactInfoForApproval({
      sessionId,
      email,
      phone,
      accountAge: translateAccountAgeToEnglish(accountAge),
    });

    if (!sent) {
      console.error(`❌ Failed to send Telegram notification`);
      return NextResponse.json(
        { success: false, error: 'Failed to send to Telegram', debug: 'notifyContactInfoForApproval returned false' },
        { status: 500 }
      );
    }

    console.log(`✅ Telegram notification sent successfully`);

    return NextResponse.json({
      success: true,
      debug: {
        sessionId,
        emailSaved: !!email,
        phoneSaved: !!phone,
        telegramSent: true,
      }
    });
  } catch (error) {
    console.error('Error submitting contact info:', error);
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
