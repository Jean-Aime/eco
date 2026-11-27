"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { isValidCatalogueImageUrl } from "@/lib/catalogue-image";
import {
  SESSION_STATUSES,
  createCourse,
  createService,
  createSession,
  deleteCourse,
  deleteService,
  deleteSession,
  updateCourse,
  updateService,
  updateSession,
  type SessionStatus,
} from "@/lib/catalogue";

/**
 * Administration for the published service catalogue and training programme.
 * Every write is authenticated, validated and revalidates both the admin screen
 * and the public page that renders the record.
 */

function text(formData: FormData, name: string, max = 2000): string {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

function numberFrom(formData: FormData, name: string, fallback = 0): number {
  const value = Number.parseInt(String(formData.get(name) ?? ""), 10);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function isDuplicate(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "ER_DUP_ENTRY";
}

function refreshCatalogue() {
  revalidatePath("/admin");
  revalidatePath("/admin/services");
  revalidatePath("/admin/training");
  revalidatePath("/", "layout");
}

function catalogueEditUrl(
  formData: FormData,
  collectionPath: string,
  id: number,
  query: Record<string, string>,
) {
  const isListReturn = formData.get("returnTo") === collectionPath;
  const destination = isListReturn ? collectionPath : `${collectionPath}/${id}`;
  const params = new URLSearchParams(query);
  if (isListReturn && query.error) params.set("edit", String(id));
  return `${destination}?${params.toString()}`;
}

function sessionStatus(value: FormDataEntryValue | null): SessionStatus {
  const status = String(value ?? "");
  return (SESSION_STATUSES as readonly string[]).includes(status)
    ? (status as SessionStatus)
    : "scheduled";
}

function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function pipeSeparatedLines(formData: FormData, name: string): [string, string][] | null {
  const raw = String(formData.get(name) ?? "").slice(0, 20000);
  const entries: [string, string][] = [];

  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const separator = trimmed.indexOf("|");
    if (separator <= 0) return null;

    const first = trimmed.slice(0, separator).trim();
    const second = trimmed.slice(separator + 1).trim();
    if (!first || !second) return null;
    entries.push([first, second]);
  }

  return entries;
}

/* ---------------------------------------------------------------- services */

function serviceFrom(formData: FormData) {
  const name = text(formData, "name", 160);
  const slug = slugify(text(formData, "slug", 80) || name);
  const preparation = pipeSeparatedLines(formData, "preparation");
  const benefits = pipeSeparatedLines(formData, "benefits");
  const faqs = pipeSeparatedLines(formData, "faqs");

  return {
    input: {
      code: text(formData, "code", 10),
      name,
      slug,
      category: text(formData, "category", 80),
      short: text(formData, "short", 400),
      summary: text(formData, "summary", 4000),
      deliverables: text(formData, "deliverables", 8000),
      audience: text(formData, "audience", 8000),
      tagline: text(formData, "tagline", 400),
      imageAlt: text(formData, "imageAlt", 500),
      imageCaption: text(formData, "imageCaption", 500),
      preparation: (preparation ?? []).map(([label, body]) => ({ label, body })),
      benefits: (benefits ?? []).map(([title, body]) => ({ title, body })),
      faqs: (faqs ?? []).map(([question, answer]) => ({ question, answer })),
      nextStep: text(formData, "nextStep", 500),
      responseTime: text(formData, "responseTime", 255),
      confirmationNote: text(formData, "confirmationNote", 4000),
      formNote: text(formData, "formNote", 4000),
      imageUrl: text(formData, "imageUrl", 1000),
      active: formData.get("active") === "1",
      sortOrder: numberFrom(formData, "sortOrder", 0),
    },
    structuredError: preparation === null
      ? "preparation"
      : benefits === null
        ? "benefits"
        : faqs === null
          ? "faqs"
          : null,
  };
}

export async function createServiceAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "catalogue.manage");

  const { input, structuredError } = serviceFrom(formData);
  if (structuredError) redirect(`/admin/services?error=${structuredError}`);
  if (!isValidCatalogueImageUrl(input.imageUrl)) redirect("/admin/services?error=image");
  if (!input.name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(input.slug)) {
    redirect("/admin/services?error=details");
  }

  try {
    const id = await createService(input);
    await writeAudit({ identity, action: "service.created", entityType: "service", entityId: String(id), after: input });
  } catch (error) {
    if (isDuplicate(error)) redirect("/admin/services?error=slug");
    throw error;
  }

  refreshCatalogue();
  redirect("/admin/services?saved=1");
}

export async function updateServiceAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "catalogue.manage");

  const id = numberFrom(formData, "id");
  const { input, structuredError } = serviceFrom(formData);
  if (!id) redirect("/admin/services?error=details");
  if (structuredError) {
    redirect(catalogueEditUrl(formData, "/admin/services", id, { error: structuredError }));
  }
  if (!isValidCatalogueImageUrl(input.imageUrl)) {
    redirect(catalogueEditUrl(formData, "/admin/services", id, { error: "image" }));
  }
  if (!input.name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(input.slug)) {
    redirect(catalogueEditUrl(formData, "/admin/services", id, { error: "details" }));
  }

  try {
    await updateService(id, input);
    await writeAudit({ identity, action: "service.updated", entityType: "service", entityId: String(id), after: input });
  } catch (error) {
    if (isDuplicate(error)) {
      redirect(catalogueEditUrl(formData, "/admin/services", id, { error: "slug" }));
    }
    throw error;
  }

  refreshCatalogue();
  redirect(catalogueEditUrl(formData, "/admin/services", id, { saved: "1" }));
}

