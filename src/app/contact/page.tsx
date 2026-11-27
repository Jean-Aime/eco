import type { Metadata } from "next";
import Link from "next/link";
import { ContactSupportForm } from "@/components/contact-support-form";
import { getPublicCompanySettings } from "@/lib/company-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Platform support",
  description:
    "Get help with your EcoHealth platform account, a submitted request, accessibility or a technical issue.",
  alternates: { canonical: "/contact" },
};

const supportSteps = [
  {
    label: "We log your support request",
    body: "Your message is recorded with a reference so you can follow up with the team.",
  },
  {
    label: "The right person reviews it",
    body: "A staff member checks the issue and may contact you for details needed to investigate.",
  },
  {
    label: "We respond with the next step",
    body: "We will explain what we can resolve or where your request has been routed.",
  },
];

export default async function ContactPage() {
  const company = await getPublicCompanySettings();
  const contactDetailsUnverified =
    !company.addressVerified || !company.phoneVerified || !company.emailVerified;
  const mapQuery =
    company.addressLine || [company.district, company.city, company.country].filter(Boolean).join(", ");
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <>
      <section className="page-head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>Platform support</span>
          </nav>
          <div className="cols">
            <div className="g-c">
              <h1 className="display page-head__title">
                How can we help?
              </h1>
            </div>
            <div className="g-d">
              <p className="lede" style={{ marginTop: 8 }}>
                Contact us for help using the platform, managing your account, following up on a
                submitted request, or reporting a technical or accessibility issue.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="cols">
            <div className="g-c">
              <div className="note" style={{ marginBottom: 34 }}>
                <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                  Office
                </p>
                <p className="h3" style={{ marginTop: 8, fontSize: "1.3rem" }}>
                  {company.addressLine}
                </p>
                {!company.addressVerified ? (
                  <p className="small dim" style={{ marginTop: 8 }}>
                    Street, plot number and postal address are being confirmed with the company.
                  </p>
                ) : null}
              </div>

              <dl className="rows rows--defs">
                {[
                  { label: "Telephone", value: company.phone, href: `tel:${company.phone.replace(/\s/g, "")}` },
                  { label: "Email", value: company.email, href: `mailto:${company.email}` },
                  { label: "Office hours", value: company.hours },
                  { label: "Support", value: "Reviewed during office hours" },
                ].map((item) => (
                  <div className="rows__item" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>
                      {item.href ? (
                        <a href={item.href} className="text-link">
                          {item.value}
                        </a>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              {contactDetailsUnverified ? <div className="note" style={{ marginTop: 34 }}>
                <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                  Pending verification
                </p>
                <p className="small dim" style={{ marginTop: 8, marginBottom: 0 }}>
                  Some company contact details are still placeholders. Updates saved in the
                  administration area appear here once they are confirmed.
                </p>
              </div> : null}

              <section className="contact-map" aria-labelledby="contact-map-title">
                <div className="contact-map__head">
                  <div>
                    <p className="mono mono--sm">Find us</p>
                    <h2 id="contact-map-title">Office location</h2>
                  </div>
                  <a href={mapUrl} target="_blank" rel="noreferrer">
                    Open in Google Maps
                  </a>
                </div>
                <div className="contact-map__frame">
                  <iframe
                    src={mapEmbedUrl}
                    title={
                      company.addressVerified
                        ? "Map showing the EcoHealth office location"
                        : "Approximate map of the EcoHealth office area"
                    }
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <p className="contact-map__note">
                  {company.addressVerified
                    ? "The map uses the office address currently saved in our contact details."
                    : "Approximate area only. The exact office location is still being confirmed."}
                </p>
              </section>

            </div>

            <div className="g-d">
              <ContactSupportForm />
            </div>
          </div>
        </div>
      </section>

      <section className="section paper-2">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">—</span>
              <span className="eyebrow">What happens next</span>
            </div>
          </div>
          <div className="cols">
            <div className="g-a">
              <div className="steps">
                {supportSteps.map((step, i) => (
                  <div className="step" key={step.label}>
                    <span className="step__num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="step__label">{step.label}</span>
                    <span className="step__body">{step.body}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="g-b">
              <div className="note">
                <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                  Response
                </p>
                <p className="small dim" style={{ marginTop: 8 }}>
                  Support requests are reviewed during office hours and normally answered within
                  two working days. If the issue prevents you from using the platform, call the
                  office as well — the form is not monitored outside working hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="privacy">
        <div className="shell">
          <div className="cols">
            <div className="g-c">
              <p className="mono mono--sm" style={{ color: "var(--green)" }}>
                Privacy
              </p>
              <h2 className="h2" style={{ marginTop: 14 }}>
                How support data is handled.
              </h2>
            </div>
            <div className="g-d">
              <p className="small dim">
                When you submit a support request, we store the details you provide — your name,
                organisation, contact details and the description of the issue — so staff can
                review it and respond. The submission is recorded with a reference number and a
                timestamp.
              </p>
              <p className="small dim">
                The information is used to respond to your support request and manage any follow-up.
                It is not sold, and it is not shared with third parties for
                marketing. Access is restricted to staff who need it in order to respond.
              </p>
              <p className="small dim">
                You can ask for your support request to be corrected or deleted by contacting the office
                and quoting your reference. A formal privacy notice, retention period and data
                controller statement will be published before launch, once confirmed with the
                company. This page is a working draft, not a legal policy.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
