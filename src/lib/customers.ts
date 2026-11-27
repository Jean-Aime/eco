import type { RowDataPacket } from "mysql2/promise";
import { execute, query } from "@/lib/db";
import type { EnquiryValues } from "@/lib/enquiry";

/**
 * Customers.
 *
 * Every enquiry is attached to a customer record keyed by email address. That
 * gives staff one place to see everything a client has asked for, and lets the
 * tracking page verify that the person asking owns the reference.
 */

export type Customer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  requests: number;
};

export type CustomerInput = {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  notes: string;
};

type CustomerRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  requests: number | string;
};

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function normalise(row: CustomerRow): Customer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    organisation: row.organisation,
    notes: row.notes ?? "",
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
    requests: Number(row.requests ?? 0),
  };
}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) && email.length <= 190;
}

const SELECT = `
  SELECT c.*, (
    SELECT COUNT(*) FROM enquiries e WHERE e.customer_id = c.id
  ) AS requests
  FROM customers c
`;

export async function listCustomers(search = ""): Promise<Customer[]> {
  const term = search.trim();
  const rows = term
    ? await query<CustomerRow[]>(
        `${SELECT}
         WHERE c.name LIKE ? OR c.email LIKE ? OR c.organisation LIKE ? OR c.phone LIKE ?
         ORDER BY c.updated_at DESC, c.id DESC`,
        [`%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`],
      )
    : await query<CustomerRow[]>(`${SELECT} ORDER BY c.updated_at DESC, c.id DESC`);
  return rows.map(normalise);
}

export async function getCustomer(id: number): Promise<Customer | null> {
  const rows = await query<CustomerRow[]>(`${SELECT} WHERE c.id = ? LIMIT 1`, [id]);
  return rows.length ? normalise(rows[0]) : null;
}

export async function findCustomerByEmail(email: string): Promise<Customer | null> {
  const rows = await query<CustomerRow[]>(`${SELECT} WHERE c.email = ? LIMIT 1`, [
    normaliseEmail(email),
  ]);
  return rows.length ? normalise(rows[0]) : null;
}

export async function createCustomer(input: CustomerInput): Promise<number> {
  const result = await execute(
    `INSERT INTO customers (name, email, phone, organisation, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.name.trim().slice(0, 120),
      normaliseEmail(input.email),
      input.phone.trim().slice(0, 40),
      input.organisation.trim().slice(0, 160),
      input.notes.trim(),
    ],
  );
  return result.insertId;
}

export async function updateCustomer(id: number, input: CustomerInput): Promise<void> {
  await execute(
    `UPDATE customers
     SET name = ?, email = ?, phone = ?, organisation = ?, notes = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      input.name.trim().slice(0, 120),
      normaliseEmail(input.email),
      input.phone.trim().slice(0, 40),
      input.organisation.trim().slice(0, 160),
      input.notes.trim(),
      id,
    ],
  );
}

/** Enquiries are detached (customer_id set null) by the foreign key. */
export async function deleteCustomer(id: number): Promise<void> {
  await execute("DELETE FROM customers WHERE id = ?", [id]);
}

/**
 * Finds or creates the customer behind a public submission. Called inside the
 * same serialised write path as the enquiry insert.
 */
export async function upsertCustomerFromEnquiry(values: EnquiryValues): Promise<number | null> {
  const email = normaliseEmail(values.email ?? "");
  if (!isValidEmail(email)) return null;

  const name = (values.fullName ?? "").trim().slice(0, 120) || email.split("@")[0];
  const phone = (values.phone ?? "").trim().slice(0, 40);
  const organisation = (values.organisation ?? "").trim().slice(0, 160);

  const existing = await findCustomerByEmail(email);
  if (existing) {
    /* Fill blanks with what the latest submission supplied; never overwrite. */
    const nextPhone = existing.phone || phone;
    const nextOrganisation = existing.organisation || organisation;
    if (nextPhone !== existing.phone || nextOrganisation !== existing.organisation) {
      await execute(
        `UPDATE customers SET phone = ?, organisation = ?, updated_at = NOW() WHERE id = ?`,
        [nextPhone, nextOrganisation, existing.id],
      );
    }
    return existing.id;
  }

  return createCustomer({ name, email, phone, organisation, notes: "" });
}
