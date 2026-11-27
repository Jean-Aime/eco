import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2/promise";

import { ensureSchema, execute, getPool, query } from "./db";

export const ADMIN_COOKIE = "eh_admin";
export const SESSION_MAX_AGE = 60 * 60 * 8;
export const DEFAULT_ADMIN_USERNAME = "admin";
export const DEFAULT_ADMIN_PASSWORD = "ecohealth2026";

export type AdminRole =
  | "super_admin"
  | "operations_manager"
  | "training_manager"
  | "rental_manager"
  | "content_manager"
  | "staff";

export type AdminPermission =
  | "dashboard.read"
  | "enquiries.manage"
  | "customers.manage"
  | "catalogue.manage"
  | "training.manage"
  | "rental.manage"
  | "content.manage"
  | "settings.manage"
  | "accounts.manage"
  | "audit.read";

export type AdminIdentity = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: AdminRole;
};

const rolePermissions: Record<AdminRole, readonly AdminPermission[]> = {
  super_admin: [
    "dashboard.read",
    "enquiries.manage",
    "customers.manage",
    "catalogue.manage",
    "training.manage",
    "rental.manage",
    "content.manage",
    "settings.manage",
    "accounts.manage",
    "audit.read",
  ],
  operations_manager: [
    "dashboard.read",
    "enquiries.manage",
    "customers.manage",
    "catalogue.manage",
  ],
  training_manager: ["dashboard.read", "training.manage", "enquiries.manage", "customers.manage"],
  rental_manager: ["dashboard.read", "rental.manage", "enquiries.manage", "customers.manage"],
  content_manager: ["dashboard.read", "content.manage", "catalogue.manage"],
  staff: ["dashboard.read"],
};

type UserRow = RowDataPacket & {
  id: number;
  username: string;
  password_hash: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  failed_login_attempts: number;
  locked_until: Date | string | null;
};

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function demoLoginEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME;
}

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD) || demoLoginEnabled();
}

export function tokenFor(password: string): string {
  return sha256(password);
}

export function hasPermission(identity: AdminIdentity, permission: AdminPermission): boolean {
  return rolePermissions[identity.role]?.includes(permission) ?? false;
}

export function requirePermission(
  identity: AdminIdentity,
  permission: AdminPermission,
): void {
  if (!hasPermission(identity, permission)) {
    throw new Error("Forbidden");
  }
}

async function recordLoginAttempt(
  username: string,
  success: boolean,
  ipAddress: string,
  userAgent: string,
): Promise<void> {
  await execute(
    `INSERT INTO login_attempts (username, success, ip_address, user_agent)
     VALUES (?, ?, ?, ?)`,
    [username.slice(0, 60), success ? 1 : 0, ipAddress.slice(0, 64), userAgent.slice(0, 300)],
  );
}

export async function authenticateAdmin(input: {
  username: string;
  password: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<
  | { ok: true; identity: AdminIdentity }
  | { ok: false; reason: "invalid" | "locked" | "inactive" }
> {
  await ensureSchema();
  const username = input.username.trim().slice(0, 60);
  const ipAddress = input.ipAddress ?? "";
  const userAgent = input.userAgent ?? "";

  const rows = await query<UserRow[]>(
    `SELECT id, username, password_hash, full_name, email, role, status,
            failed_login_attempts, locked_until
     FROM users WHERE username = ? LIMIT 1`,
    [username],
  );
  const row = rows[0];

  if (!row || row.status !== "active") {
    await recordLoginAttempt(username, false, ipAddress, userAgent);
    return { ok: false, reason: row ? "inactive" : "invalid" };
  }

  if (row.locked_until) {
    const lockedUntil =
      row.locked_until instanceof Date ? row.locked_until : new Date(row.locked_until);
    if (lockedUntil.getTime() > Date.now()) {
      await recordLoginAttempt(username, false, ipAddress, userAgent);
      return { ok: false, reason: "locked" };
    }
  }

  const valid = bcrypt.compareSync(input.password, row.password_hash);
  if (!valid) {
    const attempts = Number(row.failed_login_attempts ?? 0) + 1;
    if (attempts >= 5) {
      await execute(
        `UPDATE users
         SET failed_login_attempts = ?, locked_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
         WHERE id = ?`,
        [attempts, row.id],
      );
    } else {
      await execute("UPDATE users SET failed_login_attempts = ? WHERE id = ?", [attempts, row.id]);
    }
    await recordLoginAttempt(username, false, ipAddress, userAgent);
    return { ok: false, reason: attempts >= 5 ? "locked" : "invalid" };
  }

  await execute(
    `UPDATE users
     SET failed_login_attempts = 0, locked_until = NULL, last_login_at = NOW(), updated_at = NOW()
     WHERE id = ?`,
    [row.id],
  );
  await recordLoginAttempt(username, true, ipAddress, userAgent);

  const role = (
    [
      "super_admin",
      "operations_manager",
      "training_manager",
      "rental_manager",
      "content_manager",
      "staff",
    ] as readonly string[]
  ).includes(row.role)
    ? (row.role as AdminRole)
    : "staff";

  return {
    ok: true,
    identity: {
      id: row.id,
      username: row.username,
      name: row.full_name || row.username,
      email: row.email || "",
      role,
    },
  };
}

export async function passwordMatches(password: string, username: string): Promise<boolean> {
  const result = await authenticateAdmin({ username, password });
  return result.ok;
}

export async function createAdminSession(input: {
  identity: AdminIdentity;
  ipAddress?: string;
  userAgent?: string;
}): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await execute(
    `INSERT INTO admin_sessions
      (token_hash, user_id, expires_at, ip_address, user_agent)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 8 HOUR), ?, ?)`,
    [
      sha256(token),
      input.identity.id,
      (input.ipAddress ?? "").slice(0, 64),
      (input.userAgent ?? "").slice(0, 300),
    ],
  );
  return token;
}

export async function revokeAdminSession(token: string): Promise<void> {
  if (!token) return;
  await execute(
    "UPDATE admin_sessions SET revoked_at = NOW() WHERE token_hash = ?",
    [sha256(token)],
  );
}

export async function currentAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  try {
    await ensureSchema();
    const rows = await query<UserRow[]>(
      `SELECT u.id, u.username, u.password_hash, u.full_name, u.email, u.role, u.status,
              u.failed_login_attempts, u.locked_until
       FROM admin_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > NOW()
       LIMIT 1`,
      [sha256(token)],
    );
    const row = rows[0];
    if (!row || row.status !== "active") return null;

    await execute(
      "UPDATE admin_sessions SET last_seen_at = NOW() WHERE token_hash = ?",
      [sha256(token)],
    );

    const role = (
      [
        "super_admin",
        "operations_manager",
        "training_manager",
        "rental_manager",
        "content_manager",
        "staff",
      ] as readonly string[]
    ).includes(row.role)
      ? (row.role as AdminRole)
      : "staff";

    return {
      id: row.id,
      username: row.username,
      name: row.full_name || row.username,
      email: row.email || "",
      role,
    };
  } catch (error) {
    console.error("admin-session: session lookup failed", error);
    return null;
  }
}

export async function isAdmin(): Promise<boolean> {
  return (await currentAdmin()) !== null;
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const identity = await currentAdmin();
  if (!identity) redirect("/admin/login");
  return identity;
}

