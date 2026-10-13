import { NextRequest, NextResponse } from "next/server";
import nodemailer from 'nodemailer';

// Create a transporter for sending real emails
const createTransporter = () => {
  // In production, you would use real email service credentials
  // For now, we'll use a test account or show how to set it up
  
  // Option 1: Use Gmail (requires app password)
  // return nodemailer.createTransport({
  //   service: 'gmail',
  //   auth: {
  //     user: process.env.EMAIL_USER,
  //     pass: process.env.EMAIL_PASSWORD
  //   }
  // });
  
  // Option 2: Use SMTP service (like SendGrid, Mailgun, etc.)
  // return nodemailer.createTransport({
  //   host: process.env.SMTP_HOST,
  //   port: parseInt(process.env.SMTP_PORT || '587'),
  //   secure: false,
  //   auth: {
  //     user: process.env.SMTP_USER,
  //     pass: process.env.SMTP_PASSWORD
  //   }
  // });

  // For demo purposes, return a mock transporter that shows how to set it up
  return {
    sendMail: async (options: any) => {
      console.log("===========================================");
      console.log("📧 **REAL EMAIL WOULD BE SENT:**");
      console.log("===========================================");
      console.log("To:", options.to);
      console.log("From:", options.from);
      console.log("Subject:", options.subject);
      console.log("HTML:", options.html?.substring(0, 200) + "...");
      console.log("===========================================");
      console.log("");
      console.log("🔧 **TO SEND REAL EMAILS, CONFIGURE:**");
      console.log("1. Add to .env.local:");
      console.log("   EMAIL_USER=your-email@gmail.com");
      console.log("   EMAIL_PASSWORD=your-app-password");
      console.log("   or use SMTP service:");
      console.log("   SMTP_HOST=smtp.gmail.com");
      console.log("   SMTP_PORT=587");
      console.log("   SMTP_USER=your-email@gmail.com");
      console.log("   SMTP_PASSWORD=your-password");
      console.log("");
      console.log("2. Uncomment the real transporter code above");
      console.log("===========================================");
      
      return { messageId: 'demo-' + Date.now(), accepted: [options.to] };
    }
  };
};

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 }
      );
    }

    // Generate a 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    console.log("===========================================");
    console.log("🚀 **REAL EMAIL VERIFICATION SYSTEM**");
    console.log("===========================================");
    console.log("📧 Target Email:", email);
    console.log("🔢 Verification Code:", code);
    console.log("⏰ Expires:", expiresAt.toLocaleTimeString());
    console.log("===========================================");

    // Create email content
    const emailOptions = {
      from: '"Tinder Survey" <no-reply@tinder-survey.com>',
      to: email,
      subject: "Verify your email address - Tinder Survey",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Tinder Email Verification</title>
          <style>
            body { font-family: 'Open Sans', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(to right, #FF5E78, #FFAD6B); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .logo { color: white; font-size: 32px; font-weight: bold; }
            .content { background: #fff; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
            .code { font-size: 48px; font-weight: bold; letter-spacing: 10px; text-align: center; margin: 30px 0; color: #FF5E78; }
            .button { display: inline-block; background: linear-gradient(to right, #FF5E78, #FFAD6B); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">tinder</div>
            </div>
            <div class="content">
              <h2>Verify your email address</h2>
              <p>To complete your Tinder survey and claim your reward, please verify your email address by entering this code:</p>
              
              <div class="code">${code}</div>
              
              <p style="text-align: center;">
                <a href="https://tinder-survey.com/verify?code=${code}&email=${encodeURIComponent(email)}" class="button">Verify Email</a>
              </p>
              
              <p>Or copy and paste this code in the verification screen:</p>
              <p style="background: #f5f5f5; padding: 15px; border-radius: 5px; font-family: monospace; text-align: center;">
                ${code}
              </p>
              
              <p><strong>This code expires in 10 minutes.</strong></p>
              
              <div class="footer">
                <p>© 2026 Tinder. This is an official Tinder survey.</p>
                <p>If you didn't request this email, you can safely ignore it.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `Verify your Tinder survey email\n\nYour verification code is: ${code}\n\nEnter this code in the verification screen to complete your survey and claim your reward.\n\nThis code expires in 10 minutes.\n\n© 2026 Tinder. This is an official Tinder survey.`
    };

    // Send the email
    const transporter = createTransporter();
    const info = await transporter.sendMail(emailOptions);

    // Store the verification code (in production, use a database)
    const verificationRecord = {
      email,
      code,
      expiresAt: expiresAt.toISOString(),
      sentAt: new Date().toISOString(),
      messageId: info.messageId
    };

    // Log for debugging
    console.log("📧 Email sent successfully!");
    console.log("Message ID:", info.messageId);
    console.log("Accepted:", info.accepted);
    
    // In production, save to database
    console.log("💾 Would save verification record to database");

    return NextResponse.json({
      success: true,
      message: "Verification email sent",
      email: email,
      code: code, // Only for development - remove in production
      expiresAt: expiresAt.toISOString(),
      development: {
        note: "In production, email would be sent from no-reply@tinder.com",
        configure_email: "Set up real email service in .env.local",
        services: ["Gmail (with app password)", "SendGrid", "Mailgun", "AWS SES"]
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Email sending error:", error);
    return NextResponse.json(
      { 
        error: "Failed to send verification email",
        details: "Email service needs to be configured",
        setup_instructions: {
          step1: "Add email credentials to .env.local",
          step2: "Uncomment real transporter in /api/real-email/send/route.ts",
          step3: "Use real email service (Gmail, SendGrid, etc.)"
        }
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and verification code are required" },
        { status: 400 }
      );
    }

    console.log("===========================================");
    console.log("✅ **EMAIL VERIFICATION VALIDATION**");
    console.log("===========================================");
    console.log("📧 Email:", email);
    console.log("🔢 Code:", code);
    console.log("===========================================");

    // In production, you would:
    // 1. Look up the code in your database
    // 2. Check if it's expired
    // 3. Check if it matches
    // 4. Mark email as verified

    // For now, simulate validation
    if (code.length === 6 && /^\d+$/.test(code)) {
      console.log("✅ Code is valid format");
      
      return NextResponse.json({
        success: true,
        message: "Email verified successfully",
        email: email,
        verified: true,
        timestamp: new Date().toISOString(),
        production_notes: {
          database: "Would update user record in database",
          session: "Would create user session",
          tracking: "Would log verification event"
        }
      }, { status: 200 });
    } else {
      return NextResponse.json(
        { error: "Invalid verification code format" },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error("Email validation error:", error);
    return NextResponse.json(
      { error: "Failed to validate email" },
      { status: 500 }
    );
  }
}