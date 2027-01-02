import nodemailer from "nodemailer";
import { BRAND_CONTACT } from "@/data/site-content";

/**
 * Email alert for new website enquiries / discovery-call requests.
 *
 * Configured purely through environment variables (set on Hostinger):
 *   SMTP_HOST        e.g. smtp.hostinger.com
 *   SMTP_PORT        465 (SSL) or 587 (STARTTLS); defaults to 465
 *   SMTP_USER        mailbox address used to send, e.g. hello@yogawithsuddha.com
 *   SMTP_PASS        that mailbox's password
 *   ALERT_EMAIL_TO   where alerts go; defaults to the public contact email
 *   ALERT_EMAIL_FROM sender shown on the alert; defaults to SMTP_USER
 *
 * If SMTP_HOST is not set, alerts are skipped and reported as not delivered,
 * so callers can avoid telling a visitor "success" when nothing was saved.
 * This function never throws.
 */
export interface AlertResult {
  delivered: boolean;
  reason?: "not-configured" | "send-failed";
}

function alertConfig() {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  return {
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
    from:
      process.env.ALERT_EMAIL_FROM?.trim() ||
      user ||
      `website@yogawithsuddha.com`,
    to: process.env.ALERT_EMAIL_TO?.trim() || BRAND_CONTACT.email,
  };
}

export function isEnquiryAlertConfigured(): boolean {
  return alertConfig() !== null;
}

export async function sendEnquiryAlert(input: {
  subject: string;
  lines: Array<[string, string | null | undefined]>;
  replyTo?: string;
  /** True when the database save failed, so this email is the only copy. */
  databaseSaveFailed?: boolean;
}): Promise<AlertResult> {
  const config = alertConfig();
  if (!config) {
    console.warn(
      "Enquiry alert skipped: SMTP_HOST is not configured on the server."
    );
    return { delivered: false, reason: "not-configured" };
  }

  const bodyLines = input.lines
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([label, value]) => `${label}: ${value}`);

  const text = [
    input.databaseSaveFailed
      ? "WARNING: The website database could not save this submission. This email is the ONLY copy — please reply to the person directly."
      : "A new submission just came in on yogawithsuddha.com. It is also saved in the website admin dashboard.",
    "",
    ...bodyLines,
    "",
    "— Yoga with Suddha website",
  ].join("\n");

  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    await transporter.sendMail({
      from: config.from,
      to: config.to,
      replyTo: input.replyTo,
      subject: input.databaseSaveFailed
        ? `[ACTION NEEDED] ${input.subject}`
        : input.subject,
      text,
    });
    return { delivered: true };
  } catch (error) {
    console.error("Enquiry alert email failed:", error);
    return { delivered: false, reason: "send-failed" };
  }
}
