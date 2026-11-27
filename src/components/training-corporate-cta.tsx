import { RequestModal } from "@/components/request-modal";
import { corporateTrainingFields } from "@/content/enquiry-forms";

export function TrainingCorporateCta() {
  return (
    <aside className="training-corporate__cta">
      <div className="training-corporate__cta-copy">
        <span className="mono mono--sm">A proposal for your team</span>
        <h3>Start with what your people need to do.</h3>
        <p>
          A request starts a conversation; dates are not reserved until a proposal is accepted.
        </p>
      </div>
      <ul>
        <li>Roles and number of learners</li>
        <li>Skills or outcomes you need</li>
        <li>Preferred location and timing</li>
        <li>Certificate or reporting requirements</li>
      </ul>
      <RequestModal
        serviceSlug="corporate-training"
        fields={corporateTrainingFields}
        title="Request corporate training"
        note="Describe your team and outcomes. We will review the request and respond with a proposed programme, dates and quotation where appropriate."
        triggerLabel="Request corporate training"
      />
    </aside>
  );
}
