"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, requirePermission, type AdminRole } from "@/lib/admin-session";
import { execute, query } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";
import { writeAudit } from "@/lib/audit";

const roles: readonly AdminRole[] = [
  "super_admin",
  "operations_manager",
  "training_manager",
  "rental_manager",
  "content_manager",
  "staff",
];

export async function createAccountAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "accounts.manage");

  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const role = String(formData.get("role") ?? "staff");
  const password = String(formData.get("password") ?? "");

  if (!/^[a-z0-9._-]{3,60}$/.test(username) || !fullName || password.length < 12) {
    redirect("/admin/accounts?error=details");
  }
  if (!roles.includes(role as AdminRole)) {
    redirect("/admin/accounts?error=details");
  }

  try {
    const result = await execute(
      `INSERT INTO users
        (username, password_hash, full_name, email, role, status, password_changed_at)
       VALUES (?, ?, ?, ?, ?, 'active', NOW())`,
      [username, bcrypt.hashSync(password, 12), fullName.slice(0, 120), email.slice(0, 190), role],
    );
    await writeAudit({
      identity,
      action: "account.created",
      entityType: "account",
      entityId: String(result.insertId),
      after: { username, fullName, email, role, status: "active" },
    });
  } catch (error) {
    if ((error as { code?: string })?.code === "ER_DUP_ENTRY") {
      redirect("/admin/accounts?error=duplicate");
    }
    throw error;
  }

  revalidatePath("/admin/accounts");
  redirect("/admin/accounts?saved=1");
}

export async function updateAccountAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "accounts.manage");

  const id = Number(formData.get("id") ?? 0);
  const role = String(formData.get("role") ?? "");
  if (!id || !roles.includes(role as AdminRole)) return;

  await execute("UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?", [role, id]);
  await writeAudit({
    identity,
    action: "account.role_changed",
    entityType: "account",
    entityId: String(id),
    after: { role },
  });
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts?saved=1");
}

export async function resetAccountPasswordAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "accounts.manage");

  const id = Number(formData.get("id") ?? 0);
  const password = String(formData.get("password") ?? "");
  if (!id || password.length < 12) return;

  await execute(
    `UPDATE users
     SET password_hash = ?, password_changed_at = NOW(), failed_login_attempts = 0,
         locked_until = NULL, updated_at = NOW()
     WHERE id = ?`,
    [bcrypt.hashSync(password, 12), id],
  );
  await execute("UPDATE admin_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL", [id]);
  await writeAudit({
    identity,
    action: "account.password_reset",
    entityType: "account",
    entityId: String(id),
  });
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts?saved=1");
}

export async function setAccountStatusAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "accounts.manage");

  const id = Number(formData.get("id") ?? 0);
  const status = String(formData.get("status") ?? "");
  if (!id || !["active", "inactive"].includes(status)) return;

  await execute("UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?", [status, id]);
  if (status === "inactive") {
    await execute("UPDATE admin_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL", [id]);
  }
  await writeAudit({
    identity,
    action: "account.status_changed",
    entityType: "account",
    entityId: String(id),
    after: { status },
  });
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts?saved=1");
}

export async function changeOwnPasswordAction(formData: FormData) {
  const identity = await requireAdmin();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (newPassword.length < 12 || newPassword !== confirmation) {
    redirect("/admin/accounts?error=details");
  }

  const rows = await query<Array<RowDataPacket & { password_hash: string }>>(
    "SELECT password_hash FROM users WHERE id = ? LIMIT 1",
    [identity.id],
  );
  if (!rows[0] || !bcrypt.compareSync(currentPassword, rows[0].password_hash)) {
    redirect("/admin/accounts?error=details");
  }

  await execute(
    `UPDATE users
     SET password_hash = ?, password_changed_at = NOW(), updated_at = NOW(),
         failed_login_attempts = 0, locked_until = NULL
     WHERE id = ?`,
    [bcrypt.hashSync(newPassword, 12), identity.id],
  );
  await execute(
    "UPDATE admin_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL",
    [identity.id],
  );
  await writeAudit({
    identity,
    action: "account.password_changed",
    entityType: "account",
    entityId: String(identity.id),
  });
  revalidatePath("/admin/accounts");
  redirect("/admin/login");
}
