"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { EnquiryField } from "@/content/services";
import { ArrowRight } from "@/components/icons";
import type { ReactNode } from "react";
import {
  allFields,
  initialState,
  validateValues,
  type EnquiryValues,
} from "@/lib/enquiry";

type Status = "idle" | "sending" | "done" | "error";

export type EnquiryFormFieldRendererProps = {
  fields: EnquiryField[];
  values: EnquiryValues;
  errors: Record<string, string>;
  setValue: (name: string, value: string) => void;
  renderField: (field: EnquiryField) => ReactNode;
};

export function EnquiryForm({
  serviceSlug,
  fields,
  heading,
  note,
  submitLabel = "Submit enquiry",
  resetLabel = "Send another enquiry",
  initialValues,
  formId,
  scrollOnSuccess = true,
  renderFields,
}: {
  serviceSlug: string;
  fields: EnquiryField[];
  heading?: string;
  note?: string;
  submitLabel?: string;
  resetLabel?: string;
  initialValues?: EnquiryValues;
  formId?: string;
  scrollOnSuccess?: boolean;
  renderFields?: (props: EnquiryFormFieldRendererProps) => ReactNode;
}) {
  const isPlatformSupport = serviceSlug === "general";
  const schema = allFields(fields);
  const [values, setValues] = useState<EnquiryValues>(() => ({
    ...initialState(fields),
    ...initialValues,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [reference, setReference] = useState("");
  const [failure, setFailure] = useState("");
  const formRef = useRef<HTMLFormElement | null>(null);
  const honeypot = useRef<HTMLInputElement | null>(null);
  const fieldIdPrefix = formId ?? serviceSlug;

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function focusFirstInvalid(nextErrors: Record<string, string>) {
    const first = schema.find((field) => nextErrors[field.name]);
    if (!first || !formRef.current) return;
    const el =
      formRef.current.querySelector<HTMLElement>(`[name="${first.name}"]`) ??
      formRef.current.querySelector<HTMLElement>(`[data-field-target="${first.name}"]`);
    el?.focus();
  }

  function renderField(field: EnquiryField) {
    return (
      <Field
        key={field.name}
        field={field}
        value={values[field.name] ?? ""}
        error={errors[field.name]}
        onChange={set}
        formId={fieldIdPrefix}
      />
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure("");

    const nextErrors = validateValues(schema, values);
    if (!consent) nextErrors.consent = "Please confirm you agree to be contacted.";
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(nextErrors);
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: serviceSlug,
          values,
          consent,
          website: honeypot.current?.value ?? "",
        }),
      });

      if (response.status === 422) {
        const data = (await response.json()) as { errors?: Record<string, string> };
        setErrors(data.errors ?? {});
        setStatus("idle");
        focusFirstInvalid(data.errors ?? {});
        return;
      }

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setFailure(
          data.error ??
            "The enquiry could not be submitted. Please try again, or email the office directly.",
        );
        setStatus("error");
        return;
      }

      const data = (await response.json()) as { reference: string };
      setReference(data.reference);
      setStatus("done");
      if (scrollOnSuccess) {
        window.scrollTo({ top: window.scrollY - 80, behavior: "smooth" });
      }
    } catch {
      setFailure(
        "The enquiry could not be sent — check your connection and try again, or email the office directly.",
      );
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="form" role="status" aria-live="polite">
        <div className="form__status form__status--ok">
          <span className="eyebrow" style={{ color: "var(--green)" }}>
            Enquiry received
          </span>
          <h3 className="h3">Thank you — your enquiry is logged.</h3>
          <p className="small dim" style={{ margin: 0 }}>
            Keep this reference. It identifies your enquiry if you need to call the office.
          </p>
          <p className="ref" style={{ margin: "6px 0 0" }}>
            {reference}
          </p>
        </div>

        <div className="defs" style={{ marginTop: 8 }}>
          <div className="def">
            <span className="def__num">01</span>
            <div className="def__body">
              <h4 className="h4">Internal review</h4>
              <p>
                {isPlatformSupport
                  ? "A member of our team reviews the support request. Expect a response during office hours — normally within two working days."
                  : "The enquiry is assigned to the person responsible for this service area. Expect a response during office hours — normally within two working days."}
              </p>
            </div>
          </div>
          <div className="def">
            <span className="def__num">02</span>
            <div className="def__body">
              <h4 className="h4">We contact you</h4>
              <p>
                {isPlatformSupport
                  ? "We may contact you to confirm details needed to investigate and explain what happens next."
                  : "We will use your preferred contact method to confirm details, ask anything missing and explain what happens next."}
              </p>
            </div>
          </div>
          <div className="def">
            <span className="def__num">03</span>
            <div className="def__body">
              <h4 className="h4">{isPlatformSupport ? "Resolution or next step" : "Written scope"}</h4>
              <p>
                {isPlatformSupport
                  ? "We will tell you what we can resolve or where your request has been routed."
                  : "Where work is proposed, you receive it in writing with scope, timing and price. A submission here does not create a contract."}
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 10 }}>
          <Link href={`/track?reference=${encodeURIComponent(reference)}`} className="btn btn--dark">
            Track this request <ArrowRight />
          </Link>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setValues({ ...initialState(fields), ...initialValues });
              setConsent(false);
              setReference("");
              setStatus("idle");
            }}
          >
            {resetLabel}
          </button>
          <Link href="/" className="btn btn--ghost">
            Return to homepage <ArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
      {heading && (
        <div className="enquiry__head">
          <h3 className="h3" style={{ marginBottom: note ? 10 : 0 }}>
            {heading}
          </h3>
          {note && (
            <p className="small dim" style={{ margin: 0 }}>
              {note}
            </p>
          )}
        </div>
      )}

      {renderFields ? (
        renderFields({ fields: schema, values, errors, setValue: set, renderField })
      ) : (
        <>
          <p className="mono mono--sm" style={{ color: "var(--slate-dim)", margin: 0 }}>
            01 — Your details
          </p>
          <div className="form__grid">
            {schema
              .filter((field) => field.name !== "__none")
              .slice(0, 5)
              .map(renderField)}
          </div>

          <p
            className="mono mono--sm"
            style={{ color: "var(--slate-dim)", margin: "14px 0 0" }}
          >
            02 — The requirement
          </p>
          <div className="form__grid">{schema.slice(5).map(renderField)}</div>
        </>
      )}

      <div className="hp" aria-hidden="true">
        <label htmlFor={`hp-${fieldIdPrefix}`}>Leave this field empty</label>
        <input ref={honeypot} id={`hp-${fieldIdPrefix}`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="check">
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            setErrors((current) => {
              const next = { ...current };
              delete next.consent;
              return next;
            });
          }}
          aria-invalid={errors.consent ? true : undefined}
        />
        <span>
          I agree that EcoHealth &amp; Transport Solutions Ltd may contact me about this
          enquiry and hold these details for that purpose. See{" "}
          <Link href="/contact#privacy" className="text-link">
            how enquiries are handled
          </Link>
          .
        </span>
      </label>
      {errors.consent && <p className="field__error" style={{ margin: "-10px 0 0" }}>{errors.consent}</p>}

      {(failure || status === "error") && (
        <div className="form__status form__status--err" role="alert">
          <p className="small" style={{ margin: 0 }}>
            {failure}
          </p>
        </div>
      )}

      <div className="form__foot">
        <button type="submit" className="btn btn--lime btn--lg" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : submitLabel}
          {status !== "sending" && <ArrowRight />}
        </button>
        <p className="mono mono--sm" style={{ color: "var(--slate-dim)", margin: 0, maxWidth: "34ch" }}>
          {serviceSlug === "car-rental"
            ? "No payment or reservation is taken. Staff will confirm availability, rate and terms."
            : "Enquiries are reviewed by staff. Submitting does not confirm a booking or contract."}
        </p>
      </div>
    </form>
  );
}

