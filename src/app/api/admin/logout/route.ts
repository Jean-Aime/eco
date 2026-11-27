import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, currentAdmin, revokeAdminSession } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";

export async function POST(request: Request) {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value ?? "";
  const identity = await currentAdmin();
  if (identity) {
    await writeAudit({
      identity,
      action: "logout",
      entityType: "session",
      entityId: String(identity.id),
      request,
    });
  }
  await revokeAdminSession(token);
  jar.delete(ADMIN_COOKIE);
  return NextResponse.redirect(new URL("/admin/login", request.url), { status: 303 });
}
