import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomer } from "@/lib/customers";
import { listEnquiriesForCustomer } from "@/lib/mysql-enquiry-store";
import { serviceLabel } from "@/lib/analytics";
import { StatusBadge } from "@/components/admin/ui";
import { deleteCustomerAction } from "../../../actions";
import { AdminModal } from "@/components/admin/modal";
import { EditCustomerModalForm } from "@/components/admin/customer-modal-forms";

export const metadata = { title: "Customer — Administration" };

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function CustomerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const flags = await searchParams;
  const customerId = Number(id);
  if (!Number.isInteger(customerId) || customerId <= 0) notFound();

  const customer = await getCustomer(customerId);
  if (!customer) notFound();

  const requests = await listEnquiriesForCustomer(customer.id);

  return (
    <>
      <header className="adm__top">
        <div>
          <p className="adm-panel__aside" style={{ marginBottom: 8 }}>
            <Link href="/admin/customers">Customers</Link> / {customer.name}
          </p>
          <h1 className="adm__title">{customer.name}</h1>
          <p className="adm__sub">
            {customer.organisation || "No organisation recorded"} · {customer.email} ·{" "}
            {customer.requests} request{customer.requests === 1 ? "" : "s"} on record
          </p>
        </div>
        <div className="adm__actions">
          <Link href="/admin/customers" className="adm-btn adm-btn--quiet">
            Back to customers
          </Link>
        </div>
      </header>

      {flags.saved ? (
        <p
          className="note"
          style={{
            marginTop: 0,
            marginBottom: 14,
            background: "#e9f3ea",
            color: "#33503f",
            borderRadius: 14,
            padding: "10px 14px",
            fontSize: "0.82rem",
          }}
          role="status"
        >
          Customer details saved.
        </p>
      ) : null}

      {flags.error === "duplicate" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Another customer already uses that email address.
        </p>
      ) : null}

      <div className="adm-detail">
        <section className="adm-panel">
          <div className="adm-panel__head">
            <h2 className="adm-panel__title">Request history</h2>
            <span className="adm-panel__aside">{requests.length} records</span>
          </div>

          {requests.length === 0 ? (
            <p className="adm-empty">
              No requests are linked to this customer yet. Log one from the enquiries screen.
            </p>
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
                  {requests.map((request) => (
                    <tr key={request.reference}>
                      <td>
                        <Link
                          href={`/admin/enquiries/${request.reference}`}
                          className="adm-ref"
                        >
                          {request.reference}
                        </Link>
                      </td>
                      <td>{serviceLabel(request.service)}</td>
                      <td>{formatDateTime(request.receivedAt)}</td>
                      <td>
                        <StatusBadge status={request.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div style={{ display: "grid", gap: 14 }}>
          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Details</h2>
              <span className="adm-panel__aside">Since {formatDateTime(customer.createdAt)}</span>
            </div>
            <AdminModal
              triggerLabel="Edit customer"
              title="Update customer details"
              description="Changes update the customer record used across future enquiries."
              triggerClassName="adm-btn adm-btn--primary"
              size="large"
              defaultOpen={Boolean(flags.error)}
              stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
            >
              <EditCustomerModalForm
                customer={customer}
                error={
                  flags.error === "duplicate"
                    ? "Another customer already uses that email address."
                    : undefined
                }
              />
            </AdminModal>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Delete customer</h2>
              <span className="adm-panel__aside">Permanent</span>
            </div>
            <p className="adm-muted" style={{ fontSize: "0.78rem", lineHeight: 1.55, marginTop: 0 }}>
              Requests stay on record and are detached from this customer. Deleting cannot be
              undone.
            </p>
            <AdminModal triggerLabel="Delete customer" title="Delete customer?" description="Linked requests are retained but detached from this customer.">
            <form action={deleteCustomerAction} className="adm-form">
              <input type="hidden" name="id" value={customer.id} />
              <label htmlFor="confirm">Type “delete” to confirm</label>
              <input id="confirm" name="confirm" className="adm-input" autoComplete="off" required />
              <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                Delete customer
              </button>
            </form>
            </AdminModal>
          </section>
        </div>
      </div>
    </>
  );
}
