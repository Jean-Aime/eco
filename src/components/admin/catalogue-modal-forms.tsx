import type { ReactNode } from "react";
import {
  createCourseAction,
  createServiceAction,
  updateCourseAction,
  updateServiceAction,
} from "@/app/admin/catalogue-actions";
import { createVehicleAction, updateVehicleAction } from "@/app/admin/rental-actions";
import type { CourseRecord, ServiceRecord, VehicleRecord } from "@/lib/catalogue";
import { AdminImageField } from "@/components/admin/image-field";
import { AdminImageGalleryField } from "@/components/admin/image-gallery-field";

function Field({
  id,
  label,
  wide = false,
  children,
}: {
  id: string;
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`adm-form__field${wide ? " adm-form__field--wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

function FormAlert({ message }: { message?: string }) {
  return message ? (
    <p className="adm-form__alert" role="alert">
      {message}
    </p>
  ) : null;
}

export function serviceFormErrorMessage(error?: string): string | undefined {
  const messages: Record<string, string> = {
    slug: "Another service already uses that URL slug. Choose a different one.",
    details:
      "A service needs a name, and its slug may only contain lowercase letters, numbers and hyphens.",
    image: "Use a valid HTTP(S) image link or upload an image file.",
    preparation: "Each preparation item must use “Label | description” on its own line.",
    benefits: "Each benefit must use “Title | description” on its own line.",
    faqs: "Each FAQ must use “Question | answer” on its own line.",
  };
  return error ? messages[error] : undefined;
}

function ServiceFields({
  service,
  sortOrder,
  prefix,
}: {
  service?: ServiceRecord;
  sortOrder: number;
  prefix: string;
}) {
  return (
    <>
      <details className="adm-service-form-group" open>
        <summary>
          <span>Service identity and hero</span>
          <small>Catalogue card, page heading, summary and image</small>
        </summary>
        <div className="adm-form adm-form--modal-grid adm-service-form-group__fields">
          <Field id={`${prefix}-name`} label="Service name">
            <input id={`${prefix}-name`} name="name" className="adm-input" required maxLength={160} defaultValue={service?.name} />
          </Field>
          <Field id={`${prefix}-code`} label="Catalogue code">
            <input id={`${prefix}-code`} name="code" className="adm-input" maxLength={10} placeholder="For example 09" defaultValue={service?.code} />
          </Field>
          <Field id={`${prefix}-slug`} label="URL slug">
            <input id={`${prefix}-slug`} name="slug" className="adm-input" maxLength={80} placeholder="Leave blank to derive from the name" defaultValue={service?.slug} />
          </Field>
          <Field id={`${prefix}-category`} label="Category">
            <input id={`${prefix}-category`} name="category" className="adm-input" maxLength={80} placeholder="Advisory, Logistics, Field operations…" defaultValue={service?.category} />
          </Field>
          <Field id={`${prefix}-short`} label="One-line summary" wide>
            <input id={`${prefix}-short`} name="short" className="adm-input" maxLength={400} placeholder="Shown in the homepage service catalogue" defaultValue={service?.short} />
          </Field>
          <Field id={`${prefix}-tagline`} label="Service-page tagline" wide>
            <input id={`${prefix}-tagline`} name="tagline" className="adm-input" maxLength={400} defaultValue={service?.tagline} />
          </Field>
          <Field id={`${prefix}-summary`} label="Description" wide>
            <textarea id={`${prefix}-summary`} name="summary" className="adm-textarea" rows={3} placeholder="What the service is, in a paragraph." defaultValue={service?.summary} />
          </Field>
          <div className="adm-form__field adm-form__field--wide">
            <AdminImageField initialValue={service?.imageUrl} />
          </div>
          <Field id={`${prefix}-imageAlt`} label="Image alt text">
            <input id={`${prefix}-imageAlt`} name="imageAlt" className="adm-input" maxLength={500} defaultValue={service?.imageAlt} />
          </Field>
          <Field id={`${prefix}-imageCaption`} label="Image caption">
            <input id={`${prefix}-imageCaption`} name="imageCaption" className="adm-input" maxLength={500} defaultValue={service?.imageCaption} />
          </Field>
          <Field id={`${prefix}-sortOrder`} label="Display order">
            <input id={`${prefix}-sortOrder`} name="sortOrder" className="adm-input" type="number" min={0} defaultValue={service?.sortOrder ?? sortOrder} />
          </Field>
          <label className="adm-form__check">
            <input id={`${prefix}-active`} name="active" type="checkbox" value="1" defaultChecked={service?.active ?? true} />
            Publish on the public site
          </label>
        </div>
      </details>

      <details className="adm-service-form-group" open>
        <summary>
          <span>Service coverage and preparation</span>
          <small>Manage the numbered details displayed on the public page</small>
        </summary>
        <div className="adm-form adm-form--modal-grid adm-service-form-group__fields">
          <Field id={`${prefix}-deliverables`} label="What this service covers — one per line" wide>
            <textarea id={`${prefix}-deliverables`} name="deliverables" className="adm-textarea" rows={4} placeholder={"Site review\nWritten risk assessments\nAudit preparation support"} defaultValue={service?.deliverables.join("\n")} />
          </Field>
          <Field id={`${prefix}-audience`} label="Who this is for — one per line" wide>
            <textarea id={`${prefix}-audience`} name="audience" className="adm-textarea" rows={4} placeholder={"Construction sites\nLogistics operators"} defaultValue={service?.audience.join("\n")} />
          </Field>
          <Field id={`${prefix}-preparation`} label="What to have ready — Label | description, one per line" wide>
            <textarea
              id={`${prefix}-preparation`}
              name="preparation"
              className="adm-textarea adm-service-form-textarea"
              rows={5}
              placeholder={"The operation | What has to be lifted, from where to where, and why.\nLoad information | Weight, dimensions and lifting points."}
              defaultValue={service?.preparation.map(({ label, body }) => `${label} | ${body}`).join("\n")}
            />
          </Field>
        </div>
      </details>

      <details className="adm-service-form-group">
        <summary>
          <span>Benefits, FAQs and next steps</span>
          <small>Each structured entry uses one line in the format shown</small>
        </summary>
        <div className="adm-form adm-form--modal-grid adm-service-form-group__fields">
          <Field id={`${prefix}-benefits`} label="Benefits — Title | description, one per line" wide>
            <textarea
              id={`${prefix}-benefits`}
              name="benefits"
              className="adm-textarea adm-service-form-textarea"
              rows={5}
              placeholder={"Clear scope | The work is shaped around your requirement.\nEarly planning | Constraints are surfaced before delivery."}
              defaultValue={service?.benefits.map(({ title, body }) => `${title} | ${body}`).join("\n")}
            />
          </Field>
          <Field id={`${prefix}-faqs`} label="FAQs — Question | answer, one per line" wide>
            <textarea
              id={`${prefix}-faqs`}
              name="faqs"
              className="adm-textarea adm-service-form-textarea"
              rows={6}
              placeholder={"What should I include? | Describe the requirement, location and timing.\nDoes an enquiry confirm a booking? | No, details are agreed before work begins."}
              defaultValue={service?.faqs.map(({ question, answer }) => `${question} | ${answer}`).join("\n")}
            />
          </Field>
          <Field id={`${prefix}-nextStep`} label="Next step">
            <input id={`${prefix}-nextStep`} name="nextStep" className="adm-input" maxLength={500} defaultValue={service?.nextStep} />
          </Field>
          <Field id={`${prefix}-responseTime`} label="Response time">
            <input id={`${prefix}-responseTime`} name="responseTime" className="adm-input" maxLength={255} defaultValue={service?.responseTime} />
          </Field>
          <Field id={`${prefix}-confirmationNote`} label="Confirmation note" wide>
            <textarea id={`${prefix}-confirmationNote`} name="confirmationNote" className="adm-textarea" rows={2} defaultValue={service?.confirmationNote} />
          </Field>
          <Field id={`${prefix}-formNote`} label="Important note or disclaimer" wide>
            <textarea id={`${prefix}-formNote`} name="formNote" className="adm-textarea" rows={2} defaultValue={service?.formNote} />
          </Field>
        </div>
      </details>
    </>
  );
}

export function CreateServiceModalForm({
  sortOrder,
  error,
}: {
  sortOrder: number;
  error?: string;
}) {
  return (
    <form action={createServiceAction} className="adm-form adm-form--service-modal">
      <FormAlert message={error} />
      <ServiceFields sortOrder={sortOrder} prefix="new-service" />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Add service</button>
      </div>
    </form>
  );
}

export function EditServiceModalForm({
  service,
  returnTo,
  error,
}: {
  service: ServiceRecord;
  returnTo?: string;
  error?: string;
}) {
  return (
    <form action={updateServiceAction} className="adm-form adm-form--service-modal">
      <input type="hidden" name="id" value={service.id} />
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <FormAlert message={error} />
      <ServiceFields service={service} sortOrder={service.sortOrder} prefix={`service-${service.id}`} />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Save service</button>
      </div>
    </form>
  );
}

function CourseFields({
  course,
  sortOrder,
  prefix,
}: {
  course?: CourseRecord;
  sortOrder: number;
  prefix: string;
}) {
  return (
    <>
      <Field id={`${prefix}-code`} label="Course code">
        <input id={`${prefix}-code`} name="code" className="adm-input" required maxLength={16} placeholder="For example TR-15" defaultValue={course?.code} />
      </Field>
      <Field id={`${prefix}-title`} label="Course title">
        <input id={`${prefix}-title`} name="title" className="adm-input" required maxLength={160} defaultValue={course?.title} />
      </Field>
      <Field id={`${prefix}-category`} label="Category">
        <input id={`${prefix}-category`} name="category" className="adm-input" maxLength={80} placeholder="Core safety, Work at height, Supervisory…" defaultValue={course?.category} />
      </Field>
      <Field id={`${prefix}-level`} label="Level">
        <select id={`${prefix}-level`} name="level" className="adm-select" defaultValue={course?.level ?? "Awareness"}>
          <option>Awareness</option>
          <option>Operator</option>
          <option>Supervisor</option>
        </select>
      </Field>
      <Field id={`${prefix}-durationHours`} label="Duration in hours">
        <input id={`${prefix}-durationHours`} name="durationHours" className="adm-input" type="number" min={0} defaultValue={course?.durationHours ?? 8} />
      </Field>
      <Field id={`${prefix}-formats`} label="Delivery formats">
        <input id={`${prefix}-formats`} name="formats" className="adm-input" maxLength={160} placeholder="Classroom, Onsite, Online, Blended" defaultValue={course?.formats.join(", ")} />
      </Field>
      <Field id={`${prefix}-feeRwf`} label="Fee per participant (RWF)">
        <input id={`${prefix}-feeRwf`} name="feeRwf" className="adm-input" type="number" min={0} placeholder="Leave blank for quotation" defaultValue={course?.feeRwf ?? ""} />
      </Field>
      <Field id={`${prefix}-certificate`} label="Certificate issued">
        <input id={`${prefix}-certificate`} name="certificate" className="adm-input" maxLength={160} placeholder="Certificate of completion" defaultValue={course?.certificate} />
      </Field>
      <Field id={`${prefix}-summary`} label="Course description — shown on the public detail page" wide>
        <textarea id={`${prefix}-summary`} name="summary" className="adm-textarea" rows={4} placeholder="Describe what the course covers and what learners can expect." defaultValue={course?.summary} />
      </Field>
      <Field id={`${prefix}-outcomes`} label="Learning outcomes — one per line">
        <textarea id={`${prefix}-outcomes`} name="outcomes" className="adm-textarea" rows={2} placeholder={"Identify the hazards of the task\nSelect the correct equipment"} defaultValue={course?.outcomes.join("\n")} />
      </Field>
      <Field id={`${prefix}-audience`} label="Who it is for">
        <input id={`${prefix}-audience`} name="audience" className="adm-input" maxLength={500} placeholder="Supervisors, technicians, new starters…" defaultValue={course?.audience} />
      </Field>
      <Field id={`${prefix}-sortOrder`} label="Display order">
        <input id={`${prefix}-sortOrder`} name="sortOrder" className="adm-input" type="number" min={0} defaultValue={course?.sortOrder ?? sortOrder} />
      </Field>
      <div className="adm-form__field adm-form__field--wide">
        <AdminImageField initialValue={course?.imageUrl} />
      </div>
      <label className="adm-form__check adm-form__field--wide">
        <input id={`${prefix}-active`} name="active" type="checkbox" value="1" defaultChecked={course?.active ?? true} />
        Publish on the public training page
      </label>
    </>
  );
}

export function CreateCourseModalForm({ sortOrder }: { sortOrder: number }) {
  return (
    <form action={createCourseAction} className="adm-form adm-form--modal-grid">
      <CourseFields sortOrder={sortOrder} prefix="new-course" />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Add course</button>
      </div>
    </form>
  );
}

export function EditCourseModalForm({
  course,
  returnTo,
  error,
}: {
  course: CourseRecord;
  returnTo?: string;
  error?: string;
}) {
  return (
    <form action={updateCourseAction} className="adm-form adm-form--modal-grid">
      <input type="hidden" name="id" value={course.id} />
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <FormAlert message={error} />
      <CourseFields course={course} sortOrder={course.sortOrder} prefix={`course-${course.id}`} />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Save course</button>
      </div>
    </form>
  );
}

function VehicleFields({
  vehicle,
  sortOrder,
  prefix,
}: {
  vehicle?: VehicleRecord;
  sortOrder: number;
  prefix: string;
}) {
  return (
    <>
      <Field id={`${prefix}-name`} label="Vehicle">
        <input id={`${prefix}-name`} name="name" className="adm-input" required maxLength={160} placeholder="For example Toyota Hiace" defaultValue={vehicle?.name} />
      </Field>
      <Field id={`${prefix}-category`} label="Category">
        <select id={`${prefix}-category`} name="category" className="adm-select" defaultValue={vehicle?.category || "SUV / 4x4"}>
          <option>Saloon</option>
          <option>SUV / 4x4</option>
          <option>Pickup</option>
          <option>Minibus</option>
          <option>Bus</option>
        </select>
      </Field>
      <Field id={`${prefix}-seats`} label="Passenger seats">
        <input id={`${prefix}-seats`} name="seats" className="adm-input" type="number" min={0} max={80} defaultValue={vehicle?.seats ?? 5} />
      </Field>
      <Field id={`${prefix}-transmission`} label="Transmission">
        <select id={`${prefix}-transmission`} name="transmission" className="adm-select" defaultValue={vehicle?.transmission || "Manual"}>
          <option>Manual</option>
          <option>Automatic</option>
        </select>
      </Field>
      <Field id={`${prefix}-fuel`} label="Fuel">
        <select id={`${prefix}-fuel`} name="fuel" className="adm-select" defaultValue={vehicle?.fuel || "Diesel"}>
          <option>Diesel</option>
          <option>Petrol</option>
          <option>Hybrid</option>
        </select>
      </Field>
      <Field id={`${prefix}-rateRwf`} label="Daily rate in RWF">
        <input id={`${prefix}-rateRwf`} name="rateRwf" className="adm-input" type="number" min={0} placeholder="Leave blank for rate on request" defaultValue={vehicle?.rateRwf ?? ""} />
      </Field>
      <Field id={`${prefix}-summary`} label="Description" wide>
        <textarea id={`${prefix}-summary`} name="summary" className="adm-textarea" rows={2} maxLength={500} placeholder="Terrain, luggage, crew size." defaultValue={vehicle?.summary} />
      </Field>
      <Field id={`${prefix}-features`} label="Features and amenities" wide>
        <textarea
          id={`${prefix}-features`}
          name="features"
          className="adm-textarea"
          rows={4}
          maxLength={2592}
          placeholder="One verified feature per line (up to 16 lines, 160 characters each)."
          defaultValue={vehicle?.features.join("\n")}
        />
      </Field>
      <Field id={`${prefix}-rentalTerms`} label="Rental terms and conditions" wide>
        <textarea
          id={`${prefix}-rentalTerms`}
          name="rentalTerms"
          className="adm-textarea"
          rows={4}
          maxLength={4824}
          placeholder="One verified condition per line. Leave empty until terms are confirmed."
          defaultValue={vehicle?.rentalTerms.join("\n")}
        />
      </Field>
      <div className="adm-form__field adm-form__field--wide">
        <AdminImageField initialValue={vehicle?.imageUrl} />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <AdminImageGalleryField initialValues={vehicle?.galleryImages} />
      </div>
      <Field id={`${prefix}-sortOrder`} label="Display order">
        <input id={`${prefix}-sortOrder`} name="sortOrder" className="adm-input" type="number" min={0} defaultValue={vehicle?.sortOrder ?? sortOrder} />
      </Field>
      <label className="adm-form__check adm-form__field--wide">
        <input id={`${prefix}-active`} name="active" type="checkbox" value="1" defaultChecked={vehicle?.active ?? true} />
        Publish on the public site
      </label>
    </>
  );
}

export function CreateVehicleModalForm({ sortOrder }: { sortOrder: number }) {
  return (
    <form action={createVehicleAction} className="adm-form adm-form--modal-grid">
      <VehicleFields sortOrder={sortOrder} prefix="new-vehicle" />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Add vehicle</button>
      </div>
    </form>
  );
}

export function EditVehicleModalForm({
  vehicle,
  returnTo,
  error,
}: {
  vehicle: VehicleRecord;
  returnTo?: string;
  error?: string;
}) {
  return (
    <form action={updateVehicleAction} className="adm-form adm-form--modal-grid">
      <input type="hidden" name="id" value={vehicle.id} />
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      <FormAlert message={error} />
      <VehicleFields vehicle={vehicle} sortOrder={vehicle.sortOrder} prefix={`vehicle-${vehicle.id}`} />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Save vehicle</button>
      </div>
    </form>
  );
}
