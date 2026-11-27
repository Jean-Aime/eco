import { services } from "@/content/services";
import { query } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";
import type { EnquiryStatus, StoredEnquiry } from "@/lib/enquiry-store";

/**
 * Analytics are derived from the same records the public site writes. Nothing
 * here is estimated or simulated: an empty store produces an empty dashboard.
 */

export type DayPoint = { date: string; label: string; count: number };
export type Counted = { key: string; label: string; count: number };

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  reviewing: "Under review",
  contacted: "Contacted",
  quoted: "Quoted",
  proposal: "Proposal / quotation",
  awaiting_client: "Awaiting client",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
  won: "Won",
  closed: "Closed",
};

const OPEN_STATUSES: EnquiryStatus[] = [
  "new",
  "reviewing",
  "contacted",
  "quoted",
  "proposal",
  "awaiting_client",
];

export function statusLabel(status: EnquiryStatus): string {
  return STATUS_LABELS[status] ?? status;
}

const journeyLabels: Record<string, string> = {
  general: "Platform support",
  "car-rental": "Car rental",
  "corporate-training": "Corporate training",
  "training-enquiry": "Course enquiry",
};

export function serviceLabel(slug: string): string {
  const match = services.find((service) => service.slug === slug);
  return match?.navLabel ?? journeyLabels[slug] ?? "Other enquiry";
}

function localKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export type Analytics = {
  total: number;
  newCount: number;
  last7: number;
  last30: number;
  last7Change: number;
  open: number;
  accepted: number;
  completed: number;
  closed: number;
  conversion: number;
  byService: Counted[];
  byStatus: Counted[];
  series: DayPoint[];
  peakDay: DayPoint | null;
  recent: StoredEnquiry[];
  firstReceivedAt: string | null;
  daysCovered: number;
};

