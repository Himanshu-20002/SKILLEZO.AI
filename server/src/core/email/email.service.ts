import { Resend } from "resend";
import { env } from "@/core/config/env";

export interface SendPasswordResetOptions {
  to: string;
  name?: string;
  resetUrl: string;
}

let resendClient: Resend | null = null;

function getResendClient(): Resend | null {
  if (!resendClient && env.RESEND_API_KEY) {
    resendClient = new Resend(env.RESEND_API_KEY);
  }
  return resendClient;
}

export function generatePasswordResetHtml(name: string, resetUrl: string): string {
  const recipientName = name ? name.trim() : "Candidate";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your SKILLEZO Password</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #0c1024;
      color: #e2e8f0;
      margin: 0;
      padding: 24px;
    }
    .container {
      max-width: 540px;
      margin: 0 auto;
      background-color: #131b3e;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 32px 28px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
    }
    .logo {
      display: inline-block;
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: 0.5px;
      margin-bottom: 24px;
    }
    .logo-accent {
      color: #3D5AFE;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #ffffff;
      margin-top: 0;
      margin-bottom: 16px;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #cbd5e1;
      margin-bottom: 20px;
    }
    .button-container {
      margin: 28px 0;
      text-align: center;
    }
    .reset-button {
      display: inline-block;
      background-color: #3D5AFE;
      color: #ffffff !important;
      text-decoration: none;
      font-weight: 600;
      font-size: 15px;
      padding: 14px 32px;
      border-radius: 10px;
      box-shadow: 0 4px 14px rgba(61, 90, 254, 0.4);
    }
    .fallback-url {
      font-size: 12px;
      color: #94a3b8;
      word-break: break-all;
      background-color: rgba(0, 0, 0, 0.2);
      padding: 10px 12px;
      border-radius: 8px;
      margin-top: 24px;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .footer {
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 12px;
      color: #64748b;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      SKILLEZO<span class="logo-accent">.AI</span>
    </div>
    <h1>Reset Your Password 🔑</h1>
    <p>Hi ${recipientName},</p>
    <p>We received a request to reset your password for your SKILLEZO account. Click the button below to set up a new password:</p>
    
    <div class="button-container">
      <a href="${resetUrl}" target="_blank" class="reset-button">Reset My Password</a>
    </div>

    <p style="font-size: 13px; color: #94a3b8;">
      ⏳ This link will automatically expire in <strong>1 hour</strong>. If you did not request a password reset, you can safely ignore this email — your account remains completely secure.
    </p>

    <div class="fallback-url">
      If the button above doesn't work, copy and paste this link into your browser:<br>
      <a href="${resetUrl}" style="color: #60a5fa;">${resetUrl}</a>
    </div>

    <div class="footer">
      © ${new Date().getFullYear()} SKILLEZO AI • The Intelligent Career & Hiring Platform<br>
      Automated system message — please do not reply directly to this email.
    </div>
  </div>
</body>
</html>
  `.trim();
}

export async function sendPasswordResetEmail(options: SendPasswordResetOptions): Promise<boolean> {
  const { to, name = "Candidate", resetUrl } = options;

  // Always output direct clickable link to development terminal for frictionless testing
  console.log("\n========================================================");
  console.log("🔑 [SKILLEZO AUTH] Password Reset Request Generated");
  console.log(`✉️  Recipient: ${to}`);
  console.log(`🔗 Reset Link: ${resetUrl}`);
  console.log("========================================================\n");

  const resend = getResendClient();
  if (!resend) {
    console.warn("[EmailService] No RESEND_API_KEY provided. Email delivery skipped (link logged above).");
    return true;
  }

  try {
    const html = generatePasswordResetHtml(name, resetUrl);
    const result = await resend.emails.send({
      from: env.EMAIL_FROM || "SKILLEZO <onboarding@resend.dev>",
      to: [to],
      subject: "Reset your SKILLEZO password 🔑",
      html,
    });

    if (result.error) {
      console.error("[EmailService] Resend API rejected message:", result.error);
      return false;
    }

    console.log(`[EmailService] Password reset email dispatched via Resend to ${to} (ID: ${result.data?.id})`);
    return true;
  } catch (error: any) {
    console.error("[EmailService] Unexpected error sending email via Resend:", error?.message || error);
    return false;
  }
}

export interface SendApplicationStatusOptions {
  to: string;
  name?: string;
  jobTitle: string;
  companyName: string;
  status: string;
  portalUrl?: string;
}

export async function sendApplicationStatusEmail(options: SendApplicationStatusOptions): Promise<boolean> {
  const { to, name = "Candidate", jobTitle, companyName, status, portalUrl = `${env.CLIENT_URL || "http://localhost:3000"}/dashboard/applications` } = options;

  console.log("\n========================================================");
  console.log("📬 [SKILLEZO NOTIFICATION] Application Status Update");
  console.log(`✉️  Recipient: ${to} (${name})`);
  console.log(`💼 Job: ${jobTitle} at ${companyName}`);
  console.log(`📌 New Status: ${status.toUpperCase()}`);
  console.log(`🔗 Portal URL: ${portalUrl}`);
  console.log("========================================================\n");

  const resend = getResendClient();
  if (!resend) {
    console.warn("[EmailService] No RESEND_API_KEY provided. Status email skipped (details logged above).");
    return true;
  }

  const statusLabel = status.replace(/_/g, " ").toUpperCase();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Application Status Update</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0c1024; color: #e2e8f0; margin: 0; padding: 24px; }
    .container { max-width: 540px; margin: 0 auto; background-color: #131b3e; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 16px; padding: 32px 28px; }
    .logo { font-size: 20px; font-weight: 800; color: #ffffff; margin-bottom: 24px; }
    .logo-accent { color: #3D5AFE; }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 9999px; font-weight: 700; font-size: 13px; background: rgba(0, 217, 192, 0.15); color: #00D9C0; border: 1px solid rgba(0, 217, 192, 0.3); margin: 12px 0; }
    .button { display: inline-block; background-color: #3D5AFE; color: #ffffff !important; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 28px; border-radius: 10px; margin: 24px 0; }
    .footer { font-size: 12px; color: #64748b; text-align: center; margin-top: 24px; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">SKILLEZO<span class="logo-accent">.AI</span></div>
    <h2>Application Status Update 📌</h2>
    <p>Hi ${name},</p>
    <p>There is an update on your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>.</p>
    <div>
      <span class="badge">Status: ${statusLabel}</span>
    </div>
    <p>Visit your candidate dashboard to review details, timeline notes, or next steps:</p>
    <div style="text-align: center;">
      <a href="${portalUrl}" class="button">View Application Status</a>
    </div>
    <div class="footer">© ${new Date().getFullYear()} SKILLEZO AI • The Intelligent Career Platform</div>
  </div>
</body>
</html>
  `.trim();

  try {
    const result = await resend.emails.send({
      from: env.EMAIL_FROM || "SKILLEZO <onboarding@resend.dev>",
      to: [to],
      subject: `Update on your application: ${jobTitle} at ${companyName} 📌`,
      html,
    });

    if (result.error) {
      console.error("[EmailService] Resend rejected status email:", result.error);
      return false;
    }
    return true;
  } catch (error: any) {
    console.error("[EmailService] Failed to send status email:", error?.message || error);
    return false;
  }
}

export interface SendLiveInterviewScheduledOptions {
  to: string;
  name?: string;
  targetRole: string;
  interviewerName: string;
  scheduledAt: Date;
  meetingLink: string;
  adminNotes?: string;
  portalUrl?: string;
}

export async function sendLiveInterviewScheduledEmail(
  options: SendLiveInterviewScheduledOptions
): Promise<boolean> {
  const {
    to,
    name = "Candidate",
    targetRole,
    interviewerName,
    scheduledAt,
    meetingLink,
    adminNotes,
    portalUrl = `${env.CLIENT_URL || "http://localhost:3000"}/dashboard/interview-coach`,
  } = options;

  const formattedDate = new Date(scheduledAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  console.log("\n========================================================");
  console.log("📅 [SKILLEZO NOTIFICATION] Live 1-on-1 Interview Scheduled");
  console.log(`✉️  Recipient: ${to} (${name})`);
  console.log(`🎯 Role: ${targetRole} | Interviewer: ${interviewerName}`);
  console.log(`🕒 Scheduled: ${formattedDate}`);
  console.log(`🔗 Meeting Link: ${meetingLink}`);
  console.log("========================================================\n");

  const resend = getResendClient();
  if (!resend) {
    console.warn("[EmailService] No RESEND_API_KEY provided. Live interview email skipped (details logged above).");
    return true;
  }

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Live 1-on-1 Interview Scheduled</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 24px rgba(15, 23, 42, 0.08);">
          <!-- Branded Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%); background-color: #1e1b4b; padding: 28px 32px;">
              <div style="font-size: 20px; font-weight: 800; letter-spacing: 0.5px; color: #ffffff; margin-bottom: 14px;">
                SKILLEZO<span style="color: #00D9C0;">.AI</span>
              </div>
              <div style="display: inline-block; background-color: rgba(0, 217, 192, 0.16); border: 1px solid rgba(0, 217, 192, 0.4); color: #5eead4; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; padding: 4px 10px; border-radius: 999px; margin-bottom: 10px;">
                Live 1-on-1 Confirmed
              </div>
              <h1 style="margin: 0; font-size: 22px; font-weight: 700; line-height: 1.3; color: #ffffff;">
                Your Live Interview is Scheduled 🎯
              </h1>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 28px 32px; background-color: #ffffff; color: #334155;">
              <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6; color: #0f172a;">
                Hi <strong>${name}</strong>,
              </p>
              <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #475569;">
                Great news! Your live 1-on-1 interview session for <strong style="color: #0f172a;">${targetRole}</strong> has been confirmed. Please review your session details below:
              </p>

              <!-- Details Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #3D5AFE; border-radius: 10px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 16px 18px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 5px 0; font-size: 13px; color: #64748b; width: 120px; vertical-align: top;">Target Role</td>
                        <td style="padding: 5px 0; font-size: 13px; font-weight: 700; color: #0f172a;">${targetRole}</td>
                      </tr>
                      <tr>
                        <td style="padding: 5px 0; font-size: 13px; color: #64748b; width: 120px; vertical-align: top;">Interviewer</td>
                        <td style="padding: 5px 0; font-size: 13px; font-weight: 700; color: #0f172a;">${interviewerName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 5px 0; font-size: 13px; color: #64748b; width: 120px; vertical-align: top;">Date &amp; Time</td>
                        <td style="padding: 5px 0; font-size: 13px; font-weight: 700; color: #0f172a;">${formattedDate} IST</td>
                      </tr>
                      ${adminNotes ? `
                      <tr>
                        <td style="padding: 8px 0 2px; font-size: 13px; color: #64748b; width: 120px; vertical-align: top; border-top: 1px solid #e2e8f0;">Notes</td>
                        <td style="padding: 8px 0 2px; font-size: 13px; color: #334155; border-top: 1px solid #e2e8f0; line-height: 1.5;">${adminNotes}</td>
                      </tr>` : ""}
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 22px;">
                <tr>
                  <td align="center">
                    <a href="${meetingLink}" target="_blank" style="display: inline-block; background-color: #3D5AFE; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 13px 32px; border-radius: 10px; box-shadow: 0 4px 12px rgba(61, 90, 254, 0.3);">
                      Join Live Interview →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #64748b; text-align: center;">
                You can also view and join this session anytime from your
                <a href="${portalUrl}" style="color: #3D5AFE; font-weight: 600; text-decoration: underline;">Interview Coach</a> dashboard.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 16px 32px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #64748b;">
              © ${new Date().getFullYear()} SKILLEZO AI • The Intelligent Career Platform
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  try {
    const result = await resend.emails.send({
      from: env.EMAIL_FROM || "SKILLEZO <onboarding@resend.dev>",
      to: [to],
      subject: `Live Interview Confirmed: ${targetRole} (${formattedDate})`,
      html,
    });
    if (result.error) {
      console.error("[EmailService] Resend rejected live interview email:", result.error);
      return false;
    }
    return true;
  } catch (error: any) {
    console.error("[EmailService] Failed to send live interview email:", error?.message || error);
    return false;
  }
}
