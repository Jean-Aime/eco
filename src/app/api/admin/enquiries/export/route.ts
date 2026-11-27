import { NextResponse } from "next/server";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { listEnquiries } from "@/lib/mysql-enquiry-store";

export const runtime = "nodejs";

function csv(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const identity = await requireAdmin();
  requirePermission(identity, "enquiries.manage");

  const records = await listEnquiries();
  const header = [
    "Reference",
    "Service",
    "Status",
    "Priority",
    "Assigned To",
    "Full Name",
    "Email",
    "Phone",
    "Organisation",
    "Received At",
  ];
  const lines = records.map((record) =>
    [
      record.reference,
      record.service,
      record.status,
      record.priority,
      record.assignedTo,
      record.values.fullName,
      record.values.email,
      record.values.phone,
      record.values.organisation,
      record.receivedAt,
    ]
      .map(csv)
      .join(","),
  );

  return new NextResponse([header.map(csv).join(","), ...lines].join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ecohealth-enquiries.csv"',
      "Cache-Control": "no-store",
    },
  });
}
