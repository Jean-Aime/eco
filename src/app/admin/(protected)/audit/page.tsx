import type { RowDataPacket } from "mysql2/promise";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { query } from "@/lib/db";
import { Empty, Panel } from "@/components/admin/ui";

export const metadata = { title: "Audit log — Administration" };

type AuditRow = RowDataPacket & {
  id: number;
  username: string;
  action: string;
  entity_type: string;
  entity_id: string;
  ip_address: string;
  created_at: Date | string;
};

function formatDate(value: Date | string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string }>;
}) {
  const identity = await requireAdmin();
  requirePermission(identity, "audit.read");
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const action = (params.action ?? "").trim();

  const conditions: string[] = [];
  const values: unknown[] = [];
  if (q) {
    conditions.push("(username LIKE ? OR entity_type LIKE ? OR entity_id LIKE ? OR action LIKE ?)");
    for (let i = 0; i < 4; i += 1) values.push(`%${q}%`);
  }
  if (action) {
    conditions.push("action = ?");
    values.push(action);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const rows = await query<AuditRow[]>(
    `SELECT id, username, action, entity_type, entity_id, ip_address, created_at
     FROM admin_audit ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT 250`,
    values,
  );

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Audit log</h1>
          <p className="adm__sub">
            Protected administrative activity recorded by named staff accounts.
          </p>
        </div>
        <form action="/admin/audit" method="get" className="adm__actions">
          <input
            className="adm-input"
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search operator or record"
          />
        </form>
      </header>

      <Panel title="Recent activity" aside={`${rows.length} entries`}>
        {rows.length === 0 ? (
          <Empty title="No matching audit entries">
            Administrative actions appear here after they are performed.
          </Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Operator</th>
                  <th>Action</th>
                  <th>Record</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>{formatDate(row.created_at)}</td>
                    <td>{row.username || "Unknown"}</td>
                    <td>{row.action}</td>
                    <td>
                      {row.entity_type}
                      {row.entity_id ? ` · ${row.entity_id}` : ""}
                    </td>
                    <td className="adm-muted">{row.ip_address || "Internal"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
