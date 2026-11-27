import Link from "next/link";
import { serviceLabel, statusLabel } from "@/lib/analytics";
import {
  ENQUIRY_STATUSES,
  listEnquiries,
  listEnquiriesPage,
  type EnquiryStatus,
} from "@/lib/mysql-enquiry-store";
import { Empty, Panel, StatusBadge } from "@/components/admin/ui";

export const metadata = { title: "Enquiries — Administration" };

type Search = {
  status?: string;
  q?: string;
  page?: string;
  pageSize?: string;
  deleted?: string;
  error?: string;
};

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const params = await searchParams;
  const active = params.status && (ENQUIRY_STATUSES as readonly string[]).includes(params.status)
    ? (params.status as EnquiryStatus)
    : null;
  const query = (params.q ?? "").trim().toLowerCase();

  const [all, page] = await Promise.all([
    listEnquiries(),
    listEnquiriesPage({
      status: active ?? undefined,
      q: query,
      page: Number(params.page ?? 1),
      pageSize: Number(params.pageSize ?? 25),
    }),
  ]);

  const chips = [
    { key: null as EnquiryStatus | null, label: "All", count: all.length },
    ...ENQUIRY_STATUSES.map((status) => ({
      key: status,
      label: statusLabel(status),
      count: all.filter((record) => record.status === status).length,
    })),
  ];

  function href(status: EnquiryStatus | null) {
    const next = new URLSearchParams();
    if (status) next.set("status", status);
    if (query) next.set("q", query);
    const suffix = next.toString();
    return suffix ? `/admin/enquiries?${suffix}` : "/admin/enquiries";
  }

  function pageHref(target: number) {
    const next = new URLSearchParams();
    if (active) next.set("status", active);
    if (query) next.set("q", query);
    next.set("page", String(target));
    if (params.pageSize) next.set("pageSize", params.pageSize);
    return `/admin/enquiries?${next.toString()}`;
  }

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Enquiries</h1>
          <p className="adm__sub">
            {all.length === 0
              ? "Nothing has been submitted yet."
              : `${all.length} received · showing ${page.records.length} on page ${page.page}. Select Manage to update a request, add notes, or publish a client update.`}
          </p>
        </div>
        <div className="adm__actions">
          <a href="/api/admin/enquiries/export" className="adm-btn adm-btn--quiet">
            Export CSV
          </a>
          <Link href="/admin/enquiries/new" className="adm-btn adm-btn--primary">
            Log a request
          </Link>
          <form action="/admin/enquiries" method="get">
            {active ? <input type="hidden" name="status" value={active} /> : null}
            <input
              className="adm-input"
              type="search"
              name="q"
              defaultValue={params.q ?? ""}
              placeholder="Search reference, name, requirement…"
              aria-label="Search enquiries"
            />
          </form>
        </div>
      </header>

      {params.deleted === "1" ? (
        <p className="adm-login__success" role="status">
          Enquiry deleted.
        </p>
      ) : null}
      {params.error === "missing" || params.error === "invalid" ? (
        <p className="adm-login__error" role="alert">
          {params.error === "missing"
            ? "That enquiry was not found. The list has been refreshed."
            : "The request could not be processed. Check the enquiry reference and try again."}
        </p>
      ) : null}

      <div className="adm-filters">
        {chips.map((chip) => (
          <Link
            key={chip.label}
            href={href(chip.key)}
            className="adm-chip"
            aria-current={(active ?? null) === chip.key ? "true" : undefined}
          >
            {chip.label} · {chip.count}
          </Link>
        ))}
      </div>

      <Panel title={active ? statusLabel(active) : "All enquiries"} aside={`${page.total} matched`}>
        {page.records.length === 0 ? (
          <Empty title="No matching enquiries">
            {all.length === 0
              ? "Public service requests and platform support requests will appear here after submission."
              : "Try a different filter or clear the search."}
          </Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Contact</th>
                  <th>Request type</th>
                  <th>Received</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {page.records.map((record) => (
                  <tr key={record.reference}>
                    <td>
                      <Link href={`/admin/enquiries/${record.reference}`} className="adm-ref">
                        {record.reference}
                      </Link>
                    </td>
                    <td>
                      <Link href={`/admin/enquiries/${record.reference}`}>
                        {record.values.fullName || "Unnamed"}
                      </Link>
                      {record.values.organisation ? (
                        <div className="adm-muted">{record.values.organisation}</div>
                      ) : null}
                      {record.values._demoSeed === "workspace-v1" ? (
                        <div className="adm-muted">Demo sample</div>
                      ) : null}
                    </td>
                    <td>{serviceLabel(record.service)}</td>
                    <td>{formatDateTime(record.receivedAt)}</td>
                    <td>
                      <StatusBadge status={record.status} />
                    </td>
                    <td>
                      <Link
                        href={`/admin/enquiries/${record.reference}`}
                        className="adm-btn adm-btn--quiet adm-table__action"
                        aria-label={`Manage enquiry ${record.reference}`}
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {page.pages > 1 ? (
        <div className="adm__actions" style={{ justifyContent: "center", marginTop: 14 }}>
          {page.page > 1 ? (
            <Link href={pageHref(page.page - 1)} className="adm-btn adm-btn--quiet">
              Previous
            </Link>
          ) : null}
          <span className="adm-muted">Page {page.page} of {page.pages}</span>
          {page.page < page.pages ? (
            <Link href={pageHref(page.page + 1)} className="adm-btn adm-btn--quiet">
              Next
            </Link>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
