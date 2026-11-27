"use client";

import { EnquiryForm } from "@/components/enquiry-form";
import { generalFields } from "@/content/enquiry-forms";

export function ContactSupportForm() {
  return (
    <div className="contact-support">
      <EnquiryForm
        serviceSlug="general"
        fields={generalFields}
        heading="Platform support request"
        note="Please do not include passwords, full payment details or other sensitive account information."
        renderFields={({ fields, renderField }) => (
          <div className="contact-support__layout">
            <ol className="contact-support__steps" aria-label="Request form sections">
              <li>
                <span aria-hidden="true">01</span>
                <div>
                  <strong>Your details</strong>
                  <small>How we can reach you</small>
                </div>
              </li>
              <li>
                <span aria-hidden="true">02</span>
                <div>
                  <strong>The requirement</strong>
                  <small>What you need help with</small>
                </div>
              </li>
            </ol>

            <div className="contact-support__sections">
              <section
                className="contact-support__section"
                aria-labelledby="support-contact-heading"
              >
                <h2 id="support-contact-heading">Your details</h2>
                <div className="form__grid">{fields.slice(0, 5).map(renderField)}</div>
              </section>
              <section
                className="contact-support__section"
                aria-labelledby="support-requirement-heading"
              >
                <h2 id="support-requirement-heading">The requirement</h2>
                <div className="form__grid">{fields.slice(5).map(renderField)}</div>
              </section>
            </div>
          </div>
        )}
      />
    </div>
  );
}
