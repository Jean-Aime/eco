import type { ReactNode } from "react";
import { createCustomerAction, updateCustomerAction } from "@/app/admin/actions";
import type { Customer } from "@/lib/customers";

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

function CustomerFields({ customer, prefix }: { customer?: Customer; prefix: string }) {
  return (
    <>
      <Field id={`${prefix}-name`} label="Full name">
        <input id={`${prefix}-name`} name="name" className="adm-input" required maxLength={120} defaultValue={customer?.name} />
      </Field>
      <Field id={`${prefix}-email`} label="Email address">
        <input id={`${prefix}-email`} name="email" type="email" className="adm-input" required maxLength={190} defaultValue={customer?.email} />
      </Field>
      <Field id={`${prefix}-phone`} label="Telephone">
        <input id={`${prefix}-phone`} name="phone" className="adm-input" maxLength={40} defaultValue={customer?.phone} />
      </Field>
      <Field id={`${prefix}-organisation`} label="Organisation">
        <input id={`${prefix}-organisation`} name="organisation" className="adm-input" maxLength={160} defaultValue={customer?.organisation} />
      </Field>
      <Field id={`${prefix}-notes`} label="Notes" wide>
        <textarea id={`${prefix}-notes`} name="notes" className="adm-textarea" rows={3} placeholder="Account context, billing contact, standing arrangements." defaultValue={customer?.notes} />
      </Field>
    </>
  );
}

export function CreateCustomerModalForm() {
  return (
    <form action={createCustomerAction} className="adm-form adm-form--modal-grid">
      <CustomerFields prefix="new-customer" />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Create customer</button>
      </div>
    </form>
  );
}

export function EditCustomerModalForm({
  customer,
  returnTo,
  error,
}: {
  customer: Customer;
  returnTo?: string;
  error?: string;
}) {
  return (
    <form action={updateCustomerAction} className="adm-form adm-form--modal-grid">
      <input type="hidden" name="id" value={customer.id} />
      {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
      {error ? (
        <p className="adm-form__alert" role="alert">
          {error}
        </p>
      ) : null}
      <CustomerFields customer={customer} prefix={`customer-${customer.id}`} />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">Save customer</button>
      </div>
    </form>
  );
}
