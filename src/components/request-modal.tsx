"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "@/components/icons";
import type { EnquiryField } from "@/content/services";
import type { EnquiryValues } from "@/lib/enquiry";
import { EnquiryForm } from "@/components/enquiry-form";
import {
  RentalRequestForm,
  type RentalVehicleDetails,
} from "@/components/rental-request-form";

export function RequestModal({
  serviceSlug,
  fields,
  title,
  note,
  triggerLabel,
  triggerClassName = "btn btn--lime btn--lg",
  initialValues,
  variant = "standard",
  vehicle,
}: {
  serviceSlug: string;
  fields: EnquiryField[];
  title: string;
  note: string;
  triggerLabel: string;
  triggerClassName?: string;
  initialValues?: EnquiryValues;
  variant?: "standard" | "rental";
  vehicle?: RentalVehicleDetails;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [mounted, setMounted] = useState(false);
  const [formInstance, setFormInstance] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  function open() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setFormInstance((current) => current + 1);
    dialog.showModal();
  }

  function close() {
    if (dialogRef.current?.open) dialogRef.current.close();
  }

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        onClick={open}
        aria-haspopup="dialog"
      >
        {triggerLabel}
        <ArrowRight />
      </button>
      {mounted
        ? createPortal(
            <dialog
              ref={dialogRef}
              className={`request-modal on-dark${variant === "rental" ? " request-modal--rental" : ""}`}
              aria-labelledby={`${id}-title`}
              onClick={(event) => {
                if (event.target === event.currentTarget) close();
              }}
            >
              <div className="request-modal__panel">
                <header className="request-modal__header">
                  <div>
                    <p className="mono mono--sm">
                      {variant === "rental"
                        ? "Vehicle request · Staff reviewed"
                        : "Request · Staff reviewed"}
                    </p>
                    <h2 id={`${id}-title`}>{title}</h2>
                    <p className="request-modal__note">{note}</p>
                  </div>
                  <button
                    type="button"
                    className="request-modal__close"
                    onClick={close}
                    aria-label="Close request form"
                  >
                    ×
                  </button>
                </header>
                <div className="request-modal__body">
                  {variant === "rental" ? (
                    <RentalRequestForm
                      key={`${serviceSlug}-${formInstance}`}
                      serviceSlug={serviceSlug}
                      fields={fields}
                      formId={`${id}-${formInstance}`}
                      initialValues={initialValues}
                      vehicle={vehicle}
                    />
                  ) : (
                    <EnquiryForm
                      key={`${serviceSlug}-${formInstance}`}
                      serviceSlug={serviceSlug}
                      fields={fields}
                      initialValues={initialValues}
                      submitLabel="Send request"
                      formId={`${id}-${formInstance}`}
                      scrollOnSuccess={false}
                    />
                  )}
                </div>
              </div>
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}
