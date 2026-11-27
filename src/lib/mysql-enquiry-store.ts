import type { RowDataPacket } from "mysql2/promise";
import { execute, query } from "@/lib/db";
import { formatReference, type EnquiryValues } from "@/lib/enquiry";
import {
  ENQUIRY_PRIORITIES,
  ENQUIRY_STATUSES,
  type CustomerUpdate,
  type EnquiryNote,
  type EnquiryPriority,
  type EnquiryStatus,
  type StatusChange,
  type StoredEnquiry,
} from "@/lib/enquiry-store";
import { normaliseEmail, upsertCustomerFromEnquiry } from "@/lib/customers";

export { ENQUIRY_PRIORITIES, ENQUIRY_STATUSES };
export type { EnquiryPriority, EnquiryStatus, StoredEnquiry };

/**
 * Requests (enquiries) and their customer-visible updates.
 *
 * Every read and write goes through the shared MySQL pool. Writes are
 * serialised in-process so reference numbers cannot be claimed twice; the
 * unique index on `reference` is the database-level guarantee.
 */

type EnquiryRow = RowDataPacket & {
  id: number;
  reference: string;
  customer_id: number | null;
  service: string;
  status: string;
  priority: string;
  assigned_to: string;
  due_at: Date | string | null;
  data: EnquiryValues | string;
  notes: EnquiryNote[] | string;
  history: StatusChange[] | string;
  received_at: Date | string;
  updated_at: Date | string;
};

type UpdateRow = RowDataPacket & {
  reference: string;
  body: string;
  author: string;
  created_at: Date | string;
};

