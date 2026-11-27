import type { EnquiryField } from "@/content/services";

/**
 * Shared enquiry schema and validation.
 *
 * This module is imported by both the browser form and the server route, so the
 * same rules run twice. The server copy is authoritative: nothing is trusted
 * from the client beyond the submitted values themselves.
 */

export const contactFields: EnquiryField[] = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "organisation", label: "Organisation", type: "text" },
  { name: "email", label: "Email address", type: "email", required: true },
  { name: "phone", label: "Telephone", type: "tel", required: true },
  {
    name: "preferredContact",
    label: "Preferred contact method",
    type: "select",
    required: true,
    options: ["Email", "Telephone", "Either"],
  },
];

export const contactFieldNames = new Set(contactFields.map((f) => f.name));

const MAX_SHORT = 300;
const MAX_LONG = 4000;

export type EnquiryValues = Record<string, string>;

export function allFields(fields: EnquiryField[]): EnquiryField[] {
  const names = new Set<string>();
  return [...contactFields, ...fields].filter((field) => {
    if (names.has(field.name)) return false;
    names.add(field.name);
    return true;
  });
}

export function initialState(fields: EnquiryField[]): EnquiryValues {
  const state: EnquiryValues = {};
  for (const field of allFields(fields)) state[field.name] = "";
  return state;
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value) && value.length <= 254;
}

function isPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 7 && digits.length <= 20;
}

export function validateValues(
  fields: EnquiryField[],
  values: EnquiryValues,
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const raw = values[field.name] ?? "";
    const value = raw.trim();

    if (field.required && value.length === 0) {
      errors[field.name] = "This field is required.";
      continue;
    }
    if (value.length === 0) continue;

    if (field.type === "textarea" && value.length > MAX_LONG) {
      errors[field.name] = "Please keep this under 4,000 characters.";
    } else if (field.type !== "textarea" && value.length > MAX_SHORT) {
      errors[field.name] = "Please keep this shorter.";
    }

    if (field.type === "email" && !isEmail(value)) {
      errors[field.name] = "Enter a valid email address.";
    }
    if (field.type === "tel" && !isPhone(value)) {
      errors[field.name] = "Enter a reachable telephone number.";
    }
    if (field.type === "number" && !/^\d{1,7}$/.test(value)) {
      errors[field.name] = "Enter a whole number.";
    }
    if (field.type === "select" && field.options && !field.options.includes(value)) {
      errors[field.name] = "Choose one of the listed options.";
    }
    if (field.type === "date" && Number.isNaN(Date.parse(value))) {
      errors[field.name] = "Enter a valid date.";
    }
  }

  return errors;
}

/** Reference format: EH-2026-0001 */
export function formatReference(year: number, sequence: number): string {
  return `EH-${year}-${String(sequence).padStart(4, "0")}`;
}
