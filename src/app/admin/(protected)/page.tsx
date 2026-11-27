import Link from "next/link";
import { getAnalytics, serviceLabel } from "@/lib/analytics";
import { BarList, Empty, Panel, StatCard, StatusBadge, TrendChart } from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import { seedDemoWorkspaceAction } from "@/app/admin/demo-actions";
import { hasPermission, requireAdmin } from "@/lib/admin-session";
import { isDemoWorkspaceSeeded } from "@/lib/demo-workspace";

export const metadata = { title: "Dashboard — Administration" };

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const identity = await requireAdmin();
  const [analytics, demoSeeded, params] = await Promise.all([
    getAnalytics(14),
    isDemoWorkspaceSeeded(),
    searchParams,
  ]);
  const canSeedDemoData = hasPermission(identity, "settings.manage");
  const demoNotice =
    params.demo === "loaded"
      ? "Sample customers and enquiries were added. They are clearly marked as demo data."
      : params.demo === "already"
        ? "The sample workspace was already loaded; no records were changed."
        : "";
  const {
    total,
    newCount,
    last7,
    last30,
    last7Change,
    open,
    accepted,
    completed,
    closed,
    conversion,
    byService,
    byStatus,
    series,
    recent,
  } = analytics;

  const changeNote =
    last7Change === 0
      ? "Level with the previous week"
      : `${last7Change > 0 ? "+" : ""}${last7Change}% on the previous week`;

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Dashboard</h1>
          <p className="adm__sub">
            Figures use records stored on this server. Sample requests are clearly marked as demo
            data and are included in these counts.
          </p>
        </div>
        <div className="adm__actions">
          <Link href="/" className="adm-btn adm-btn--quiet">
            View site
          </Link>
          <Link href="/admin/enquiries" className="adm-btn adm-btn--primary">
            Open enquiries
          </Link>
        </div>
      </header>

      <div className="adm-stats">
        <StatCard label="Total enquiries" value={total} note="All time" />
        <StatCard label="New" value={newCount} note="Not reviewed yet" />
        <StatCard
          label="Last 7 days"
          value={last7}
          note={total === 0 ? "Nothing received yet" : changeNote}
          tone={last7Change >= 0 ? "up" : "down"}
        />
        <StatCard label="Open" value={open} note="Awaiting a decision or reply" />
        <StatCard label="Accepted" value={accepted} note={`${conversion}% of all enquiries`} />
        <StatCard label="Completed" value={completed} note="Accepted work completed" />
        <StatCard label="Closed" value={closed} note="Closed records" />
        <StatCard label="Last 30 days" value={last30} note="Rolling thirty-day period" />
      </div>

      <div className="adm-grid adm-grid--2">
        <Panel title="Enquiry volume" aside="Last 14 days">
          <TrendChart data={series} />
        </Panel>
        <Panel
          title="By service area"
          aside={byService.length > 0 ? `${byService.length} active` : undefined}
        >
          <BarList
            items={byService}
            empty="No enquiries yet. Submit one through the public site and it will appear here within seconds."
          />
        </Panel>
      </div>

      <div className="adm-grid adm-grid--2">
        <Panel title="Recent enquiries" link={{ href: "/admin/enquiries", label: "All enquiries" }}>
          {recent.length === 0 ? (
            <Empty title="Nothing received yet">
              Every enquiry submitted through the public forms is listed here with its reference,
              service area and status.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Service</th>
                    <th>Received</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((record) => (
                    <tr key={record.reference}>
                      <td>
                        <Link href={`/admin/enquiries/${record.reference}`} className="adm-ref">
                          {record.reference}
                        </Link>
                      </td>
                      <td>{serviceLabel(record.service)}</td>
                      <td>{formatDate(record.receivedAt)}</td>
                      <td>
                        <StatusBadge status={record.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Pipeline" aside="By status">
          <BarList
            items={byStatus}
            tone="status"
            empty="Statuses appear once an enquiry has been received."
          />
        </Panel>
      </div>

      <Panel
        title={demoSeeded ? "Demo workspace data" : "Try the admin workflow"}
        aside={demoSeeded ? "Loaded once" : "Optional · one-time"}
      >
        {demoNotice ? (
          <p className="adm-muted" role="status" style={{ marginTop: 0 }}>
            {demoNotice}
          </p>
        ) : null}
        {demoSeeded ? (
          <p className="adm-muted" style={{ margin: 0, lineHeight: 1.6 }}>
            Ten fictional customer/enquiry examples are available in the dashboard, inbox and
            customer records, with varied stages and two sample tracking updates. Each record is
            marked DEMO. No existing records, catalogue items, company settings or admin accounts
            were changed.
          </p>
        ) : (
          <>
            <p className="adm-muted" style={{ margin: "0 0 14px", lineHeight: 1.6 }}>
              Add ten fictional customer and enquiry examples to explore the workflow. The seed is
              one-time and non-destructive; existing records are left untouched. Services, courses,
              vehicles and insight content already use their existing public-page data sources.
            </p>
            {canSeedDemoData ? (
              <AdminModal
                triggerLabel="Load sample data"
                title="Load demo workspace data"
                description="This adds fictional records for learning and layout testing. It does not create admin users or overwrite existing data."
                triggerClassName="adm-btn adm-btn--primary"
              >
                <form action={seedDemoWorkspaceAction} className="adm-form">
                  <p className="adm-muted" style={{ margin: 0, lineHeight: 1.6 }}>
                    This will create ten clearly labeled demo contacts and enquiries with varied
                    statuses, activity history, and two sample client-visible tracking updates.
                    The contacts use reserved non-deliverable email addresses. The entries count
                    toward dashboard analytics and can be edited or deleted like other records.
                  </p>
                  <button type="submit" className="adm-btn adm-btn--primary">
                    Add demo records
                  </button>
                </form>
              </AdminModal>
            ) : (
              <p className="adm-muted" style={{ margin: 0 }}>
                Ask an administrator with settings permissions to load demo records.
              </p>
            )}
          </>
        )}
      </Panel>

      <Panel title="Manage" aside="Everything in the portal">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <Link href="/admin/enquiries" className="adm-btn adm-btn--quiet">
            Enquiries
          </Link>
          <Link href="/admin/customers" className="adm-btn adm-btn--quiet">
            Customers
          </Link>
          <Link href="/admin/services" className="adm-btn adm-btn--quiet">
            Services
          </Link>
          <Link href="/admin/training" className="adm-btn adm-btn--quiet">
            Training
          </Link>
          <Link href="/admin/car-rental" className="adm-btn adm-btn--quiet">
            Car rental
          </Link>
          <Link href="/admin/content" className="adm-btn adm-btn--quiet">
            Insights
          </Link>
          <Link href="/admin/settings" className="adm-btn adm-btn--quiet">
            Settings
          </Link>
        </div>
      </Panel>
    </>
  );
}
