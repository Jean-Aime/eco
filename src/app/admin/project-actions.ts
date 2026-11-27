"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { isValidCatalogueImageUrl } from "@/lib/catalogue-image";
import {
  createProjectCaseStudy,
  deleteProjectCaseStudy,
  getProjectCaseStudyBySlug,
  isProjectCaseStudyStarter,
  updateProjectCaseStudy,
  type ProjectCaseStudyInput,
} from "@/lib/project-case-studies";

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function validDate(value: string): boolean {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value <= new Date().toISOString().slice(0, 10)
  );
}

function isDuplicate(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ER_DUP_ENTRY"
  );
}

function refresh(slugs: string[] = []) {
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/sitemap.xml");
  revalidatePath("/about");
  revalidatePath("/", "layout");
  for (const slug of slugs) {
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      revalidatePath(`/projects/${slug}`);
    }
  }
}

function projectFrom(
  formData: FormData,
  currentSlug?: string,
  isDemo = false,
): { input: ProjectCaseStudyInput | null; error?: "details" | "approval" | "template" } {
  const title = text(formData, "title");
  const submittedSlug = text(formData, "slug");
  const isUnchangedStarterSlug =
    currentSlug?.startsWith("starter-") &&
    (!submittedSlug || submittedSlug === currentSlug);
  const slugInput = isUnchangedStarterSlug
    ? title
    : submittedSlug || currentSlug || title;
  const slug = slugify(slugInput);
  const sector = text(formData, "sector");
  const serviceArea = text(formData, "serviceArea");
  const location = text(formData, "location");
  const completedOn = text(formData, "completedOn");
  const clientName = text(formData, "clientName");
  const showClientName = formData.get("showClientName") === "1";
  const clientApproved = formData.get("clientApproved") === "1";
  const summary = text(formData, "summary");
  const challenge = text(formData, "challenge");
  const workDelivered = text(formData, "workDelivered");
  const verifiedOutcome = text(formData, "verifiedOutcome");
  const imageUrl = text(formData, "imageUrl");
  const imageAlt = text(formData, "imageAlt");
  const status = text(formData, "status");
  const sortOrderRaw = text(formData, "sortOrder");
  const sortOrder = sortOrderRaw ? Number(sortOrderRaw) : 0;
  const published = status === "published";

  if (
    published &&
    isProjectCaseStudyStarter({
      title,
      sector,
      summary,
      challenge,
      workDelivered,
      verifiedOutcome,
    })
  ) {
    return { input: null, error: "template" };
  }

  if (
    !title ||
    title.length > 160 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    sector.length === 0 ||
    sector.length > 100 ||
    serviceArea.length === 0 ||
    serviceArea.length > 120 ||
    location.length > 160 ||
    !validDate(completedOn) ||
    clientName.length > 160 ||
    (showClientName && !clientName) ||
    !summary ||
    summary.length > 500 ||
    !challenge ||
    challenge.length > 4000 ||
    !workDelivered ||
    workDelivered.length > 8000 ||
    !verifiedOutcome ||
    verifiedOutcome.length > 4000 ||
    imageUrl.length > 1000 ||
    !isValidCatalogueImageUrl(imageUrl) ||
    (imageUrl && !imageAlt) ||
    imageAlt.length > 500 ||
    !["draft", "published"].includes(status) ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 9999
  ) {
    return { input: null, error: "details" };
  }

  if (published && !clientApproved && !isDemo) {
    return { input: null, error: "approval" };
  }

  return {
    input: {
      slug,
      title,
      clientName,
      showClientName,
      clientApproved,
      isDemo,
      sector,
      serviceArea,
      location,
      completedOn,
      summary,
      challenge,
      workDelivered,
      verifiedOutcome,
      imageUrl,
      imageAlt,
      draft: !published,
      sortOrder,
    },
  };
}

function errorUrl(error: string, slug?: string): string {
  const params = new URLSearchParams({ error });
  if (slug) params.set("edit", slug);
  return `/admin/projects?${params.toString()}`;
}

export async function createProjectCaseStudyAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const result = projectFrom(formData);
  if (!result.input) redirect(errorUrl(result.error ?? "details"));

  try {
    await createProjectCaseStudy(result.input);
  } catch (error) {
    if (isDuplicate(error)) redirect(errorUrl("slug"));
    throw error;
  }

  await writeAudit({
    identity,
    action: "project_case_study.created",
    entityType: "project_case_study",
    entityId: result.input.slug,
    after: {
      title: result.input.title,
      status: result.input.draft ? "draft" : "published",
      clientApproved: result.input.clientApproved,
    },
  });
  refresh([result.input.slug]);
  redirect("/admin/projects?saved=1");
}

export async function updateProjectCaseStudyAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const currentSlug = text(formData, "currentSlug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(currentSlug)) redirect(errorUrl("details"));

  const existingProject = await getProjectCaseStudyBySlug(currentSlug);
  if (!existingProject) redirect(errorUrl("missing"));

  const result = projectFrom(formData, currentSlug, existingProject.isDemo);
  if (!result.input) redirect(errorUrl(result.error ?? "details", currentSlug));

  try {
    const updated = await updateProjectCaseStudy(currentSlug, result.input);
    if (!updated) redirect(errorUrl("missing"));
  } catch (error) {
    if (isDuplicate(error)) redirect(errorUrl("slug", currentSlug));
    throw error;
  }

  await writeAudit({
    identity,
    action: "project_case_study.updated",
    entityType: "project_case_study",
    entityId: result.input.slug,
    after: {
      title: result.input.title,
      status: result.input.draft ? "draft" : "published",
      clientApproved: result.input.clientApproved,
    },
  });
  refresh([currentSlug, result.input.slug]);
  redirect("/admin/projects?saved=1");
}

export async function deleteProjectCaseStudyAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const slug = text(formData, "slug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect(errorUrl("details"));
  if (text(formData, "confirm") !== slug) {
    redirect(`/admin/projects?error=confirm&confirm=${encodeURIComponent(slug)}`);
  }

  const deleted = await deleteProjectCaseStudy(slug);
  if (!deleted) redirect(errorUrl("missing"));

  await writeAudit({
    identity,
    action: "project_case_study.deleted",
    entityType: "project_case_study",
    entityId: slug,
  });
  refresh([slug]);
  redirect("/admin/projects?deleted=1");
}
