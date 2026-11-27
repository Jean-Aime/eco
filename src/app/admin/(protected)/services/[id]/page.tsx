import Link from "next/link";
import { notFound } from "next/navigation";
import { getServiceById } from "@/lib/catalogue";
import { deleteServiceAction } from "../../../catalogue-actions";
import { AdminModal } from "@/components/admin/modal";
import {
  EditServiceModalForm,
  serviceFormErrorMessage,
} from "@/components/admin/catalogue-modal-forms";

export const metadata = { title: "Service — Administration" };

export default async function AdminServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const flags = await searchParams;
  const serviceId = Number(id);
  if (!Number.isInteger(serviceId) || serviceId <= 0) notFound();

  const service = await getServiceById(serviceId);
  if (!service) notFound();

  return (
    <>
      <header className="adm__top">
        <div>
          <p className="adm-panel__aside" style={{ marginBottom: 8 }}>
            <Link href="/admin/services">Services</Link> / {service.name}
          </p>
          <h1 className="adm__title">{service.name}</h1>
          <p className="adm__sub">
            {service.category || "No category"} · {service.active ? "Published" : "Draft"} ·
            updated {new Date(service.updatedAt).toLocaleDateString("en-GB")}
          </p>
        </div>
        <div className="adm__actions">
          <Link href="/admin/services" className="adm-btn adm-btn--quiet">
            Back to catalogue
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
          Service saved.
        </p>
      ) : null}

      <div className="adm-detail">
        <section className="adm-panel">
          <div className="adm-panel__head">
            <h2 className="adm-panel__title">Service details</h2>
            <span className="adm-panel__aside">Public catalogue entry</span>
          </div>

          <AdminModal
            triggerLabel="Edit service"
            title="Update service"
            description="Changes are reflected on the public service catalogue."
            triggerClassName="adm-btn adm-btn--primary"
            size="large"
            defaultOpen={Boolean(flags.error)}
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <EditServiceModalForm
              service={service}
              error={serviceFormErrorMessage(flags.error)}
            />
          </AdminModal>
        </section>

        <div style={{ display: "grid", gap: 14 }}>
          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Remove from catalogue</h2>
              <span className="adm-panel__aside">Permanent</span>
            </div>
            <p className="adm-muted" style={{ fontSize: "0.78rem", lineHeight: 1.55, marginTop: 0 }}>
              Removing a service also removes its public page. To hide it temporarily, unpublish it
              instead and keep the record.
            </p>
            <AdminModal triggerLabel="Delete service" title="Delete service?" description="This removes the public service entry permanently." triggerClassName="adm-btn adm-btn--quiet">
            <form action={deleteServiceAction} className="adm-form">
              <input type="hidden" name="id" value={service.id} />
              <label htmlFor="confirm">Type “delete” to confirm</label>
              <input id="confirm" name="confirm" className="adm-input" autoComplete="off" required />
              <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                Delete service
              </button>
            </form>
            </AdminModal>
          </section>
        </div>
      </div>
    </>
  );
}
