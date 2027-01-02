import nodemailer from "nodemailer";
import { BRAND_CONTACT } from "@/data/site-content";

export interface AlertResult {
  delivered: boolean;
  reason?: "not-configured" | "send-failed";
}

function alertConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  if (!host && !brevoApiKey) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  return {
    host,
    brevoApiKey,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
    from: process.env.ALERT_EMAIL_FROM?.trim() || user || `website@yogawithsuddha.com`,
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
  databaseSaveFailed?: boolean;
}): Promise<AlertResult> {
  const config = alertConfig();
  if (!config) return { delivered: false, reason: "not-configured" };
  const bodyLines = input.lines.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  const text = [input.databaseSaveFailed ? "WARNING: The website database could not save this submission. This email is the ONLY copy — please reply to the person directly." : "A new submission just came in on yogawithsuddha.com. It is also saved in the website admin dashboard.", "", ...bodyLines, "", "— Yoga with Suddha website"].join("\n");
  const subject = input.databaseSaveFailed ? `[ACTION NEEDED] ${input.subject}` : input.subject;
  try {
    if (config.brevoApiKey) {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": config.brevoApiKey, "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ sender: { email: config.from, name: "Yoga with Suddha website" }, to: [{ email: config.to }], replyTo: input.replyTo ? { email: input.replyTo } : undefined, subject, textContent: text }) });
      if (!response.ok) { console.error("Enquiry alert email failed:", response.status, await response.text()); return { delivered: false, reason: "send-failed" }; }
      return { delivered: true };
    }
    const transporter = nodemailer.createTransport({ host: config.host, port: config.port, secure: config.secure, auth: config.auth, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
    await transporter.sendMail({ from: config.from, to: config.to, replyTo: input.replyTo, subject, text });
    return { delivered: true };
  } catch (error) { console.error("Enquiry alert email failed:", error); return { delivered: false, reason: "send-failed" }; }
}
