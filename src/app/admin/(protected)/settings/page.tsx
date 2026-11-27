import { company } from "@/content/site";
import { adminConfigured } from "@/lib/admin-session";
import { listEnquiries } from "@/lib/mysql-enquiry-store";
import { Panel, StatCard } from "@/components/admin/ui";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { query } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";
import { notificationProviderConfigured, notificationSummary } from "@/lib/notifications";
import { updateCompanySettingsAction } from "../../settings-actions";
import { AdminModal } from "@/components/admin/modal";

export const metadata = { title: "Settings — Administration" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const identity = await requireAdmin();
  requirePermission(identity, "settings.manage");
  const flags = await searchParams;
  const records = await listEnquiries();
  const settingRows = await query<
    Array<RowDataPacket & { k: string; v: string | null; verified: number | boolean }>
  >(
    "SELECT k, v, verified FROM company_settings",
  );
  const settingMap = new Map(settingRows.map((row) => [row.k, row.v ?? ""]));
  const verifiedMap = new Map(settingRows.map((row) => [row.k, Boolean(row.verified)]));
  const value = (key: string, fallback: string) => settingMap.get(key) ?? fallback;
  const verified = (key: string, fallback: boolean) => verifiedMap.get(key) ?? fallback;
  const details = [
    { label: "Legal name", value: value("legal_name", company.legalName), verified: verified("legal_name", true) },
    { label: "Address", value: value("address", company.addressLine), verified: verified("address", company.addressVerified) },
    { label: "Telephone", value: value("phone", company.phone), verified: verified("phone", company.phoneVerified) },
    { label: "Email", value: value("email", company.email), verified: verified("email", company.emailVerified) },
    { label: "Office hours", value: value("hours", company.hours), verified: verified("hours", company.hoursVerified) },
    { label: "Registration", value: value("registration", company.registration), verified: verified("registration", company.registrationVerified) },
    { label: "Website", value: value("website", "https://ecohealth.rw"), verified: verified("website", true) },
  ];
  const pending = details.filter((detail) => !detail.verified).length;
  const notifications = await notificationSummary();
  const providerConfigured = await notificationProviderConfigured();

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Settings</h1>
          <p className="adm__sub">
            Company details shown across the public site, plus the state of the administration
            gate and enquiry storage.
          </p>
        </div>
      </header>

      {flags.saved ? (
        <p className="note" style={{ marginTop: 0, marginBottom: 14 }} role="status">
          Company settings saved and published to the public site.
        </p>
      ) : null}
      {flags.error === "details" ? (
        <p className="note" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Check the company details and website URL, then try saving again.
        </p>
      ) : null}

      <div className="adm-stats">
        <StatCard label="Unverified details" value={pending} note="Still placeholders" />
        <StatCard label="Stored requests" value={records.length} note="MySQL database" />
        <StatCard
          label="Admin password"
          value={adminConfigured() ? "Set" : "Missing"}
          note={adminConfigured() ? "Read from .env.local" : "Portal is locked"}
        />
        <StatCard label="Session length" value="8 hours" note="Cookie, HTTP-only" />
      </div>

      <div className="adm-grid adm-grid--2">
        <Panel title="Company details" aside={`${details.length - pending} of ${details.length} verified`}>
          <div className="adm-kv">
            {details.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>
                  {detail.value}
                  <span
                    className={`adm-badge adm-badge--${detail.verified ? "won" : "reviewing"}`}
                    style={{ marginLeft: 10 }}
                  >
                    {detail.verified ? "Confirmed" : "Placeholder"}
                  </span>
                </dd>
              </div>
            ))}
          </div>
        </Panel>

        <div style={{ display: "grid", gap: 14 }}>
          <Panel title="Administration access">
            <p className="adm-muted" style={{ fontSize: "0.85rem", lineHeight: 1.6, margin: 0 }}>
              Named accounts use role-based server authorization. Sessions are opaque,
              HTTP-only, expire after eight hours and are revoked on password or account changes.
              The environment password bootstraps a super administrator when needed.
            </p>
          </Panel>

          <Panel title="Data storage">
            <p className="adm-muted" style={{ fontSize: "0.85rem", lineHeight: 1.6, margin: 0 }}>
              Requests, customers and client-visible updates are stored in MySQL/MariaDB. The
              connection is configured with <code>MYSQL_HOST</code>, <code>MYSQL_PORT</code>,
              {" "}
              <code>MYSQL_USER</code>, <code>MYSQL_PASSWORD</code> and{" "}
              <code>MYSQL_DATABASE</code> in <code>.env.local</code>. Schema changes are applied
              on first connection and mirrored in <code>db/schema.sql</code>.
            </p>
          </Panel>
        </div>
      </div>

      <div className="adm-grid adm-grid--2" style={{ marginTop: 14 }}>
        <Panel title="Editable company information" aside="Published when saved">
          <AdminModal triggerLabel="Edit company information" title="Update company settings" description="Saved details are published across the public site.">
          <form action={updateCompanySettingsAction} className="adm-form">
            <label htmlFor="legalName">Legal name</label>
            <input
              id="legalName"
              name="legalName"
              className="adm-input"
              defaultValue={value("legal_name", company.legalName)}
              maxLength={160}
            />
            <label htmlFor="address">Public address</label>
            <input
              id="address"
              name="address"
              className="adm-input"
              defaultValue={value("address", company.addressLine)}
              maxLength={300}
            />
            <label htmlFor="phone">Telephone</label>
            <input
              id="phone"
              name="phone"
              className="adm-input"
              defaultValue={value("phone", company.phone)}
              maxLength={40}
            />
            <label htmlFor="email">Business email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="adm-input"
              defaultValue={value("email", company.email)}
              maxLength={190}
            />
            <label htmlFor="hours">Business hours</label>
            <input
              id="hours"
              name="hours"
              className="adm-input"
              defaultValue={value("hours", company.hours)}
              maxLength={200}
            />
            <label htmlFor="registration">Registration number</label>
            <input
              id="registration"
              name="registration"
              className="adm-input"
              defaultValue={value("registration", company.registration)}
              maxLength={160}
            />
            <label htmlFor="website">Website URL</label>
            <input
              id="website"
              name="website"
              type="url"
              className="adm-input"
              defaultValue={value("website", "https://ecohealth.rw")}
              maxLength={300}
            />
            <button type="submit" className="adm-btn adm-btn--primary">
              Save company settings
            </button>
          </form>
          </AdminModal>
        </Panel>

        <Panel title="Notification integration" aside={providerConfigured ? "Configured" : "Not configured"}>
          <p className="adm-muted" style={{ fontSize: "0.85rem", lineHeight: 1.6 }}>
            Pending: {notifications.pending} · Sent: {notifications.sent} · Failed: {notifications.failed}
          </p>
          {providerConfigured ? (
            <p className="adm-muted" style={{ fontSize: "0.85rem", lineHeight: 1.6 }}>
              SMTP variables are configured, but a production sender still requires verified templates,
              delivery acceptance handling and retry processing.
            </p>
          ) : (
            <p className="adm-muted" style={{ fontSize: "0.85rem", lineHeight: 1.6 }}>
              Configure <code>SMTP_HOST</code>, <code>SMTP_PORT</code>, <code>SMTP_USER</code>,
              {" "}<code>SMTP_PASSWORD</code>, <code>SMTP_FROM</code> and a verified sending domain.
              Notifications are queued in the database until delivery is implemented.
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}