export async function getAnalytics(days = 14): Promise<Analytics> {
  const today = new Date();
  const todayStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(todayStart);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  const sevenStart = new Date(todayStart);
  sevenStart.setUTCDate(sevenStart.getUTCDate() - 6);
  const previousSevenStart = new Date(sevenStart);
  previousSevenStart.setUTCDate(previousSevenStart.getUTCDate() - 7);
  const thirtyStart = new Date(todayStart);
  thirtyStart.setUTCDate(thirtyStart.getUTCDate() - 29);
  const tomorrow = new Date(todayStart);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  type CountRow = RowDataPacket & { key: string; count: number };
  type TotalRow = RowDataPacket & {
    total: number;
    new_count: number;
    last7: number;
    last30: number;
    prior7: number;
    open_count: number;
    accepted: number;
    completed: number;
    closed_count: number;
    first_received: Date | string | null;
  };

  const totals = await query<TotalRow[]>(
    `SELECT
       (SELECT COUNT(*) FROM enquiries) AS total,
       (SELECT COUNT(*) FROM enquiries WHERE status = 'new') AS new_count,
       (SELECT COUNT(*) FROM enquiries WHERE received_at >= ? AND received_at < ?) AS last7,
       (SELECT COUNT(*) FROM enquiries WHERE received_at >= ? AND received_at < ?) AS last30,
       (SELECT COUNT(*) FROM enquiries WHERE received_at >= ? AND received_at < ?) AS prior7,
       (SELECT COUNT(*) FROM enquiries WHERE status IN ('new','reviewing','contacted','quoted','proposal','awaiting_client')) AS open_count,
       (SELECT COUNT(*) FROM enquiries WHERE status IN ('won','accepted','in_progress','completed')) AS accepted,
       (SELECT COUNT(*) FROM enquiries WHERE status = 'completed') AS completed,
       (SELECT COUNT(*) FROM enquiries WHERE status = 'closed') AS closed_count,
       (SELECT MIN(received_at) FROM enquiries) AS first_received
     FROM DUAL`,
    [sevenStart, tomorrow, thirtyStart, tomorrow, previousSevenStart, sevenStart],
  );

  const totalRow = totals[0] ?? {
    total: 0,
    new_count: 0,
    last7: 0,
    last30: 0,
    prior7: 0,
    open_count: 0,
    accepted: 0,
    completed: 0,
    closed_count: 0,
    first_received: null,
  } as TotalRow;

  const serviceRows = await query<CountRow[]>(
    `SELECT service AS \`key\`, COUNT(*) AS count
     FROM enquiries GROUP BY service ORDER BY count DESC`,
  );
  const byService = serviceRows.map((row) => ({
    key: String(row.key),
    label: serviceLabel(String(row.key)),
    count: Number(row.count),
  }));

  const statusRows = await query<CountRow[]>(
    `SELECT status AS \`key\`, COUNT(*) AS count
     FROM enquiries GROUP BY status ORDER BY count DESC`,
  );
  const byStatus = statusRows.map((row) => ({
    key: String(row.key),
    label: statusLabel(String(row.key) as EnquiryStatus),
    count: Number(row.count),
  }));

  const trendRows = await query<Array<{ date: string; count: number } & RowDataPacket>>(
    `SELECT DATE_FORMAT(received_at, '%Y-%m-%d') AS date, COUNT(*) AS count
     FROM enquiries
     WHERE received_at >= ? AND received_at < ?
     GROUP BY DATE(received_at)
     ORDER BY date ASC`,
    [start, tomorrow],
  );
  const trendMap = new Map(trendRows.map((row) => [String(row.date).slice(0, 10), Number(row.count)]));
  const series: DayPoint[] = [];
  for (let i = 0; i < days; i += 1) {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + i);
    const key = day.toISOString().slice(0, 10);
    series.push({
      date: key,
      label: day.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      count: trendMap.get(key) ?? 0,
    });
  }

  const peakDay = series.reduce<DayPoint | null>(
    (best, point) => (best === null || point.count > best.count ? point : best),
    null,
  );

  const recentRows = await query<RowDataPacket[]>(
    `SELECT * FROM enquiries ORDER BY received_at DESC, id DESC LIMIT 6`,
  );
  const recent: StoredEnquiry[] = recentRows.map((row) => ({
    id: Number(row.id),
    reference: String(row.reference),
    customerId: row.customer_id === null ? null : Number(row.customer_id),
    receivedAt: new Date(row.received_at).toISOString(),
    service: String(row.service),
    status: String(row.status) as EnquiryStatus,
    priority: row.priority,
    assignedTo: String(row.assigned_to ?? ""),
    dueAt: row.due_at ? new Date(row.due_at).toISOString() : null,
    values: typeof row.data === "string" ? JSON.parse(row.data) : row.data,
    notes: typeof row.notes === "string" ? JSON.parse(row.notes) : row.notes,
    history: typeof row.history === "string" ? JSON.parse(row.history) : row.history,
    updates: [],
    updatedAt: new Date(row.updated_at).toISOString(),
  }));

  const total = Number(totalRow.total ?? 0);
  const last7 = Number(totalRow.last7 ?? 0);
  const prior7 = Number(totalRow.prior7 ?? 0);
  const accepted = Number(totalRow.accepted ?? 0);
  const firstReceivedAt = totalRow.first_received
    ? new Date(totalRow.first_received).toISOString()
    : null;
  const daysCovered = firstReceivedAt
    ? Math.max(1, Math.ceil((todayStart.getTime() - new Date(firstReceivedAt).getTime()) / 86_400_000))
    : 0;

  return {
    total,
    newCount: Number(totalRow.new_count ?? 0),
    last7,
    last30: Number(totalRow.last30 ?? 0),
    last7Change: prior7 === 0 ? (last7 > 0 ? 100 : 0) : Math.round(((last7 - prior7) / prior7) * 100),
    open: Number(totalRow.open_count ?? 0),
    accepted,
    completed: Number(totalRow.completed ?? 0),
    closed: Number(totalRow.closed_count ?? 0),
    conversion: total ? Math.round((accepted / total) * 100) : 0,
    byService,
    byStatus,
    series,
    peakDay: peakDay && peakDay.count > 0 ? peakDay : null,
    recent,
    firstReceivedAt,
    daysCovered,
  };
}
