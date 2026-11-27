import type { AdminIdentity } from "./admin-session";
import { execute } from "./db";

export type AuditInput = {
  identity: AdminIdentity | null;
  action: string;
  entityType: string;
  entityId?: string;
  before?: unknown;
  after?: unknown;
  request?: Request;
};

export async function writeAudit(input: AuditInput): Promise<void> {
  const ipAddress =
    input.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    input.request?.headers.get("x-real-ip") ||
    "";
  const userAgent = input.request?.headers.get("user-agent") ?? "";

  await execute(
    `INSERT INTO admin_audit
      (user_id, username, action, entity_type, entity_id, before_values, after_values,
       ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.identity?.id ?? null,
      input.identity?.name ?? input.identity?.username ?? "",
      input.action.slice(0, 80),
      input.entityType.slice(0, 80),
      (input.entityId ?? "").slice(0, 120),
      input.before === undefined ? null : JSON.stringify(input.before),
      input.after === undefined ? null : JSON.stringify(input.after),
      ipAddress.slice(0, 64),
      userAgent.slice(0, 300),
    ],
  );
}
