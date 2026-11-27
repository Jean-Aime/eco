"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { createVehicle, deleteVehicle, updateVehicle } from "@/lib/catalogue";
import { isValidCatalogueImageUrl } from "@/lib/catalogue-image";

/**
 * Administration for the rental fleet. Every write is authenticated and
 * revalidates both the admin screen and the public rental page.
 */

function text(formData: FormData, name: string, max = 500): string {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

function numberFrom(formData: FormData, name: string, fallback = 0): number {
  const value = Number.parseInt(String(formData.get(name) ?? ""), 10);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function lineItemsFrom(formData: FormData, name: string, maxItems: number, maxLength: number) {
  const raw = String(formData.get(name) ?? "");
  const items = raw
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    items,
    valid:
      raw.length <= maxItems * (maxLength + 2) &&
      items.length <= maxItems &&
      items.every((item) => item.length <= maxLength),
  };
}

function refreshFleet() {
  revalidatePath("/admin");
  revalidatePath("/admin/car-rental");
  revalidatePath("/", "layout");
}

function vehicleEditUrl(
  formData: FormData,
  id: number,
  query: Record<string, string>,
) {
  const isListReturn = formData.get("returnTo") === "/admin/car-rental";
  const destination = isListReturn ? "/admin/car-rental" : `/admin/car-rental/${id}`;
  const params = new URLSearchParams(query);
  if (isListReturn && query.error) params.set("edit", String(id));
  return `${destination}?${params.toString()}`;
}

function vehicleFrom(formData: FormData) {
  const rateRaw = String(formData.get("rateRwf") ?? "").trim();
  const rate = Number.parseInt(rateRaw, 10);
  const rawGalleryImages = formData.getAll("galleryImages");
  const galleryImages = [
    ...new Set(
      rawGalleryImages.flatMap((value) =>
        typeof value === "string" && value.trim() ? [value.trim()] : [],
      ),
    ),
  ];
  const features = lineItemsFrom(formData, "features", 16, 160);
  const rentalTerms = lineItemsFrom(formData, "rentalTerms", 12, 400);

  return {
    input: {
      name: text(formData, "name", 160),
      category: text(formData, "category", 80),
      seats: numberFrom(formData, "seats", 0),
      transmission: text(formData, "transmission", 40),
      fuel: text(formData, "fuel", 40),
      rateRwf: rateRaw && Number.isFinite(rate) && rate >= 0 ? rate : null,
      summary: text(formData, "summary", 500),
      imageUrl: text(formData, "imageUrl", 1000),
      galleryImages,
      features: features.items,
      rentalTerms: rentalTerms.items,
      active: formData.get("active") === "1",
      sortOrder: numberFrom(formData, "sortOrder", 0),
    },
    detailsValid: features.valid && rentalTerms.valid,
    galleryImagesValid:
      rawGalleryImages.every((value) => typeof value === "string") &&
      galleryImages.length <= 12 &&
      galleryImages.every((image) => image.length <= 1000 && isValidCatalogueImageUrl(image)),
  };
}

export async function createVehicleAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "rental.manage");

  const { input, detailsValid, galleryImagesValid } = vehicleFrom(formData);
  if (!input.name) redirect("/admin/car-rental?error=details");
  if (!detailsValid) redirect("/admin/car-rental?error=content");
  if (!isValidCatalogueImageUrl(input.imageUrl) || !galleryImagesValid) {
    redirect("/admin/car-rental?error=image");
  }

  const id = await createVehicle(input);
  await writeAudit({ identity, action: "vehicle.created", entityType: "vehicle", entityId: String(id), after: input });
  refreshFleet();
  redirect("/admin/car-rental?saved=1");
}

export async function updateVehicleAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "rental.manage");

  const id = numberFrom(formData, "id");
  const { input, detailsValid, galleryImagesValid } = vehicleFrom(formData);
  if (!id) redirect("/admin/car-rental?error=details");
  if (!input.name) {
    redirect(vehicleEditUrl(formData, id, { error: "details" }));
  }
  if (!detailsValid) {
    redirect(vehicleEditUrl(formData, id, { error: "content" }));
  }
  if (!isValidCatalogueImageUrl(input.imageUrl) || !galleryImagesValid) {
    redirect(vehicleEditUrl(formData, id, { error: "image" }));
  }

  await updateVehicle(id, input);
  await writeAudit({ identity, action: "vehicle.updated", entityType: "vehicle", entityId: String(id), after: input });
  refreshFleet();
  redirect(vehicleEditUrl(formData, id, { saved: "1" }));
}

export async function deleteVehicleAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "rental.manage");

  const id = numberFrom(formData, "id");
  if (!id || String(formData.get("confirm") ?? "") !== "delete") return;

  await deleteVehicle(id);
  await writeAudit({ identity, action: "vehicle.deleted", entityType: "vehicle", entityId: String(id) });
  refreshFleet();
  redirect("/admin/car-rental");
}
