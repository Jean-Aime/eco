import Link from "next/link";
import { notFound } from "next/navigation";
import { getVehicleById } from "@/lib/catalogue";
import { deleteVehicleAction } from "../../../rental-actions";
import { AdminModal } from "@/components/admin/modal";
import { EditVehicleModalForm } from "@/components/admin/catalogue-modal-forms";

export const metadata = { title: "Vehicle — Administration" };

export default async function AdminVehiclePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const flags = await searchParams;
  const vehicleId = Number(id);
  if (!Number.isInteger(vehicleId) || vehicleId <= 0) notFound();

  const vehicle = await getVehicleById(vehicleId);
  if (!vehicle) notFound();

  return (
    <>
      <header className="adm__top">
        <div>
          <p className="adm-panel__aside" style={{ marginBottom: 8 }}>
            <Link href="/admin/car-rental">Car rental</Link> / {vehicle.name}
          </p>
          <h1 className="adm__title">{vehicle.name}</h1>
          <p className="adm__sub">
            {vehicle.category || "No category"} ·{" "}
            {vehicle.rateRwf === null
              ? "Rate on request"
              : `RWF ${vehicle.rateRwf.toLocaleString("en-RW")} per day`}{" "}
            · {vehicle.active ? "Published" : "Draft"}
          </p>
        </div>
        <div className="adm__actions">
          <Link href="/admin/car-rental" className="adm-btn adm-btn--quiet">
            Back to fleet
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
          Vehicle saved.
        </p>
      ) : null}

      {flags.error === "details" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          A vehicle needs a name. Add the model and try again.
        </p>
      ) : null}
      {flags.error === "image" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Use valid HTTP(S) image links or upload image files. Gallery photos are limited to 12.
        </p>
      ) : null}
      {flags.error === "content" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Keep features to 16 lines of 160 characters and rental terms to 12 lines of 400
          characters.
        </p>
      ) : null}

      <div className="adm-detail">
        <section className="adm-panel">
          <div className="adm-panel__head">
            <h2 className="adm-panel__title">Vehicle details</h2>
            <span className="adm-panel__aside">Public fleet entry</span>
          </div>

          <AdminModal
            triggerLabel="Edit vehicle"
            title="Update vehicle"
            description="Update vehicle details and public visibility."
            triggerClassName="adm-btn adm-btn--primary"
            size="large"
            defaultOpen={Boolean(flags.error)}
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <EditVehicleModalForm
              vehicle={vehicle}
              error={
                flags.error === "details"
                  ? "A vehicle needs a name. Add the model and try again."
                  : flags.error === "image"
                    ? "Use valid HTTP(S) image links or upload image files. Gallery photos are limited to 12."
                    : flags.error === "content"
                      ? "Keep features to 16 lines of 160 characters and rental terms to 12 lines of 400 characters."
                    : undefined
              }
            />
          </AdminModal>
        </section>

        <div style={{ display: "grid", gap: 14 }}>
          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Remove from fleet</h2>
              <span className="adm-panel__aside">Permanent</span>
            </div>
            <p className="adm-muted" style={{ fontSize: "0.78rem", lineHeight: 1.55, marginTop: 0 }}>
              Removing a vehicle takes it off /car-rental. Submitted requests are kept. To hide it
              temporarily, unpublish it instead.
            </p>
            <AdminModal triggerLabel="Remove vehicle" title="Remove vehicle?" description="This removes the vehicle from the fleet catalogue. Existing requests are retained.">
            <form action={deleteVehicleAction} className="adm-form">
              <input type="hidden" name="id" value={vehicle.id} />
              <label htmlFor="confirm">Type “delete” to confirm</label>
              <input id="confirm" name="confirm" className="adm-input" autoComplete="off" required />
              <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                Delete vehicle
              </button>
            </form>
            </AdminModal>
          </section>
        </div>
      </div>
    </>
  );
}
