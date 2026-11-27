import Link from "next/link";
import { listCustomers } from "@/lib/customers";
import { Empty, Panel } from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import {
  CreateCustomerModalForm,
  EditCustomerModalForm,
} from "@/components/admin/customer-modal-forms";

export const metadata = { title: "Customers — Administration" };

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; error?: string; saved?: string; edit?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const customers = await listCustomers(query);
  const totalRequests = customers.reduce((sum, customer) => sum + customer.requests, 0);

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Customers</h1>
          <p className="adm__sub">
            One record per email address, created automatically from every enquiry. Open a
            customer to see everything they have asked for.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add customer"
            title="Create customer"
            description="Create a customer record to link future enquiries."
            size="large"
            stateKey={`${params.saved ?? ""}:${params.error ?? ""}`}
          >
            <CreateCustomerModalForm />
          </AdminModal>
          <form action="/admin/customers" method="get">
            <input
              className="adm-input"
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search name, email, organisation…"
              aria-label="Search customers"
            />
          </form>
        </div>
      </header>

      {params.saved ? (
        <p className="adm-form__success" role="status">
          Customer record saved.
        </p>
      ) : null}

      {!params.edit && params.error === "duplicate" ? (
        <p
          className="adm-login__error"
          style={{ marginTop: 0, marginBottom: 14 }}
          role="alert"
        >
          A customer with that email address already exists. Open the existing record and update it
          instead.
        </p>
      ) : null}

      <div className="adm-stats">
        <div className="adm-stat">
          <div className="adm-stat__label">Customers</div>
          <div className="adm-stat__value">{customers.length}</div>
          <div className="adm-stat__note">{query ? "Matching this search" : "On record"}</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat__label">Linked requests</div>
          <div className="adm-stat__value">{totalRequests}</div>
          <div className="adm-stat__note">Across these customers</div>
        </div>
      </div>

      <div className="adm-grid">
        <Panel
          title={query ? `Results for “${query}”` : "All customers"}
          aside={`${customers.length} shown`}
        >
          {customers.length === 0 ? (
            <Empty title={query ? "No matching customers" : "No customers yet"}>
              {query
                ? "Try a different search, or clear it to see every record."
                : "Customer records are created from enquiries automatically, or you can use Add customer above."}
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Organisation</th>
                    <th>Requests</th>
                    <th>Updated</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <Link href={`/admin/customers/${customer.id}`}>{customer.name}</Link>
                      </td>
                      <td>
                        <Link href={`/admin/customers/${customer.id}`}>{customer.email}</Link>
                        {customer.phone ? <div className="adm-muted">{customer.phone}</div> : null}
                      </td>
                      <td>{customer.organisation || <span className="adm-muted">—</span>}</td>
                      <td>{customer.requests}</td>
                      <td>{formatDate(customer.updatedAt)}</td>
                      <td>
                        <AdminModal
                          triggerLabel="Edit"
                          title={`Edit ${customer.name}`}
                          description="Update contact details and internal notes."
                          triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                          size="large"
                          defaultOpen={params.edit === String(customer.id)}
                          stateKey={`${params.saved ?? ""}:${params.error ?? ""}:${params.edit ?? ""}`}
                        >
                          <EditCustomerModalForm
                            customer={customer}
                            returnTo={`/admin/customers${query ? `?q=${encodeURIComponent(query)}` : ""}`}
                            error={
                              params.edit === String(customer.id) && params.error === "duplicate"
                                ? "Another customer already uses that email address."
                                : undefined
                            }
                          />
                        </AdminModal>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

      </div>
    </>
  );
}
