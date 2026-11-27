import Link from "next/link";
import { notFound } from "next/navigation";
import { allFields } from "@/lib/enquiry";
import {
  formSchemas,
  generalFields,
  legacyGeneralFields,
  serviceRequestFields,
} from "@/content/enquiry-forms";
import { ENQUIRY_PRIORITIES, ENQUIRY_STATUSES, getEnquiry } from "@/lib/mysql-enquiry-store";
import { services } from "@/content/services";
import { getPublishedServiceBySlug } from "@/lib/catalogue";
import { getCustomer } from "@/lib/customers";
import { serviceLabel, statusLabel } from "@/lib/analytics";
import { StatusBadge } from "@/components/admin/ui";
import { AdminModal } from "@/components/admin/modal";
import {
  addNote,
  publishUpdate,
  removeEnquiry,
  setDetails,
  setStatus,
  updateEnquiryRequest,
} from "../../../actions";

export const metadata = { title: "Request — Administration" };

function humanise(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) => character.toUpperCase())
    .trim();
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function EnquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ saved?: string; error?: string; edit?: string }>;
}) {
  const [{ reference }, flags] = await Promise.all([params, searchParams]);
  const record = await getEnquiry(decodeURIComponent(reference));
  if (!record) notFound();

  const [customer, publishedService] = await Promise.all([
    record.customerId ? getCustomer(record.customerId) : Promise.resolve(null),
    services.some((service) => service.slug === record.service) || formSchemas[record.service]
      ? Promise.resolve(null)
      : getPublishedServiceBySlug(record.service),
  ]);
  const isLegacyGeneral =
    record.service === "general" &&
    !record.values.supportTopic &&
    Boolean(record.values.serviceArea);
  const schema = isLegacyGeneral
    ? legacyGeneralFields
    : services.find((service) => service.slug === record.service)?.fields
      ?? formSchemas[record.service]
      ?? (publishedService ? serviceRequestFields : generalFields);
  const labels = new Map(allFields(schema).map((field) => [field.name, field.label]));
  const isDemoRecord = record.values._demoSeed === "workspace-v1";

  const entries = Object.entries(record.values).filter(
    ([key, value]) => key !== "_demoSeed" && String(value).trim().length > 0,
  );

  const events = [
    ...record.history.map((change) => ({
      at: change.at,
      body: `Status moved from ${statusLabel(change.from)} to ${statusLabel(change.to)} by ${change.actor}.`,
    })),
    ...record.notes.map((note) => ({
      at: note.at,
      body: `${note.channel ? `${note.channel} · ` : ""}${note.body} — ${note.actor}`,
    })),
    {
      at: record.receivedAt,
      body: isDemoRecord
        ? "Demo record added to demonstrate the admin workflow."
        : "Enquiry received through the public site.",
    },
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <header className="adm__top">
        <div>
          <p className="adm-panel__aside" style={{ marginBottom: 8 }}>
            <Link href="/admin/enquiries">Enquiries</Link> / {record.reference}
          </p>
          <h1 className="adm__title">{serviceLabel(record.service)}</h1>
          <p className="adm__sub">
            {record.values.fullName || "Unnamed contact"} · received {formatDateTime(record.receivedAt)}
            {record.assignedTo ? ` · owned by ${record.assignedTo}` : ""}
            {isDemoRecord ? " · DEMO sample — not a real customer enquiry" : ""}
          </p>
        </div>
        <div className="adm__actions">
          {record.priority !== "normal" ? (
            <span className={`adm-badge adm-badge--${record.priority === "urgent" ? "closed" : "reviewing"}`}>
              {record.priority} priority
            </span>
          ) : null}
          <StatusBadge status={record.status} />
          <Link href="/admin/enquiries" className="adm-btn adm-btn--quiet">
            Back to inbox
          </Link>
        </div>
      </header>

      {flags.saved === "details" ? (
        <p className="adm-login__success" role="status">
          Enquiry details saved.
        </p>
      ) : null}
      {flags.saved === "created" ? (
        <p className="adm-login__success" role="status">
          Enquiry logged successfully.
        </p>
      ) : null}
      {flags.saved === "status" ? (
        <p className="adm-login__success" role="status">
          Enquiry stage updated.
        </p>
      ) : null}
      {flags.saved === "pipeline" ? (
        <p className="adm-login__success" role="status">
          Pipeline details saved.
        </p>
      ) : null}
      {flags.saved === "note" ? (
        <p className="adm-login__success" role="status">
          Internal note added.
        </p>
      ) : null}
      {flags.saved === "update" ? (
        <p className="adm-login__success" role="status">
          Client update published.
        </p>
      ) : null}
      {flags.error ? (
        <p className="adm-login__error" role="alert">
          {flags.error === "duplicate"
            ? "A customer already uses that email. Review the contact details and try again."
            : flags.error === "delete"
              ? "The reference did not match. The enquiry was not deleted."
              : flags.error === "pipeline"
                ? "Check the stage, priority, and target date, then save again."
                : flags.error === "note"
                  ? "An internal note is required and must be 2,000 characters or fewer."
                  : flags.error === "update"
                    ? "A client update is required and must be 4,000 characters or fewer."
                    : flags.error === "status"
                      ? "Choose a valid enquiry stage."
                      : "Some details are invalid or missing. Check the required fields and try again."}
        </p>
      ) : null}

      <div className="adm-detail">
        <div style={{ display: "grid", gap: 14 }}>
          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Submitted details</h2>
              <AdminModal
                triggerLabel="Edit details"
                title="Edit enquiry details"
                description="Update the contact information and service details for this request."
                triggerClassName="adm-btn adm-btn--quiet"
                size="large"
                defaultOpen={flags.edit === "1"}
              >
                <form action={updateEnquiryRequest} className="adm-form">
                  <input type="hidden" name="reference" value={record.reference} />
                  <div className="adm-grid adm-grid--even" style={{ gap: 12, marginBottom: 0 }}>
                    {allFields(schema).map((field) => {
                      const id = `edit-${field.name}`;
                      const value = record.values[field.name] ?? "";
                      return (
                        <div
                          key={field.name}
                          className="adm-form"
                          style={field.full ? { gridColumn: "1 / -1" } : undefined}
                        >
                          <label htmlFor={id}>{field.label}</label>
                          {field.type === "textarea" ? (
                            <textarea
                              id={id}
                              name={field.name}
                              className="adm-textarea"
                              defaultValue={value}
                              placeholder={field.placeholder}
                              required={field.required}
                              maxLength={4000}
                            />
                          ) : field.type === "select" ? (
                            <select
                              id={id}
                              name={field.name}
                              className="adm-select"
                              defaultValue={value}
                              required={field.required}
                            >
                              <option value="">Choose…</option>
                              {(field.options ?? []).map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={id}
                              name={field.name}
                              type={field.type}
                              className="adm-input"
                              defaultValue={value}
                              placeholder={field.placeholder}
                              required={field.required}
                              maxLength={
                                field.name === "fullName"
                                  ? 120
                                  : field.name === "email"
                                    ? 190
                                    : field.name === "phone"
                                      ? 40
                                      : field.name === "organisation"
                                        ? 160
                                        : 300
                              }
                              min={field.type === "number" ? 0 : undefined}
                            />
                          )}
                          {field.hint ? <span className="adm-muted">{field.hint}</span> : null}
                        </div>
                      );
                    })}
                  </div>
                  <button type="submit" className="adm-btn adm-btn--primary">
                    Save changes
                  </button>
                </form>
              </AdminModal>
            </div>
            <div className="adm-kv">
              {entries.map(([key, value]) => (
                <div key={key}>
                  <dt>{labels.get(key) ?? humanise(key)}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Customer</h2>
              {customer ? (
                <Link href={`/admin/customers/${customer.id}`} className="adm-panel__link">
                  Open customer →
                </Link>
              ) : (
                <span className="adm-panel__aside">Not matched</span>
              )}
            </div>
            {customer ? (
              <div className="adm-kv">
                <div>
                  <dt>Name</dt>
                  <dd>{customer.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{customer.email}</dd>
                </div>
                <div>
                  <dt>Telephone</dt>
                  <dd>{customer.phone || "—"}</dd>
                </div>
                <div>
                  <dt>Organisation</dt>
                  <dd>{customer.organisation || "—"}</dd>
                </div>
                <div>
                  <dt>Requests</dt>
                  <dd>{customer.requests} on record</dd>
                </div>
              </div>
            ) : (
              <p className="adm-empty" style={{ padding: "14px 0" }}>
                No customer record is linked. The contact details are still in the submitted values
                above.
              </p>
            )}
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Messages shown to the client</h2>
              <span className="adm-panel__aside">Visible on /track</span>
            </div>

            {record.updates.length === 0 ? (
              <p className="adm-empty" style={{ padding: "10px 0" }}>
                Nothing published yet. The client can still see the stage their request has
                reached.
              </p>
            ) : (
              <div className="adm-timeline" style={{ marginBottom: 16 }}>
                {record.updates.map((update, index) => (
                  <div className="adm-event" key={`${update.at}-${index}`}>
                    <time>{formatDateTime(update.at)}</time>
                    <span>{update.body}</span>
                  </div>
                ))}
              </div>
            )}

            <AdminModal triggerLabel="Write client update" title="Publish an update" description="This message is visible to the client on the request tracking page." triggerClassName="adm-btn adm-btn--quiet">
            <form action={publishUpdate} className="adm-form">
              <input type="hidden" name="reference" value={record.reference} />
              <label htmlFor="body">Write an update for the client</label>
              <textarea
                id="body"
                name="body"
                className="adm-textarea"
                maxLength={4000}
                placeholder="For example: we have received the documents and will confirm the site visit by Thursday."
                required
              />
              <button type="submit" className="adm-btn adm-btn--quiet">
                Publish update
              </button>
            </form>
            </AdminModal>
          </section>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Pipeline</h2>
              <span className="adm-panel__aside">Stage, owner and target</span>
            </div>
            <AdminModal triggerLabel="Edit pipeline details" title="Update request pipeline" description="Set the request stage, priority, owner and follow-up date." triggerClassName="adm-btn adm-btn--primary">
            <form action={setDetails} className="adm-form">
              <input type="hidden" name="reference" value={record.reference} />
              <label htmlFor="status">Stage</label>
              <select id="status" name="status" className="adm-select" defaultValue={record.status}>
                {ENQUIRY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </select>

              <label htmlFor="priority">Priority</label>
              <select id="priority" name="priority" className="adm-select" defaultValue={record.priority}>
                {ENQUIRY_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>

              <label htmlFor="assignedTo">Owner</label>
              <input
                id="assignedTo"
                name="assignedTo"
                className="adm-input"
                defaultValue={record.assignedTo}
                placeholder="Who is handling it"
                maxLength={120}
              />

              <label htmlFor="dueAt">Target date</label>
              <input
                id="dueAt"
                name="dueAt"
                type="date"
                className="adm-input"
                defaultValue={record.dueAt ? record.dueAt.slice(0, 10) : ""}
              />
              {record.dueAt ? (
                <p className="adm-muted" style={{ fontSize: "0.72rem", margin: 0 }}>
                  Currently due {formatDate(record.dueAt)}
                </p>
              ) : null}

              <button type="submit" className="adm-btn adm-btn--primary">
                Save
              </button>
            </form>
            </AdminModal>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Quick stage</h2>
              <span className="adm-panel__aside">Logged with a timestamp</span>
            </div>
            <AdminModal triggerLabel="Change stage" title="Update request stage" triggerClassName="adm-btn adm-btn--quiet">
            <form action={setStatus} className="adm-form">
              <input type="hidden" name="reference" value={record.reference} />
              <label htmlFor="quick-status">Move to</label>
              <select
                id="quick-status"
                name="status"
                className="adm-select"
                defaultValue={record.status}
              >
                {ENQUIRY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </select>
              <button type="submit" className="adm-btn adm-btn--quiet">
                Update stage
              </button>
            </form>
            </AdminModal>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Internal note</h2>
              <span className="adm-panel__aside">Staff only</span>
            </div>
            <AdminModal triggerLabel="Add internal note" title="Record a communication" description="Internal notes are staff-only and are not shown to the customer." triggerClassName="adm-btn adm-btn--quiet">
            <form action={addNote} className="adm-form">
              <input type="hidden" name="reference" value={record.reference} />
              <label htmlFor="channel">Communication channel</label>
              <select id="channel" name="channel" className="adm-select" defaultValue="other">
                <option value="telephone">Telephone</option>
                <option value="email">Email</option>
                <option value="office">Office visit</option>
                <option value="meeting">Meeting</option>
                <option value="other">Other</option>
              </select>
              <label htmlFor="note">What was agreed, who was contacted</label>
              <textarea
                id="note"
                name="note"
                className="adm-textarea"
                maxLength={2000}
                placeholder="Visible to staff only — never shown on the tracking page."
                required
              />
              <button type="submit" className="adm-btn adm-btn--quiet">
                Add note
              </button>
            </form>
            </AdminModal>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Activity</h2>
              <span className="adm-panel__aside">{events.length} events</span>
            </div>
            <div className="adm-timeline">
              {events.map((event, index) => (
                <div className="adm-event" key={`${event.at}-${index}`}>
                  <time>{formatDateTime(event.at)}</time>
                  <span>{event.body}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel__head">
              <h2 className="adm-panel__title">Delete</h2>
              <span className="adm-panel__aside">Permanent</span>
            </div>
            <p className="adm-muted" style={{ fontSize: "0.78rem", lineHeight: 1.55, marginTop: 0 }}>
              Deleting removes the request, its notes and its customer messages. The customer
              record is kept. Type the reference to confirm.
            </p>
            <AdminModal triggerLabel="Delete request" title="Permanently delete request" description="This removes the request, its notes and customer messages. This cannot be undone." triggerClassName="adm-btn adm-btn--quiet">
            <form action={removeEnquiry} className="adm-form">
              <input type="hidden" name="reference" value={record.reference} />
              <label htmlFor="confirm">Type {record.reference}</label>
              <input id="confirm" name="confirm" className="adm-input" autoComplete="off" required />
              <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                Confirm deletion
              </button>
            </form>
            </AdminModal>
          </section>
        </div>
      </div>
    </>
  );
}
