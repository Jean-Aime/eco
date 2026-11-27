import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin-session";
import { listEnquiries } from "@/lib/mysql-enquiry-store";
import { AdminNav, AdminTopbar } from "@/components/admin/nav";
import { serviceLabel, statusLabel } from "@/lib/analytics";
import "../admin.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administration — EcoHealth & Transport Solutions",
  robots: { index: false, follow: false },
};

const OPEN = new Set(["new", "reviewing", "contacted", "quoted", "proposal", "awaiting_client"]);

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const identity = await requireAdmin();
  const records = await listEnquiries();
  const openRecords = records.filter((record) => OPEN.has(record.status));
  const openCount = openRecords.length;
  const notices = openRecords.slice(0, 5).map((record) => ({
    href: `/admin/enquiries/${record.reference}`,
    title: record.reference,
    description: `${serviceLabel(record.service)} · ${statusLabel(record.status)}`,
    time: new Date(record.receivedAt).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <div className="adm">
      <aside className="adm__side">
        <div className="adm__brand">
          <img src="/media/ecohealth-mark.png" alt="" width={76} height={38} />
          <div>
            <strong>EcoHealth</strong>
            <span>Administration</span>
          </div>
        </div>

        <AdminNav openCount={openCount} />

        <div className="adm__side-foot">
          <div className="adm__user">
            <i>{identity.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</i>
            <div>
              <strong>{identity.name}</strong>
              <span>{identity.role.replaceAll("_", " ")}</span>
            </div>
          </div>
          <form action="/api/admin/logout" method="post">
            <button className="adm__exit" type="submit">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M9 6H5v12h4M15 8l4 4-4 4M19 12H9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="adm__main">
        <AdminTopbar openCount={openCount} notices={notices} />
        {children}
      </main>
    </div>
  );
}
