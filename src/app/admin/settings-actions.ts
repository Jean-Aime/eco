"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { execute } from "@/lib/db";
import { writeAudit } from "@/lib/audit";
import { isValidEmail } from "@/lib/customers";

export async function updateCompanySettingsAction(formData: FormData) {
  const identity = await requireAdmin();
  requirePermission(identity, "settings.manage");

  const keys = ["legal_name", "address", "phone", "email", "hours", "registration", "website", "timezone"] as const;
  const values: Record<(typeof keys)[number], string> = {
    legal_name: String(formData.get("legalName") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    hours: String(formData.get("hours") ?? "").trim(),
    registration: String(formData.get("registration") ?? "").trim(),
    website: String(formData.get("website") ?? "").trim(),
    timezone: "Africa/Kigali",
  };

  let websiteIsValid = false;
  try {
    const website = new URL(values.website);
    websiteIsValid =
      (website.protocol === "https:" || website.protocol === "http:") &&
      Boolean(website.hostname) &&
      !website.username &&
      !website.password;
  } catch {
    websiteIsValid = false;
  }

  if (
    !values.legal_name ||
    values.legal_name.length > 160 ||
    values.address.length > 300 ||
    values.phone.length > 40 ||
    !isValidEmail(values.email) ||
    values.email.length > 190 ||
    values.hours.length > 200 ||
    values.registration.length > 160 ||
    values.website.length > 300 ||
    !websiteIsValid
  ) {
    redirect("/admin/settings?error=details");
  }

  for (const key of keys) {
    await execute(
      `INSERT INTO company_settings (k, v, verified)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE v = VALUES(v), verified = 1, updated_at = NOW()`,
      [key, values[key]],
    );
  }

  await writeAudit({
    identity,
    action: "settings.company_updated",
    entityType: "settings",
    entityId: "company",
    after: values,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/contact");
  redirect("/admin/settings?saved=1");
}
