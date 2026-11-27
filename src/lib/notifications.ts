import type { RowDataPacket } from "mysql2/promise";
import { execute, query } from "./db";

export type NotificationInput = {
  recipientType: "customer" | "staff";
  recipient: string;
  subject: string;
  body: string;
};

export async function enqueueNotification(input: NotificationInput): Promise<number> {
  const result = await execute(
    `INSERT INTO notifications
      (recipient_type, recipient, subject, body, channel, status)
     VALUES (?, ?, ?, ?, 'email', 'pending')`,
    [
      input.recipientType,
      input.recipient.trim().slice(0, 190),
      input.subject.trim().slice(0, 240),
      input.body.trim().slice(0, 10000),
    ],
  );
  return result.insertId;
}

export async function notificationProviderConfigured(): Promise<boolean> {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD &&
      process.env.SMTP_FROM,
  );
}

export async function notificationSummary(): Promise<{
  pending: number;
  sent: number;
  failed: number;
}> {
  const rows = await query<Array<RowDataPacket & { status: string; count: number }>>(
    `SELECT status, COUNT(*) AS count FROM notifications GROUP BY status`,
  );
  const map = new Map(rows.map((row) => [row.status, Number(row.count)]));
  return {
    pending: map.get("pending") ?? 0,
    sent: map.get("sent") ?? 0,
    failed: map.get("failed") ?? 0,
  };
}
