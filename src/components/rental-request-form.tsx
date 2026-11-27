"use client";

import type { EnquiryField } from "@/content/services";
import type { EnquiryValues } from "@/lib/enquiry";
import { EnquiryForm } from "@/components/enquiry-form";
import { RentalDatePicker } from "@/components/rental-date-picker";

export type RentalVehicleDetails = {
  name: string;
  category: string;
  imageUrl: string;
  seats: number;
  rateLabel: string;
};

const requestDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function displayDate(value: string) {
  return value ? requestDateFormat.format(new Date(`${value}T12:00:00`)) : "—";
}

function requestedDays(pickupDate: string, returnDate: string) {
  if (!pickupDate || !returnDate) return null;
  const pickup = new Date(`${pickupDate}T00:00:00`).getTime();
  const returned = new Date(`${returnDate}T00:00:00`).getTime();
  return Math.max(1, Math.round((returned - pickup) / 86_400_000));
}

export function RentalRequestForm({
  serviceSlug,
  fields,
  formId,
  initialValues,
  vehicle,
}: {
  serviceSlug: string;
  fields: EnquiryField[];
  formId: string;
  initialValues?: EnquiryValues;
  vehicle?: RentalVehicleDetails;
}) {
  return (
    <EnquiryForm
      serviceSlug={serviceSlug}
      fields={fields}
      initialValues={initialValues}
      submitLabel="Send rental request"
      formId={formId}
      scrollOnSuccess={false}
      renderFields={({ fields: schema, values, setValue, renderField }) => {
        const fieldsByName = new Map(schema.map((field) => [field.name, field]));
        const field = (name: string) => {
          const entry = fieldsByName.get(name);
          return entry ? renderField(entry) : null;
        };
        const days = requestedDays(values.pickupDate ?? "", values.returnDate ?? "");

        return (
          <>
            <div className="rental-request__layout">
              <div className="rental-request__main">
                {vehicle ? (
                  <article className="rental-request__vehicle">
                    <img
                      src={vehicle.imageUrl || "/media/fleet.jpg"}
                      alt={`${vehicle.name} vehicle`}
                    />
                    <div>
                      <p className="mono mono--sm">{vehicle.category || "Vehicle rental"}</p>
                      <h3>{vehicle.name}</h3>
                      <span>
                        {vehicle.seats > 0 ? `${vehicle.seats} seats · ` : ""}
                        {vehicle.rateLabel}
                      </span>
                    </div>
                  </article>
                ) : (
                  <div className="rental-request__vehicle rental-request__vehicle--empty">
                    <span className="mono mono--sm">Vehicle details</span>
                    <p>Tell us which vehicle type will suit your trip.</p>
                  </div>
                )}

                <RentalDatePicker
                  pickupDate={values.pickupDate ?? ""}
                  returnDate={values.returnDate ?? ""}
                  onChange={setValue}
                />

                <section className="rental-request__journey" aria-labelledby={`${formId}-journey`}>
                  <h3 id={`${formId}-journey`}>Journey details</h3>
                  <div className="form__grid">
                    {!vehicle ? (
                      <>
                        {field("vehicleCategory")}
                        {field("vehicle")}
                      </>
                    ) : null}
                    {field("pickupLocation")}
                    {field("usage")}
                    {field("passengers")}
                    {field("requests")}
                  </div>
                </section>
              </div>

              <aside className="rental-request__summary" aria-label="Rental request summary">
                <p className="mono mono--sm">Request summary</p>
                <dl className="rental-request__dates">
                  <div>
                    <dt>Pickup</dt>
                    <dd>{displayDate(values.pickupDate ?? "")}</dd>
                  </div>
                  <div>
                    <dt>Return</dt>
                    <dd>{displayDate(values.returnDate ?? "")}</dd>
                  </div>
                </dl>
                <div className="rental-request__times">
                  {field("pickupTime")}
                  {field("returnTime")}
                </div>
                <div className="rental-request__driver">{field("driver")}</div>
                <div className="rental-request__days">
                  <span>Requested days</span>
                  <strong>{days ?? "—"}</strong>
                </div>
                <p className="rental-request__rate">
                  {!vehicle || vehicle.rateLabel === "Rate on request"
                    ? "The team will confirm the daily rate."
                    : `Published daily rate: ${vehicle.rateLabel}.`}
                </p>
                <p className="rental-request__disclaimer">
                  No payment or reservation is made here. Availability, final rate and any driver
                  terms are confirmed by staff.
                </p>
              </aside>
            </div>

            <section
              className="rental-request__contact"
              aria-labelledby={`${formId}-contact`}
            >
              <h3 id={`${formId}-contact`}>Your contact details</h3>
              <div className="form__grid">
                {schema
                  .filter((entry) =>
                    ["fullName", "organisation", "email", "phone", "preferredContact"].includes(
                      entry.name,
                    ),
                  )
                  .map(renderField)}
              </div>
            </section>
          </>
        );
      }}
    />
  );
}