function Field({
  field,
  value,
  error,
  onChange,
  formId,
}: {
  field: EnquiryField;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
  formId: string;
}) {
  const id = `${formId}-${field.name}`;
  const describedBy = [field.hint ? `${id}-hint` : null, error ? `${id}-err` : null]
    .filter(Boolean)
    .join(" ");

  const common = {
    id,
    name: field.name,
    value,
    required: field.required,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": describedBy || undefined,
  };

  return (
    <div className={`field${field.full ? " field--full" : ""}${error ? " field--invalid" : ""}`}>
      <label htmlFor={id}>
        {field.label}
        {field.required ? (
          <span className="req" aria-hidden="true">
            *
          </span>
        ) : (
          <span style={{ textTransform: "none", letterSpacing: 0, opacity: 0.7 }}>optional</span>
        )}
      </label>

      {field.type === "textarea" ? (
        <textarea {...common} rows={4} placeholder={field.placeholder} onChange={(e) => onChange(field.name, e.target.value)} />
      ) : field.type === "select" ? (
        <select {...common} onChange={(e) => onChange(field.name, e.target.value)}>
          <option value="">Select…</option>
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          type={field.type}
          placeholder={field.placeholder}
          autoComplete={
            field.type === "email"
              ? "email"
              : field.type === "tel"
                ? "tel"
                : field.name === "fullName"
                  ? "name"
                  : field.name === "organisation"
                    ? "organization"
                    : "off"
          }
          onChange={(e) => onChange(field.name, e.target.value)}
        />
      )}

      {field.hint && (
        <span className="field__hint" id={`${id}-hint`}>
          {field.hint}
        </span>
      )}
      {error && (
        <span className="field__error" id={`${id}-err`}>
          {error}
        </span>
      )}
    </div>
  );
}
