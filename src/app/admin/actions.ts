"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { services } from "@/content/services";
import {
  formSchemas,
  generalFields,
  legacyGeneralFields,
  serviceRequestFields,
} from "@/content/enquiry-forms";
import { getPublishedServiceBySlug } from "@/lib/catalogue";
import { allFields, validateValues, type EnquiryValues } from "@/lib/enquiry";
import {
  ENQUIRY_PRIORITIES,
  ENQUIRY_STATUSES,
  addCustomerUpdate,
  createEnquiry,
  deleteEnquiry,
  getEnquiry,
  updateEnquiry,
  type EnquiryPriority,
  type EnquiryStatus,
} from "@/lib/mysql-enquiry-store";
import {
  createCustomer,
  deleteCustomer,
  isValidEmail,
  upsertCustomerFromEnquiry,
  updateCustomer,
  type CustomerInput,
} from "@/lib/customers";

/** Reference numbers are matched exactly; anything else is ignored. */
const REFERENCE = /^EH-\d{4}-\d{4,}$/;

function refresh(reference?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/training");
  revalidatePath("/admin/car-rental");
  if (reference && REFERENCE.test(reference)) {
    revalidatePath(`/admin/enquiries/${reference}`);
  }
}

function statusFrom(value: FormDataEntryValue | null): EnquiryStatus | undefined {
  const status = String(value ?? "");
  return (ENQUIRY_STATUSES as readonly string[]).includes(status)
    ? (status as EnquiryStatus)
    : undefined;
}

function priorityFrom(value: FormDataEntryValue | null): EnquiryPriority | undefined {
  const priority = String(value ?? "");
  return (ENQUIRY_PRIORITIES as readonly string[]).includes(priority)
    ? (priority as EnquiryPriority)
    : undefined;
}

function validDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function setStatus(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const reference = String(formData.get("reference") ?? "");
  const status = statusFrom(formData.get("status"));

  if (!REFERENCE.test(reference)) redirect("/admin/enquiries?error=invalid");
  if (!status) redirect(`/admin/enquiries/${reference}?error=status`);

  const updated = await updateEnquiry(reference, { status, actor: identity.name });
  if (!updated) redirect("/admin/enquiries?error=missing");
  await writeAudit({ identity, action: "enquiry.status_updated", entityType: "enquiry", entityId: reference, after: { status } });
  refresh(reference);
  redirect(`/admin/enquiries/${reference}?saved=status`);
}

/** Pipeline fields: stage, priority, owner and target date. */
export async function setDetails(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const reference = String(formData.get("reference") ?? "");
  if (!REFERENCE.test(reference)) redirect("/admin/enquiries?error=invalid");

  const status = statusFrom(formData.get("status"));
  const priority = priorityFrom(formData.get("priority"));
  const assignedTo = String(formData.get("assignedTo") ?? "").trim();
  const dueAtRaw = String(formData.get("dueAt") ?? "").trim();
  if (
    !status ||
    !priority ||
    assignedTo.length > 120 ||
    (dueAtRaw && !validDateOnly(dueAtRaw))
  ) {
    redirect(`/admin/enquiries/${reference}?error=pipeline`);
  }

  const updated = await updateEnquiry(reference, {
    status,
    priority,
    assignedTo,
    dueAt: dueAtRaw ? dueAtRaw : null,
    actor: identity.name,
  });
  if (!updated) redirect("/admin/enquiries?error=missing");
  await writeAudit({
    identity,
    action: "enquiry.details_updated",
    entityType: "enquiry",
    entityId: reference,
    after: {
      status,
      priority,
      assignedTo,
      dueAt: dueAtRaw || null,
    },
  });
  refresh(reference);
  redirect(`/admin/enquiries/${reference}?saved=pipeline`);
}