function parseJson<T>(value: T | string | null | undefined, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function optionalIso(value: Date | string | null): string | null {
  return value ? iso(value) : null;
}

function normalise(row: EnquiryRow, updates: CustomerUpdate[] = []): StoredEnquiry {
  const status = (ENQUIRY_STATUSES as readonly string[]).includes(row.status)
    ? (row.status as EnquiryStatus)
    : "new";
  const priority = (ENQUIRY_PRIORITIES as readonly string[]).includes(row.priority)
    ? (row.priority as EnquiryPriority)
    : "normal";
  return {
    id: row.id,
    reference: row.reference,
    customerId: row.customer_id,
    receivedAt: iso(row.received_at),
    service: row.service,
    status,
    priority,
    assignedTo: row.assigned_to ?? "",
    dueAt: optionalIso(row.due_at),
    values: parseJson<EnquiryValues>(row.data, {}),
    notes: parseJson<EnquiryNote[]>(row.notes, []),
    history: parseJson<StatusChange[]>(row.history, []),
    updates,
    updatedAt: iso(row.updated_at),
  };
}

let queue: Promise<unknown> = Promise.resolve();

function serialise<T>(work: () => Promise<T>): Promise<T> {
  const next = queue.then(work);
  queue = next.catch(() => undefined);
  return next;
}

async function nextReference(): Promise<string> {
  const rows = await query<RowDataPacket[]>(
    "SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM enquiries",
  );
  const sequence = Number(rows[0]?.next_id ?? 1);
  return formatReference(new Date().getFullYear(), sequence);
}

async function insertRequest(input: {
  service: string;
  values: EnquiryValues;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  assignedTo: string;
  dueAt: Date | null;
}): Promise<string> {
  const customerId = await upsertCustomerFromEnquiry(input.values);
  const reference = await nextReference();
  const now = new Date();

  await execute(
    `INSERT INTO enquiries
      (reference, customer_id, service, status, priority, assigned_to, due_at,
       data, notes, history, received_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      reference,
      customerId,
      input.service,
      input.status,
      input.priority,
      input.assignedTo.trim().slice(0, 120),
      input.dueAt,
      JSON.stringify(input.values),
      JSON.stringify([]),
      JSON.stringify([]),
      now,
      now,
    ],
  );
  return reference;
}

/** Public submission. */
export function saveEnquiry(record: {
  service: string;
  values: EnquiryValues;
}): Promise<string> {
  return serialise(() =>
    insertRequest({
      service: record.service,
      values: record.values,
      status: "new",
      priority: "normal",
      assignedTo: "",
      dueAt: null,
    }),
  );
}

/** Staff logging a request taken by phone, email or in person. */
export function createEnquiry(record: {
  service: string;
  values: EnquiryValues;
  status?: EnquiryStatus;
  priority?: EnquiryPriority;
  assignedTo?: string;
  dueAt?: string | null;
}): Promise<string> {
  return serialise(() =>
    insertRequest({
      service: record.service,
      values: record.values,
      status: record.status ?? "new",
      priority: record.priority ?? "normal",
      assignedTo: record.assignedTo ?? "",
      dueAt: record.dueAt ? new Date(record.dueAt) : null,
    }),
  );
}

async function updatesFor(references: string[]): Promise<Map<string, CustomerUpdate[]>> {
  const map = new Map<string, CustomerUpdate[]>();
  if (references.length === 0) return map;
  const placeholders = references.map(() => "?").join(", ");
  const rows = await query<UpdateRow[]>(
    `SELECT reference, body, author, created_at
     FROM enquiry_updates
     WHERE reference IN (${placeholders})
     ORDER BY created_at ASC, id ASC`,
    references,
  );
  for (const row of rows) {
    const list = map.get(row.reference) ?? [];
    list.push({ at: iso(row.created_at), body: row.body, author: row.author });
    map.set(row.reference, list);
  }
  return map;
}

export async function listEnquiries(): Promise<StoredEnquiry[]> {
  const rows = await query<EnquiryRow[]>(
    "SELECT * FROM enquiries ORDER BY received_at DESC, id DESC",
  );
  const updates = await updatesFor(rows.map((row) => row.reference));
  return rows.map((row) => normalise(row, updates.get(row.reference) ?? []));
}

export type EnquiryPage = {
  records: StoredEnquiry[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};

export async function listEnquiriesPage(input: {
  status?: EnquiryStatus;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<EnquiryPage> {
  const requestedPage = Number(input.page ?? 1);
  const requestedPageSize = Number(input.pageSize ?? 25);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = Number.isSafeInteger(requestedPageSize)
    ? Math.min(100, Math.max(10, requestedPageSize))
    : 25;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (input.status) {
    conditions.push("status = ?");
    params.push(input.status);
  }
  if (input.q?.trim()) {
    conditions.push(
      "(reference LIKE ? OR service LIKE ? OR assigned_to LIKE ? OR CAST(data AS CHAR) LIKE ?)",
    );
    const term = `%${input.q.trim()}%`;
    params.push(term, term, term, term);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const countRows = await query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM enquiries ${where}`,
    params,
  );
  const total = Number(countRows[0]?.total ?? 0);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pages);
  const offset = (safePage - 1) * pageSize;

  const rows = await query<EnquiryRow[]>(
    `SELECT * FROM enquiries ${where}
     ORDER BY received_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, pageSize, offset],
  );
  const updates = await updatesFor(rows.map((row) => row.reference));

  return {
    records: rows.map((row) => normalise(row, updates.get(row.reference) ?? [])),
    total,
    page: safePage,
    pageSize,
    pages,
  };
}

export async function listEnquiriesForCustomer(customerId: number): Promise<StoredEnquiry[]> {
  const rows = await query<EnquiryRow[]>(
    "SELECT * FROM enquiries WHERE customer_id = ? ORDER BY received_at DESC, id DESC",
    [customerId],
  );
  return rows.map((row) => normalise(row));
}

export async function getEnquiry(reference: string): Promise<StoredEnquiry | null> {
  if (!/^EH-\d{4}-\d{4,}$/.test(reference)) return null;
  const rows = await query<EnquiryRow[]>(
    "SELECT * FROM enquiries WHERE reference = ? LIMIT 1",
    [reference],
  );
  if (!rows.length) return null;
  const updates = await updatesFor([reference]);
  return normalise(rows[0], updates.get(reference) ?? []);
}

export type EnquiryPatch = {
  status?: EnquiryStatus;
  priority?: EnquiryPriority;
  assignedTo?: string;
  dueAt?: string | null;
  customerId?: number | null;
  values?: EnquiryValues;
  note?: string;
  noteChannel?: EnquiryNote["channel"];
  actor: string;
};

/**
 * Applies a status change, pipeline fields and/or an internal note, recording
 * who did it and when. Returns null when the reference is unknown.
 */
export function updateEnquiry(
  reference: string,
  patch: EnquiryPatch,
): Promise<StoredEnquiry | null> {
  return serialise(async () => {
    const current = await getEnquiry(reference);
    if (!current) return null;

    const now = new Date();
    const nowIso = now.toISOString();
    const status = patch.status ?? current.status;
    const priority = patch.priority ?? current.priority;
    const assignedTo =
      patch.assignedTo === undefined ? current.assignedTo : patch.assignedTo.trim().slice(0, 120);
    const dueAt =
      patch.dueAt === undefined
        ? current.dueAt
        : patch.dueAt
          ? new Date(patch.dueAt).toISOString()
          : null;
    const customerId = patch.customerId === undefined ? current.customerId : patch.customerId;

    const history = [...current.history];
    if (status !== current.status) {
      history.push({ at: nowIso, from: current.status, to: status, actor: patch.actor });
    }

    const notes = [...current.notes];
    const note = patch.note?.trim();
    if (note) {
      notes.push({
        at: nowIso,
        body: note.slice(0, 2000),
        actor: patch.actor,
        channel: patch.noteChannel,
      });
    }

    const values = patch.values ?? current.values;

    await execute(
      `UPDATE enquiries
       SET customer_id = ?, status = ?, priority = ?, assigned_to = ?, due_at = ?, data = ?,
           notes = ?, history = ?, updated_at = ?
       WHERE reference = ?`,
      [
        customerId,
        status,
        priority,
        assignedTo,
        dueAt ? new Date(dueAt) : null,
        JSON.stringify(values),
        JSON.stringify(notes),
        JSON.stringify(history),
        now,
        reference,
      ],
    );

    return {
      ...current,
      customerId,
      status,
      priority,
      assignedTo,
      dueAt,
      values,
      notes,
      history,
      updatedAt: nowIso,
    };
  });
}

export function deleteEnquiry(reference: string): Promise<boolean> {
  return serialise(async () => {
    if (!/^EH-\d{4}-\d{4,}$/.test(reference)) return false;
    const result = await execute("DELETE FROM enquiries WHERE reference = ?", [reference]);
    await execute("DELETE FROM enquiry_updates WHERE reference = ?", [reference]);
    return result.affectedRows > 0;
  });
}

/** A message shown to the client on the tracking page. */
export function addCustomerUpdate(
  reference: string,
  body: string,
  author: string,
): Promise<boolean> {
  return serialise(async () => {
    const text = body.trim().slice(0, 4000);
    if (!text) return false;
    const current = await getEnquiry(reference);
    if (!current) return false;
    await execute(
      "INSERT INTO enquiry_updates (reference, body, author) VALUES (?, ?, ?)",
      [reference, text, author.trim().slice(0, 120)],
    );
    await execute("UPDATE enquiries SET updated_at = NOW() WHERE reference = ?", [reference]);
    return true;
  });
}

export type TrackedRequest = {
  reference: string;
  service: string;
  status: EnquiryStatus;
  customerName: string;
  receivedAt: string;
  updatedAt: string;
  history: Array<{ at: string; from: EnquiryStatus; to: EnquiryStatus }>;
  updates: CustomerUpdate[];
};

/**
 * Customer-facing lookup. Requires the reference *and* the email address the
 * enquiry was submitted with — possession of a reference alone is not enough
 * to read someone else's request.
 */
export async function trackRequest(
  reference: string,
  email: string,
): Promise<TrackedRequest | null> {
  const ref = reference.trim().toUpperCase();
  if (!/^EH-\d{4}-\d{4,}$/.test(ref)) return null;
  if (!email.trim()) return null;

  const rows = await query<EnquiryRow[]>(
    "SELECT * FROM enquiries WHERE reference = ? LIMIT 1",
    [ref],
  );
  if (!rows.length) return null;

  const record = normalise(rows[0]);
  const submittedEmail = normaliseEmail(String(record.values.email ?? ""));

  /* Customer records are the authority once linked; fall back to the payload. */
  let ownerEmail = submittedEmail;
  if (record.customerId) {
    const [customer] = await query<RowDataPacket[]>(
      "SELECT email FROM customers WHERE id = ? LIMIT 1",
      [record.customerId],
    );
    ownerEmail = normaliseEmail(String(customer?.email ?? submittedEmail));
  }

  if (!ownerEmail || ownerEmail !== normaliseEmail(email)) return null;

  const updates = await updatesFor([ref]);

  return {
    reference: record.reference,
    service: record.service,
    status: record.status,
    customerName: String(record.values.fullName ?? ""),
    receivedAt: record.receivedAt,
    updatedAt: record.updatedAt,
    history: record.history.map((change) => ({ at: change.at, from: change.from, to: change.to })),
    updates: updates.get(ref) ?? [],
  };
}

/* Basic per-process rate limiting. Replaced by a shared store in production. */
const attempts = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;

export function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 500) {
    for (const [k, v] of attempts) {
      if (v.every((t) => now - t >= WINDOW_MS)) attempts.delete(k);
    }
  }
  return recent.length > MAX_ATTEMPTS;
}
