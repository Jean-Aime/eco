import Link from "next/link";
import { ENQUIRY_PRIORITIES, ENQUIRY_STATUSES } from "@/lib/enquiry-store";
import { statusLabel } from "@/lib/analytics";
import { listPublishedServices } from "@/lib/catalogue";
import { createEnquiryAction } from "../../../actions";
import { AdminModal } from "@/components/admin/modal";

export const metadata = { title: "New request — Administration" };

export default async function NewRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const flags = await searchParams;
  const publishedServices = await listPublishedServices();
  const serviceChoices = new Map(
    publishedServices.map((service) => [
      service.slug,
      service.name,
    ]),
  );
  for (const [slug, label] of [
    ["car-rental", "Car rental"],
    ["corporate-training", "Corporate training"],
    ["training-enquiry", "Course enquiry"],
    ["general", "Platform support"],
  ]) {
    if (!serviceChoices.has(slug)) serviceChoices.set(slug, label);
  }
  const journeys = Array.from(serviceChoices, ([slug, label]) => ({ slug, label }));

  return (
    <>
      <header className="adm__top">
        <div>
          <p className="adm-panel__aside" style={{ marginBottom: 8 }}>
            <Link href="/admin/enquiries">Enquiries</Link> / New
          </p>
          <h1 className="adm__title">Log a request</h1>
          <p className="adm__sub">
            Use this when a request arrives by telephone, email or in person. It is recorded with
            the same reference format and appears on the customer’s tracking page.
          </p>
        </div>
      </header>

      {flags.error === "details" ? (
        <p className="adm-login__error" role="alert">
          Check the required contact details, request type, and summary, then try again.
        </p>
      ) : null}

      <AdminModal
        triggerLabel="Open request form"
        title="Log a request"
        description="Record an enquiry received by telephone, email, in person or through another offline channel."
        defaultOpen
        closeHref="/admin/enquiries"
      >
      <form action={createEnquiryAction} className="adm-panel adm-form" style={{ maxWidth: 780 }}>
        <div className="adm-grid adm-grid--even" style={{ marginBottom: 0 }}>
          <div className="adm-form">
            <label htmlFor="service">Request type</label>
            <select id="service" name="service" className="adm-select" required defaultValue="">
              <option value="" disabled>
                Choose…
              </option>
              {journeys.map((journey) => (
                <option key={journey.slug} value={journey.slug}>
                  {journey.label}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-form">
            <label htmlFor="preferredContact">Preferred contact</label>
            <select id="preferredContact" name="preferredContact" className="adm-select" defaultValue="Either">
              <option>Email</option>
              <option>Telephone</option>
              <option>Either</option>
            </select>
          </div>

          <div className="adm-form">
            <label htmlFor="source">Request source</label>
            <select id="source" name="source" className="adm-select" defaultValue="office">
              <option value="phone">Telephone</option>
              <option value="email">Email</option>
              <option value="office">Office visit</option>
              <option value="meeting">Direct meeting</option>
              <option value="other">Other offline channel</option>
            </select>
          </div>

          <div className="adm-form">
            <label htmlFor="fullName">Full name</label>
            <input id="fullName" name="fullName" className="adm-input" required maxLength={120} />
          </div>

          <div className="adm-form">
            <label htmlFor="organisation">Organisation</label>
            <input id="organisation" name="organisation" className="adm-input" maxLength={160} />
          </div>

          <div className="adm-form">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" className="adm-input" required maxLength={190} />
          </div>

          <div className="adm-form">
            <label htmlFor="phone">Telephone</label>
            <input id="phone" name="phone" type="tel" className="adm-input" required maxLength={40} />
          </div>

          <div className="adm-form">
            <label htmlFor="location">Site or delivery location</label>
            <input id="location" name="location" className="adm-input" maxLength={300} />
          </div>

          <div className="adm-form">
            <label htmlFor="status">Initial stage</label>
            <select id="status" name="status" className="adm-select" defaultValue="new">
              {ENQUIRY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statusLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-form">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" className="adm-select" defaultValue="normal">
              {ENQUIRY_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-form">
            <label htmlFor="assignedTo">Owner</label>
            <input id="assignedTo" name="assignedTo" className="adm-input" placeholder="Who is handling it" maxLength={120} />
          </div>

          <div className="adm-form">
            <label htmlFor="dueAt">Target date</label>
            <input id="dueAt" name="dueAt" type="date" className="adm-input" />
          </div>
        </div>

        <div className="adm-form">
          <label htmlFor="summary">What the client needs</label>
          <textarea
            id="summary"
            name="summary"
            className="adm-textarea"
            required
            maxLength={4000}
            placeholder="The requirement as described, including anything agreed on the call."
          />
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
          <button type="submit" className="adm-btn adm-btn--primary">
            Save request
          </button>
          <Link href="/admin/enquiries" className="adm-btn adm-btn--quiet">
            Cancel
          </Link>
        </div>
      </form>
      </AdminModal>
    </>
  );
}
