import Link from "next/link";
import { listVehicles } from "@/lib/catalogue";
import { listEnquiries } from "@/lib/mysql-enquiry-store";
import { Empty, Panel, StatCard, StatusBadge } from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import {
  CreateVehicleModalForm,
  EditVehicleModalForm,
} from "@/components/admin/catalogue-modal-forms";

export const metadata = { title: "Car rental — Administration" };

const OPEN = new Set(["new", "reviewing", "contacted", "quoted"]);

function formatDate(value: string) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function formatRate(value: number | null) {
  return value === null ? "On request" : `RWF ${value.toLocaleString("en-RW")}`;
}

export default async function AdminCarRentalPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; edit?: string }>;
}) {
  const flags = await searchParams;
  const vehicles = await listVehicles();
  const all = await listEnquiries();
  const requests = all.filter((record) => record.service === "car-rental");
  const open = requests.filter((record) => OPEN.has(record.status)).length;
  const withDriver = requests.filter((record) => record.values.driver === "With driver").length;
  const selfDrive = requests.filter((record) => record.values.driver === "Self-drive").length;
  const published = vehicles.filter((vehicle) => vehicle.active).length;

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Car rental</h1>
          <p className="adm__sub">
            The vehicle catalogue published on /car-rental, and the rental requests received from
            it. A request is not a reservation — nothing is confirmed until staff confirm it in
            writing.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add vehicle"
            title="Add fleet vehicle"
            description="Add a vehicle to the fleet. Only publish verified vehicle information."
            size="large"
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <CreateVehicleModalForm sortOrder={vehicles.length + 1} />
          </AdminModal>
          <Link href="/admin/enquiries?status=new" className="adm-btn adm-btn--primary">
            New requests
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

      {!flags.edit && flags.error === "details" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          A vehicle needs a name. Add the model and try again.
        </p>
      ) : null}
      {!flags.edit && flags.error === "image" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Use valid HTTP(S) image links or upload image files. Gallery photos are limited to 12.
        </p>
      ) : null}
      {!flags.edit && flags.error === "content" ? (
        <p className="adm-login__error" style={{ marginTop: 0, marginBottom: 14 }} role="alert">
          Keep features to 16 lines of 160 characters and rental terms to 12 lines of 400
          characters.
        </p>
      ) : null}

      <div className="adm-stats">
        <StatCard label="Vehicles" value={vehicles.length} note="In the fleet list" />
        <StatCard label="Published" value={published} note="Visible on /car-rental" />
        <StatCard
          label="Rates on request"
          value={vehicles.filter((vehicle) => vehicle.rateRwf === null).length}
          note="No published daily rate"
        />
        <StatCard label="Rental requests" value={requests.length} note={`${open} open`} />
      </div>

      <div className="adm-grid">
        <Panel title="Fleet" aside={`${vehicles.length} vehicles`}>
          {vehicles.length === 0 ? (
            <Empty title="No vehicles yet">
              Use Add vehicle above to create the first fleet entry. It appears on /car-rental
              once published.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Category</th>
                    <th>Seats</th>
                    <th>Rate</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={vehicle.id}>
                      <td>
                        <Link href={`/admin/car-rental/${vehicle.id}`}>{vehicle.name}</Link>
                        <div className="adm-muted">
                          {[vehicle.transmission, vehicle.fuel].filter(Boolean).join(" · ") || "—"}
                        </div>
                      </td>
                      <td>{vehicle.category || <span className="adm-muted">—</span>}</td>
                      <td>{vehicle.seats > 0 ? vehicle.seats : <span className="adm-muted">—</span>}</td>
                      <td>{formatRate(vehicle.rateRwf)}</td>
                      <td>
                        <span
                          className={`adm-badge adm-badge--${vehicle.active ? "won" : "closed"}`}
                        >
                          {vehicle.active ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <AdminModal
                          triggerLabel="Edit"
                          title={`Edit ${vehicle.name}`}
                          description="Update vehicle details and public visibility."
                          triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                          size="large"
                          defaultOpen={flags.edit === String(vehicle.id)}
                          stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}:${flags.edit ?? ""}`}
                        >
                          <EditVehicleModalForm
                            vehicle={vehicle}
                            returnTo="/admin/car-rental"
                            error={
                              flags.edit === String(vehicle.id)
                                ? flags.error === "details"
                                  ? "A vehicle needs a name. Add the model and try again."
                                  : flags.error === "image"
                                    ? "Use valid HTTP(S) image links or upload image files. Gallery photos are limited to 12."
                                    : flags.error === "content"
                                      ? "Keep features to 16 lines of 160 characters and rental terms to 12 lines of 400 characters."
                                    : undefined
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

      <div className="adm-grid">
        <Panel title="Rental requests" aside={`${requests.length} total`}>
          {requests.length === 0 ? (
            <Empty title="No rental requests yet">
              Requests submitted through the rental form appear here with the vehicle type, dates
              and driver requirement.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Client</th>
                    <th>Vehicle</th>
                    <th>Driver</th>
                    <th>Pickup</th>
                    <th>Return</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((record) => (
                    <tr key={record.reference}>
                      <td>
                        <Link href={`/admin/enquiries/${record.reference}`} className="adm-ref">
                          {record.reference}
                        </Link>
                      </td>
                      <td>{record.values.organisation || record.values.fullName || "—"}</td>
                      <td>{record.values.vehicleCategory || "—"}</td>
                      <td>{record.values.driver || "—"}</td>
                      <td>{formatDate(record.values.pickupDate)}</td>
                      <td>{formatDate(record.values.returnDate)}</td>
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

        <Panel title="Driver split" aside="All requests">
          <p className="adm-muted" style={{ fontSize: "0.82rem", marginTop: 0 }}>
            With driver: {withDriver} · Self-drive: {selfDrive} · Either or unstated:{" "}
            {requests.length - withDriver - selfDrive}
          </p>
          <p className="adm-muted" style={{ fontSize: "0.78rem", lineHeight: 1.55 }}>
            Self-drive hire requires a valid driving licence and identification before the vehicle
            is released.
          </p>
        </Panel>
      </div>
    </>
  );
}
