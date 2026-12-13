import crypto from "crypto";
import { cookies } from "next/headers";

const ADMIN_COOKIE_NAME = "yws_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

export type AdminSessionRole = "SUPER_ADMIN" | "STAFF";

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.RAZORPAY_KEY_SECRET ||
    "yws-local-dev-admin-session-secret-change-in-prod"
  );
}

export function getConfiguredAdminPassword(): string | null {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  return pw && pw.length > 0 ? pw : null;
}

export function getConfiguredStaffPassword(): string | null {
  const pw = process.env.ADMIN_STAFF_PASSWORD?.trim();
  return pw && pw.length > 0 ? pw : null;
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(getConfiguredAdminPassword() || getConfiguredStaffPassword());
}

function safeEqual(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr, "utf8");
  const b = Buffer.from(bStr, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function authenticateAdminRole(
  candidate: string
): AdminSessionRole | null {
  const adminPw = getConfiguredAdminPassword();
  if (adminPw && safeEqual(candidate, adminPw)) {
    return "SUPER_ADMIN";
  }
  const staffPw = getConfiguredStaffPassword();
  if (staffPw && safeEqual(candidate, staffPw)) {
    return "STAFF";
  }
  return null;
}

export function createAdminSessionToken(
  role: AdminSessionRole = "SUPER_ADMIN"
): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `${role}.${exp}`;
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): {
  authenticated: boolean;
  role: AdminSessionRole | null;
} {
  if (!token) return { authenticated: false, role: null };
  const parts = token.split(".");
  if (parts.length !== 3) return { authenticated: false, role: null };
  const [role, expStr, providedSig] = parts;
  if (role !== "SUPER_ADMIN" && role !== "STAFF") {
    return { authenticated: false, role: null };
  }
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return { authenticated: false, role: null };
  }
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${role}.${expStr}`)
    .digest("hex");
  if (!safeEqual(expectedSig, providedSig)) {
    return { authenticated: false, role: null };
  }
  return { authenticated: true, role };
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  role: AdminSessionRole | null;
}> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const { authenticated } = await getAdminSession();
  return authenticated;
}

export { ADMIN_COOKIE_NAME, SESSION_MAX_AGE_SECONDS };