export async function updateEnquiryRequest(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const reference = String(formData.get("reference") ?? "");
  if (!REFERENCE.test(reference)) redirect("/admin/enquiries?error=invalid");

  const current = await getEnquiry(reference);
  if (!current) redirect("/admin/enquiries?error=missing");

  const service = services.find((entry) => entry.slug === current.service);
  const predefinedSchema = formSchemas[current.service];
  const catalogueService =
    service || predefinedSchema ? null : await getPublishedServiceBySlug(current.service);
  const isLegacyGeneral =
    current.service === "general" &&
    !current.values.supportTopic &&
    Boolean(current.values.serviceArea);
  const schema = isLegacyGeneral
    ? legacyGeneralFields
    : service?.fields ??
      predefinedSchema ??
      (catalogueService ? serviceRequestFields : generalFields);
  if (!schema) redirect(`/admin/enquiries/${reference}?error=details&edit=1`);

  const values: EnquiryValues = { ...current.values };
  const fields = allFields(schema);
  for (const field of fields) {
    values[field.name] = String(formData.get(field.name) ?? "").trim();
  }

  const errors = validateValues(fields, values);
  const email = String(values.email ?? "");
  if (
    Object.keys(errors).length > 0 ||
    !isValidEmail(email) ||
    String(values.fullName ?? "").length > 120 ||
    String(values.phone ?? "").length > 40 ||
    String(values.organisation ?? "").length > 160
  ) {
    redirect(`/admin/enquiries/${reference}?error=details&edit=1`);
  }

  let customerId: number | null;
  try {
    customerId = await upsertCustomerFromEnquiry(values);
  } catch (error) {
    if (isDuplicate(error)) {
      redirect(`/admin/enquiries/${reference}?error=duplicate&edit=1`);
    }
    throw error;
  }

  const updated = await updateEnquiry(reference, {
    values,
    customerId,
    actor: identity.name,
  });
  if (!updated) redirect("/admin/enquiries?error=missing");

  await writeAudit({
    identity,
    action: "enquiry.submission_updated",
    entityType: "enquiry",
    entityId: reference,
    after: { fields: fields.map((field) => field.name) },
  });
  refresh(reference);
  redirect(`/admin/enquiries/${reference}?saved=details`);
}

export async function addNote(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const reference = String(formData.get("reference") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const channelValue = String(formData.get("channel") ?? "other");
  const noteChannel =
    channelValue === "telephone" ||
    channelValue === "email" ||
    channelValue === "office" ||
    channelValue === "meeting"
      ? (channelValue as "telephone" | "email" | "office" | "meeting")
      : "other";

  if (!REFERENCE.test(reference)) redirect("/admin/enquiries?error=invalid");
  if (note.length === 0 || note.length > 2000) {
    redirect(`/admin/enquiries/${reference}?error=note`);
  }

  const updated = await updateEnquiry(reference, { note, noteChannel, actor: identity.name });
  if (!updated) redirect("/admin/enquiries?error=missing");
  await writeAudit({ identity, action: "enquiry.note_added", entityType: "enquiry", entityId: reference, after: { note } });
  refresh(reference);
  redirect(`/admin/enquiries/${reference}?saved=note`);
}

/** A message the client can read on /track. */
export async function publishUpdate(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const reference = String(formData.get("reference") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (!REFERENCE.test(reference)) redirect("/admin/enquiries?error=invalid");
  if (body.length === 0 || body.length > 4000) {
    redirect(`/admin/enquiries/${reference}?error=update`);
  }

  const updated = await addCustomerUpdate(reference, body, identity.name);
  if (!updated) redirect("/admin/enquiries?error=missing");
  await writeAudit({ identity, action: "enquiry.customer_update_published", entityType: "enquiry", entityId: reference, after: { body } });
  refresh(reference);
  redirect(`/admin/enquiries/${reference}?saved=update`);
}

export async function removeEnquiry(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const reference = String(formData.get("reference") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!REFERENCE.test(reference)) redirect("/admin/enquiries?error=invalid");
  if (confirm !== reference) redirect(`/admin/enquiries/${reference}?error=delete`);

  const deleted = await deleteEnquiry(reference);
  if (!deleted) redirect("/admin/enquiries?error=missing");
  await writeAudit({ identity, action: "enquiry.deleted", entityType: "enquiry", entityId: reference });
  refresh(reference);
  redirect("/admin/enquiries?deleted=1");
}

function customerFrom(formData: FormData): CustomerInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    organisation: String(formData.get("organisation") ?? "").trim(),
    notes: String(formData.get("notes") ?? "").trim(),
  };
}

/** Only the unique-email constraint is a user-fixable conflict. */
function isDuplicate(error: unknown) {
  return (error as { code?: string } | null)?.code === "ER_DUP_ENTRY";
}

function customerEditUrl(formData: FormData, id: number, query: Record<string, string>) {
  let destination = `/admin/customers/${id}`;
  const params = new URLSearchParams();
  try {
    const returnTo = new URL(String(formData.get("returnTo") ?? ""), "http://localhost");
    if (returnTo.origin === "http://localhost" && returnTo.pathname === "/admin/customers") {
      destination = "/admin/customers";
      const search = returnTo.searchParams.get("q");
      if (search) params.set("q", search);
    }
  } catch {
    // Keep the detail-page destination if the supplied return path is invalid.
  }

  Object.entries(query).forEach(([key, value]) => params.set(key, value));
  if (destination === "/admin/customers" && query.error) {
    params.set("edit", String(id));
  }
  return `${destination}?${params.toString()}`;
}