export async function deleteServiceAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "catalogue.manage");

  const id = numberFrom(formData, "id");
  if (!id || String(formData.get("confirm") ?? "") !== "delete") return;

  await deleteService(id);
  await writeAudit({ identity, action: "service.deleted", entityType: "service", entityId: String(id) });
  refreshCatalogue();
  redirect("/admin/services");
}

/* ---------------------------------------------------------------- training */

function courseFrom(formData: FormData) {
  const feeRaw = String(formData.get("feeRwf") ?? "").trim();
  const fee = Number.parseInt(feeRaw, 10);
  return {
    code: text(formData, "code", 16).toUpperCase(),
    title: text(formData, "title", 160),
    category: text(formData, "category", 80),
    summary: text(formData, "summary", 4000),
    outcomes: text(formData, "outcomes", 8000),
    audience: text(formData, "audience", 500),
    level: text(formData, "level", 40) || "Awareness",
    durationHours: numberFrom(formData, "durationHours", 0),
    formats: text(formData, "formats", 160),
    feeRwf: feeRaw && Number.isFinite(fee) && fee >= 0 ? fee : null,
    certificate: text(formData, "certificate", 160),
    imageUrl: text(formData, "imageUrl", 1000),
    active: formData.get("active") === "1",
    sortOrder: numberFrom(formData, "sortOrder", 0),
  };
}

export async function createCourseAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "training.manage");

  const input = courseFrom(formData);
  if (!input.title || !input.code) redirect("/admin/training?error=details");
  if (!isValidCatalogueImageUrl(input.imageUrl)) redirect("/admin/training?error=image");

  let id: number;
  try {
    id = await createCourse(input);
    await writeAudit({ identity, action: "course.created", entityType: "course", entityId: String(id), after: input });
  } catch (error) {
    if (isDuplicate(error)) redirect("/admin/training?error=code");
    throw error;
  }

  refreshCatalogue();
  redirect("/admin/training?saved=1");
}

export async function updateCourseAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "training.manage");

  const id = numberFrom(formData, "id");
  const input = courseFrom(formData);
  if (!id) redirect("/admin/training?error=details");
  if (!input.title || !input.code) {
    redirect(catalogueEditUrl(formData, "/admin/training", id, { error: "details" }));
  }
  if (!isValidCatalogueImageUrl(input.imageUrl)) {
    redirect(catalogueEditUrl(formData, "/admin/training", id, { error: "image" }));
  }

  try {
    await updateCourse(id, input);
    await writeAudit({ identity, action: "course.updated", entityType: "course", entityId: String(id), after: input });
  } catch (error) {
    if (isDuplicate(error)) {
      redirect(catalogueEditUrl(formData, "/admin/training", id, { error: "code" }));
    }
    throw error;
  }

  refreshCatalogue();
  redirect(catalogueEditUrl(formData, "/admin/training", id, { saved: "1" }));
}

export async function deleteCourseAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "training.manage");

  const id = numberFrom(formData, "id");
  if (!id || String(formData.get("confirm") ?? "") !== "delete") return;

  await deleteCourse(id);
  await writeAudit({ identity, action: "course.deleted", entityType: "course", entityId: String(id) });
  refreshCatalogue();
  redirect("/admin/training");
}

export async function createSessionAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "training.manage");

  const courseId = numberFrom(formData, "courseId");
  const startsOn = text(formData, "startsOn", 10);
  const endsOn = text(formData, "endsOn", 10);
  if (!courseId || !isDate(startsOn) || (endsOn && !isDate(endsOn))) {
    redirect(`/admin/training/${courseId}?error=session`);
  }

  const input = {
    startsOn,
    endsOn,
    location: text(formData, "location", 160),
    format: text(formData, "format", 40),
    seats: numberFrom(formData, "seats", 0),
    status: sessionStatus(formData.get("status")),
  };
  await createSession(courseId, input);
  await writeAudit({ identity, action: "training_session.created", entityType: "training_session", entityId: String(courseId), after: input });

  refreshCatalogue();
  redirect(`/admin/training/${courseId}?saved=session`);
}

export async function updateSessionAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "training.manage");

  const id = numberFrom(formData, "id");
  const courseId = numberFrom(formData, "courseId");
  const startsOn = text(formData, "startsOn", 10);
  const endsOn = text(formData, "endsOn", 10);
  if (!id || !courseId || !isDate(startsOn) || (endsOn && !isDate(endsOn))) {
    redirect(`/admin/training/${courseId}?error=session`);
  }

  const input = {
    startsOn,
    endsOn,
    location: text(formData, "location", 160),
    format: text(formData, "format", 40),
    seats: numberFrom(formData, "seats", 0),
    status: sessionStatus(formData.get("status")),
  };
  await updateSession(id, input);
  await writeAudit({ identity, action: "training_session.updated", entityType: "training_session", entityId: String(id), after: input });

  refreshCatalogue();
  redirect(`/admin/training/${courseId}?saved=session`);
}

export async function deleteSessionAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "training.manage");

  const id = numberFrom(formData, "id");
  const courseId = numberFrom(formData, "courseId");
  if (!id) return;

  await deleteSession(id);
  await writeAudit({ identity, action: "training_session.deleted", entityType: "training_session", entityId: String(id) });
  refreshCatalogue();
  redirect(`/admin/training/${courseId}?saved=session`);
}
