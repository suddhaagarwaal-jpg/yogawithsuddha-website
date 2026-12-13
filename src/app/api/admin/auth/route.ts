import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  authenticateAdminRole,
  createAdminSessionToken,
  getAdminSession,
  isAdminPasswordConfigured,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: session.authenticated,
    role: session.role,
    configured: isAdminPasswordConfigured(),
  });
}

export async function POST(request: Request) {
  try {
    if (!isAdminPasswordConfigured()) {
      return NextResponse.json(
        {
          error:
            "Administrator password is not configured on the server. Set ADMIN_PASSWORD in your environment variables.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as { password?: string };
    const role = body.password ? authenticateAdminRole(body.password) : null;
    if (!role) {
      return NextResponse.json(
        { error: "Invalid administrator password." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken(role);
    const res = NextResponse.json({ authenticated: true, role });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: "/",
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false, role: null });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
  });
  return res;
}
