"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { isValidCatalogueImageUrl } from "@/lib/catalogue-image";
import {
  createTeamMember,
  deleteTeamMember,
  isTeamMemberPlaceholder,
  updateTeamMember,
  type TeamMemberInput,
} from "@/lib/team";

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function memberId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function memberFrom(
  formData: FormData,
): { input: TeamMemberInput | null; error?: "details" | "approval" | "placeholder" } {
  const fullName = text(formData, "fullName");
  const position = text(formData, "position");
  const biography = text(formData, "biography");
  const photoUrl = text(formData, "photoUrl");
  const submittedPhotoAlt = text(formData, "photoAlt");
  const photoAlt =
    submittedPhotoAlt || (photoUrl ? `Profile photo of ${fullName}` : "");
  const publicationApproved = formData.get("publicationApproved") === "1";
  const status = text(formData, "status");
  const sortOrderRaw = text(formData, "sortOrder");
  const sortOrder = sortOrderRaw ? Number(sortOrderRaw) : 0;
  const published = status === "published";

  if (
    !fullName ||
    fullName.length > 120 ||
    !position ||
    position.length > 120 ||
    biography.length > 2000 ||
    photoUrl.length > 1000 ||
    !isValidCatalogueImageUrl(photoUrl) ||
    submittedPhotoAlt.length > 500 ||
    !["draft", "published"].includes(status) ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 9999
  ) {
    return { input: null, error: "details" };
  }

  if (
    published &&
    isTeamMemberPlaceholder({
      fullName,
      position,
    })
  ) {
    return { input: null, error: "placeholder" };
  }

  if (published && !publicationApproved) return { input: null, error: "approval" };

  return {
    input: {
      fullName,
      position,
      biography,
      photoUrl,
      photoAlt,
      publicationApproved,
      published,
      sortOrder,
    },
  };
}

function errorUrl(error: string, id?: number): string {
  const params = new URLSearchParams({ error });
  if (id) params.set("edit", String(id));
  return `/admin/team?${params.toString()}`;
}

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/admin/team");
  revalidatePath("/about");
  revalidatePath("/", "layout");
}

export async function createTeamMemberAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const result = memberFrom(formData);
  if (!result.input) redirect(errorUrl(result.error ?? "details"));

  const id = await createTeamMember(result.input);
  await writeAudit({
    identity,
    action: "team_member.created",
    entityType: "team_member",
    entityId: String(id),
    after: {
      fullName: result.input.fullName,
      position: result.input.position,
      status: result.input.published ? "published" : "draft",
      publicationApproved: result.input.publicationApproved,
    },
  });
  refresh();
  redirect("/admin/team?saved=1");
}

export async function updateTeamMemberAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const id = memberId(text(formData, "id"));
  if (!id) redirect(errorUrl("details"));

  const result = memberFrom(formData);
  if (!result.input) redirect(errorUrl(result.error ?? "details", id));

  const updated = await updateTeamMember(id, result.input);
  if (!updated) redirect(errorUrl("missing"));

  await writeAudit({
    identity,
    action: "team_member.updated",
    entityType: "team_member",
    entityId: String(id),
    after: {
      fullName: result.input.fullName,
      position: result.input.position,
      status: result.input.published ? "published" : "draft",
      publicationApproved: result.input.publicationApproved,
    },
  });
  refresh();
  redirect("/admin/team?saved=1");
}

export async function deleteTeamMemberAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const rawId = text(formData, "id");
  const id = memberId(rawId);
  if (!id) redirect(errorUrl("details"));
  if (text(formData, "confirm") !== rawId) {
    redirect(`/admin/team?error=confirm&confirm=${encodeURIComponent(rawId)}`);
  }

  const deleted = await deleteTeamMember(id);
  if (!deleted) redirect(errorUrl("missing"));

  await writeAudit({
    identity,
    action: "team_member.deleted",
    entityType: "team_member",
    entityId: String(id),
  });
  refresh();
  redirect("/admin/team?deleted=1");
}