export async function createCustomerAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "customers.manage");

  const input = customerFrom(formData);
  if (!input.name || !input.email) return;

  let id: number;
  try {
    id = await createCustomer(input);
  } catch (error) {
    if (isDuplicate(error)) redirect("/admin/customers?error=duplicate");
    throw error;
  }

  await writeAudit({ identity, action: "customer.created", entityType: "customer", entityId: String(id), after: input });
  refresh();
  redirect("/admin/customers?saved=1");
}

export async function updateCustomerAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "customers.manage");

  const id = Number(formData.get("id") ?? 0);
  const input = customerFrom(formData);
  if (!id || !input.name || !input.email) return;

  try {
    await updateCustomer(id, input);
  } catch (error) {
    if (isDuplicate(error)) redirect(customerEditUrl(formData, id, { error: "duplicate" }));
    throw error;
  }

  await writeAudit({ identity, action: "customer.updated", entityType: "customer", entityId: String(id), after: input });
  refresh();
  revalidatePath(`/admin/customers/${id}`);
  redirect(customerEditUrl(formData, id, { saved: "1" }));
}

export async function deleteCustomerAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "customers.manage");

  const id = Number(formData.get("id") ?? 0);
  const confirm = String(formData.get("confirm") ?? "");
  if (!id || confirm !== "delete") return;

  await deleteCustomer(id);
  await writeAudit({ identity, action: "customer.deleted", entityType: "customer", entityId: String(id) });
  refresh();
  redirect("/admin/customers");
}

/** Staff logging a request received by phone, email or in person. */
export async function createEnquiryAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const service = String(formData.get("service") ?? "");
  const known = services.find((entry) => entry.slug === service);
  const predefinedSchema = formSchemas[service];
  const catalogueService =
    known || !predefinedSchema ? await getPublishedServiceBySlug(service) : null;
  if ((known && !catalogueService) || (!known && !predefinedSchema && !catalogueService)) {
    redirect("/admin/enquiries/new?error=details");
  }
  const schema =
    known?.fields ??
    predefinedSchema ??
    (catalogueService ? serviceRequestFields : generalFields);

  const summary = String(formData.get("summary") ?? "").trim();

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const organisation = String(formData.get("organisation") ?? "").trim();
  const preferredContact = String(formData.get("preferredContact") ?? "");
  const source = String(formData.get("source") ?? "");
  const status = statusFrom(formData.get("status"));
  const priority = priorityFrom(formData.get("priority"));
  const dueRaw = String(formData.get("dueAt") ?? "").trim();
  const validSource = ["phone", "email", "office", "meeting", "other"].includes(source);
  const validPreferredContact = ["Email", "Telephone", "Either"].includes(preferredContact);
  const phoneDigits = phone.replace(/[^\d]/g, "").length;

  if (
    !summary ||
    summary.length > 4000 ||
    !fullName ||
    fullName.length > 120 ||
    !isValidEmail(email) ||
    phone.length > 40 ||
    phoneDigits < 7 ||
    phoneDigits > 20 ||
    organisation.length > 160 ||
    !validSource ||
    !validPreferredContact ||
    !status ||
    !priority ||
    (dueRaw && !validDateOnly(dueRaw))
  ) {
    redirect("/admin/enquiries/new?error=details");
  }

  /* The description goes into whichever free-text field the service uses. */
  const textareaKey = schema.find((field) => field.type === "textarea")?.name ?? "requirement";

  const values: Record<string, string> = {
    fullName,
    email,
    phone,
    organisation,
    submissionSource: source,
    preferredContact,
    [textareaKey]: summary,
  };

  const location = String(formData.get("location") ?? "").trim();
  if (location) values.location = location;
  if (!known && !predefinedSchema && catalogueService) {
    values.serviceArea = catalogueService.name;
  }
  if (service === "general") {
    values.supportTopic = "Other platform support";
  }

  const reference = await createEnquiry({
    service,
    values,
    status,
    priority,
    assignedTo: String(formData.get("assignedTo") ?? ""),
    dueAt: dueRaw || null,
  });
  await writeAudit({
    identity,
    action: "enquiry.created",
    entityType: "enquiry",
    entityId: reference,
    after: { service, status: statusFrom(formData.get("status")), priority: priorityFrom(formData.get("priority")), source: "manual" },
  });

  refresh(reference);
  redirect(`/admin/enquiries/${reference}?saved=created`);
}
