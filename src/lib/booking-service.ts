import crypto from "crypto";
import Razorpay from "razorpay";
import { z } from "zod";
import { type ProgramItem } from "@/data/site-content";
import type { SupportedCurrency } from "@/lib/currencies";

export const createOrderSchema = z.object({
  programSlug: z.string().min(1).max(100),
  currency: z.enum(["USD", "GBP", "AUD", "AED", "INR"]),
  marketCode: z.enum(["USA", "UK", "AUSTRALIA", "UAE", "INDIA"]).optional(),
  fullName: z.string().trim().min(2, "Please enter your full name").max(140),
  email: z.string().trim().email("Please enter a valid email address").max(191),
  country: z.string().trim().min(2, "Please select your country").max(80),
  whatsappCode: z
    .string()
    .trim()
    .regex(/^\+\d{1,4}$/, "Please enter a valid country dial code"),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9\s\-()]{6,20}$/, "Please enter a valid WhatsApp number"),
  preferredTime: z
    .string()
    .trim()
    .min(2, "Please choose a preferred session time")
    .max(120),
  clientTimezone: z.string().trim().min(2).max(80),
  preferredStartDate: z.string().trim().max(40).optional(),
  message: z.string().trim().max(1500).optional(),
});

export const verifyPaymentSchema = z.object({
  bookingId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  previewMode: z.boolean().optional(),
});

export const paymentFailedSchema = z.object({
  bookingId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  reason: z.string().max(255).optional(),
});

export interface PreviewBookingRecord {
  bookingId: string;
  bookingReference: string;
  customerName: string;
  email: string;
  country: string;
  whatsappFull: string;
  programSlug: string;
  programName: string;
  preferredTime: string;
  clientTimezone: string;
  currency: SupportedCurrency;
  originalAmountMinor?: number;
  trialCreditMinor?: number;
  trialBookingId?: string | null;
  amountMinor: number;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: "PENDING" | "CONFIRMED" | "FAILED";
  verifiedAt?: string;
}

const globalForPreview = globalThis as unknown as {
  previewBookings: Map<string, PreviewBookingRecord> | undefined;
};

const previewBookings =
  globalForPreview.previewBookings ?? new Map<string, PreviewBookingRecord>();

if (process.env.NODE_ENV !== "production") {
  globalForPreview.previewBookings = previewBookings;
}

export function getPreviewStore() {
  return previewBookings;
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
  );
}

export function getRazorpayClient(): Razorpay | null {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function generateBookingReference(): string {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `YWS-${datePart}-${rand}`;
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret: string;
}): boolean {
  const expected = crypto
    .createHmac("sha256", params.secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(params.signature, "utf8");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

import { getProgramsWithOverrides } from "@/lib/platform-store";

export async function getActivePrograms(): Promise<ProgramItem[]> {
  return getProgramsWithOverrides();
}
