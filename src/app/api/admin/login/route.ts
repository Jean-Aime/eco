import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authenticateAdmin, createAdminSession } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const username = String(form?.get("username") ?? "").trim();
  const password = String(form?.get("password") ?? "");

  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "";
  const userAgent = request.headers.get("user-agent") ?? "";
  const result = await authenticateAdmin({ username, password, ipAddress, userAgent });

  if (!result.ok) {
    const message =
      result.reason === "locked"
        ? "Too many failed attempts. Try again later."
        : result.reason === "inactive"
          ? "This account is not active."
          : "That username or password is not correct.";
    return NextResponse.json(
      { error: message },
      { status: result.reason === "locked" ? 429 : 401 },
    );
  }

  const token = await createAdminSession({
    identity: result.identity,
    ipAddress,
    userAgent,
  });
  await writeAudit({
    identity: result.identity,
    action: "login",
    entityType: "session",
    entityId: String(result.identity.id),
    request,
  });

  const jar = await cookies();
  jar.set("eh_admin", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
    secure: process.env.NODE_ENV === "production",
  });

  return NextResponse.json({ ok: true });
}