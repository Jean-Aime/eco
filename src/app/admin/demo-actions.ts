"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { writeAudit } from "@/lib/audit";
import { seedDemoWorkspaceRecords } from "@/lib/demo-workspace";

export async function seedDemoWorkspaceAction() {
  const identity = await requireAdmin();
  requirePermission(identity, "settings.manage");

  const seeded = await seedDemoWorkspaceRecords();
  if (!seeded) redirect("/admin?demo=already");

  await writeAudit({
    identity,
    action: "demo.workspace_seeded",
    entityType: "demo_workspace",
    entityId: "v1",
    after: {
      customers: 10,
      enquiries: 10,
      clientUpdates: 2,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/customers");
  revalidatePath("/admin/audit");
  revalidatePath("/track");
  redirect("/admin?demo=loaded");
}
