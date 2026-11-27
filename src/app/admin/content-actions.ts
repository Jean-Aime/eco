"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { isValidCatalogueImageUrl } from "@/lib/catalogue-image";
import {
  ARTICLE_CATEGORIES,
  createArticle,
  deleteArticle,
  markdownToBlocks,
  updateArticle,
  type InsightArticleInput,
} from "@/lib/insights";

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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isDuplicate(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "ER_DUP_ENTRY";
}

function refresh(slugs: string[] = []) {
  revalidatePath("/admin/content");
  revalidatePath("/insights");
  revalidatePath("/sitemap.xml");
  for (const slug of slugs) {
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      revalidatePath(`/insights/${slug}`);
    }
  }
}

function articleFrom(formData: FormData, currentSlug?: string): InsightArticleInput | null {
  const title = text(formData, "title");
  const slugInput = text(formData, "slug") || currentSlug || title;
  const slug = slugify(slugInput);
  const standfirst = text(formData, "standfirst");
  const category = text(formData, "category");
  const published = text(formData, "published");
  const readingMinutes = Number(text(formData, "readingMinutes"));
  const status = text(formData, "status");
  const imageUrl = text(formData, "imageUrl");
  const bodyText = text(formData, "body");
  const body = markdownToBlocks(bodyText);

  if (
    !title ||
    title.length > 160 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !standfirst ||
    standfirst.length > 500 ||
    !ARTICLE_CATEGORIES.includes(category as (typeof ARTICLE_CATEGORIES)[number]) ||
    !validDate(published) ||
    !Number.isInteger(readingMinutes) ||
    readingMinutes < 1 ||
    readingMinutes > 60 ||
    !["draft", "published"].includes(status) ||
    bodyText.length === 0 ||
    bodyText.length > 25000 ||
    body.length === 0 ||
    !isValidCatalogueImageUrl(imageUrl)
  ) {
    return null;
  }

  return {
    slug,
    title,
    standfirst,
    category: category as InsightArticleInput["category"],
    published,
    readingMinutes,
    draft: status === "draft",
    body,
    imageUrl,
  };
}

export async function createArticleAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const input = articleFrom(formData);
  if (!input) redirect("/admin/content?error=details");

  try {
    await createArticle(input);
  } catch (error) {
    if (isDuplicate(error)) redirect("/admin/content?error=slug");
    throw error;
  }

  await writeAudit({
    identity,
    action: "article.created",
    entityType: "article",
    entityId: input.slug,
    after: { title: input.title, status: input.draft ? "draft" : "published" },
  });
  refresh([input.slug]);
  redirect("/admin/content?saved=1");
}

export async function updateArticleAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const currentSlug = text(formData, "currentSlug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(currentSlug)) {
    redirect("/admin/content?error=details");
  }
  const input = articleFrom(formData, currentSlug);
  if (!input) redirect(`/admin/content?error=details&edit=${encodeURIComponent(currentSlug)}`);

  try {
    const updated = await updateArticle(currentSlug, input);
    if (!updated) redirect("/admin/content?error=missing");
  } catch (error) {
    if (isDuplicate(error)) {
      redirect(`/admin/content?error=slug&edit=${encodeURIComponent(currentSlug)}`);
    }
    throw error;
  }

  await writeAudit({
    identity,
    action: "article.updated",
    entityType: "article",
    entityId: input.slug,
    after: { title: input.title, status: input.draft ? "draft" : "published" },
  });
  refresh([currentSlug, input.slug]);
  redirect("/admin/content?saved=1");
}

export async function deleteArticleAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");

  const slug = text(formData, "slug");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    redirect("/admin/content?error=details");
  }
  if (text(formData, "confirm") !== slug) {
    redirect(`/admin/content?error=confirm&confirm=${encodeURIComponent(slug)}`);
  }

  const deleted = await deleteArticle(slug);
  if (!deleted) redirect("/admin/content?error=missing");

  await writeAudit({
    identity,
    action: "article.deleted",
    entityType: "article",
    entityId: slug,
  });
  refresh([slug]);
  redirect("/admin/content?deleted=1");
}
