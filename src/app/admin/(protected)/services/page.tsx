import Link from "next/link";
import { listServices } from "@/lib/catalogue";
import { Empty, Panel, StatCard } from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import {
  CreateServiceModalForm,
  EditServiceModalForm,
  serviceFormErrorMessage,
} from "@/components/admin/catalogue-modal-forms";

export const metadata = { title: "Services — Administration" };

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; edit?: string }>;
}) {
  const flags = await searchParams;
  const services = await listServices();
  const published = services.filter((service) => service.active).length;
  const categories = Array.from(new Set(services.map((service) => service.category).filter(Boolean)));

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Services</h1>
          <p className="adm__sub">
            The service catalogue published on /services. Only published areas appear on the
            public site; drafts stay here until they are ready.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add service"
            title="Create service"
            description="Add a service catalogue entry. Publishing makes it visible on the public site."
            size="large"
            defaultOpen={Boolean(flags.error)}
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <CreateServiceModalForm
              sortOrder={services.length + 1}
              error={serviceFormErrorMessage(flags.error)}
            />
          </AdminModal>
          <Link href="/admin/training" className="adm-btn adm-btn--primary">
            Training programme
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
          Service catalogue saved.
        </p>
      ) : null}

      <div className="adm-stats">
        <StatCard label="Service areas" value={services.length} note="In the catalogue" />
        <StatCard label="Published" value={published} note="Visible on the public site" />
        <StatCard
          label="Drafts"
          value={services.length - published}
          note="Hidden from visitors"
        />
        <StatCard label="Categories" value={categories.length} note={categories.join(" · ")} />
      </div>

      <div className="adm-grid">
        <Panel title="Catalogue" aside={`${services.length} services`}>
          {services.length === 0 ? (
            <Empty title="No services yet">
              Use Add service above to create the first catalogue entry. You can publish it
              immediately or save it as a draft.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Service</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id}>
                      <td className="adm-muted">{service.code || "—"}</td>
                      <td>
                        <Link href={`/admin/services/${service.id}`}>{service.name}</Link>
                        <div className="adm-muted">/services/{service.slug}</div>
                      </td>
                      <td>{service.category || <span className="adm-muted">—</span>}</td>
                      <td>
                        <span
                          className={`adm-badge adm-badge--${service.active ? "won" : "closed"}`}
                        >
                          {service.active ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>{formatDate(service.updatedAt)}</td>
                      <td>
                        <AdminModal
                          triggerLabel="Edit"
                          title={`Edit ${service.name}`}
                          description="Update catalogue details and public visibility."
                          triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                          size="large"
                          defaultOpen={flags.edit === String(service.id)}
                          stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}:${flags.edit ?? ""}`}
                        >
                          <EditServiceModalForm
                            service={service}
                            returnTo="/admin/services"
                            error={
                              flags.edit === String(service.id)
                                ? serviceFormErrorMessage(flags.error)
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
