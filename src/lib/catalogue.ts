import type { RowDataPacket } from "mysql2/promise";
import { ensureSchema, execute, hasDatabaseConfiguration, query } from "@/lib/db";
import { seedCourses, seedServices, seedVehicles } from "@/content/catalogue-seed";
import { getService } from "@/content/services";
import {
  getServiceDetailDefaults,
  type ServiceBenefit,
  type ServiceFaq,
  type ServicePreparationItem,
} from "@/content/service-detail-defaults";

/**
 * Service and training catalogue.
 *
 * The public site and the administration area read the same records. Seed
 * content is applied once, on the first read of a fresh database; after that
 * the tables are the authority and administration edits are never overwritten.
 */

export type ServiceRecord = {
  id: number;
  code: string;
  name: string;
  slug: string;
  category: string;
  short: string;
  summary: string;
  deliverables: string[];
  audience: string[];
  tagline: string;
  imageAlt: string;
  imageCaption: string;
  preparation: ServicePreparationItem[];
  benefits: ServiceBenefit[];
  faqs: ServiceFaq[];
  nextStep: string;
  responseTime: string;
  confirmationNote: string;
  formNote: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  updatedAt: string;
};

export type ServiceInput = {
  code: string;
  name: string;
  slug: string;
  category: string;
  short: string;
  summary: string;
  deliverables: string;
  audience: string;
  tagline: string;
  imageAlt: string;
  imageCaption: string;
  preparation: ServicePreparationItem[];
  benefits: ServiceBenefit[];
  faqs: ServiceFaq[];
  nextStep: string;
  responseTime: string;
  confirmationNote: string;
  formNote: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
};

export type SessionStatus = "scheduled" | "full" | "cancelled";

export const SESSION_STATUSES: SessionStatus[] = ["scheduled", "full", "cancelled"];

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  scheduled: "Scheduled",
  full: "Full",
  cancelled: "Cancelled",
};

export type SessionRecord = {
  id: number;
  courseId: number;
  startsOn: string;
  endsOn: string | null;
  location: string;
  format: string;
  seats: number;
  status: SessionStatus;
};

export type SessionInput = {
  startsOn: string;
  endsOn: string;
  location: string;
  format: string;
  seats: number;
  status: SessionStatus;
};

export type CourseRecord = {
  id: number;
  code: string;
  title: string;
  category: string;
  summary: string;
  outcomes: string[];
  audience: string;
  level: string;
  durationHours: number;
  formats: string[];
  feeRwf: number | null;
  certificate: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
  updatedAt: string;
  sessions: SessionRecord[];
};

export type CourseInput = {
  code: string;
  title: string;
  category: string;
  summary: string;
  outcomes: string;
  audience: string;
  level: string;
  durationHours: number;
  formats: string;
  feeRwf: number | null;
  certificate: string;
  imageUrl: string;
  active: boolean;
  sortOrder: number;
};

export type VehicleRecord = {
  id: number;
  name: string;
  category: string;
  seats: number;
  transmission: string;
  fuel: string;
  rateRwf: number | null;
  summary: string;
  imageUrl: string;
  galleryImages: string[];
  features: string[];
  rentalTerms: string[];
  active: boolean;
  sortOrder: number;
  updatedAt: string;
};

export type VehicleInput = {
  name: string;
  category: string;
  seats: number;
  transmission: string;
  fuel: string;
  rateRwf: number | null;
  summary: string;
  imageUrl: string;
  galleryImages: string[];
  features: string[];
  rentalTerms: string[];
  active: boolean;
  sortOrder: number;
};

/* ------------------------------------------------------------------ shapes */

type ServiceRow = RowDataPacket & {
  id: number;
  code: string;
  name: string;
  slug: string;
  category: string;
  short: string;
  summary: string | null;
  deliverables: string | null;
  audience: string | null;
  tagline: string | null;
  image_alt: string | null;
  image_caption: string | null;
  preparation: string | null;
  benefits: string | null;
  faqs: string | null;
  next_step: string | null;
  response_time: string | null;
  confirmation_note: string | null;
  form_note: string | null;
  image_url: string;
  active: number | boolean;
  sort_order: number;
  updated_at: Date | string;
};

type CourseRow = RowDataPacket & {
  id: number;
  code: string;
  title: string;
  category: string;
  summary: string | null;
  outcomes: string | null;
  audience: string | null;
  level: string;
  duration_hours: number;
  formats: string | null;
  fee_rwf: number | null;
  certificate: string;
  image_url: string;
  active: number | boolean;
  sort_order: number;
  updated_at: Date | string;
};

type SessionRow = RowDataPacket & {
  id: number;
  course_id: number;
  starts_on: string;
  ends_on: string | null;
  location: string;
  format: string;
  seats: number;
  status: string;
};

type VehicleRow = RowDataPacket & {
  id: number;
  name: string;
  category: string;
  seats: number;
  transmission: string;
  fuel: string;
  rate_rwf: number | null;
  summary: string;
  image_url: string;
  gallery_images: string | null;
  features: string | null;
  rental_terms: string | null;
  active: number | boolean;
  sort_order: number;
  updated_at: Date | string;
};

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function lines(value: string | null): string[] {
  return (value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function list(value: string | null): string[] {
  return (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function hasPreparationItem(value: unknown): value is ServicePreparationItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "label" in value &&
    typeof value.label === "string" &&
    "body" in value &&
    typeof value.body === "string"
  );
}

function hasBenefit(value: unknown): value is ServiceBenefit {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    typeof value.title === "string" &&
    "body" in value &&
    typeof value.body === "string"
  );
}

function hasFaq(value: unknown): value is ServiceFaq {
  return (
    typeof value === "object" &&
    value !== null &&
    "question" in value &&
    typeof value.question === "string" &&
    "answer" in value &&
    typeof value.answer === "string"
  );
}

function parseServiceList<T>(
  value: string | null,
  fallback: T[],
  column: string,
  isItem: (entry: unknown) => entry is T,
): T[] {
  if (value === null) return fallback;

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`Invalid JSON stored in services.${column}`);
  }

  if (!Array.isArray(parsed) || !parsed.every(isItem)) {
    throw new Error(`Invalid service detail data stored in services.${column}`);
  }

  return parsed;
}

function normaliseService(row: ServiceRow): ServiceRecord {
  const defaults = getServiceDetailDefaults(row.slug);
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    slug: row.slug,
    category: row.category,
    short: row.short,
    summary: row.summary ?? "",
    deliverables: lines(row.deliverables),
    audience: lines(row.audience),
    tagline: row.tagline ?? defaults.tagline,
    imageAlt: row.image_alt ?? (defaults.imageAlt || `${row.name} service`),
    imageCaption:
      row.image_caption ?? (defaults.imageCaption || (row.image_url ? "Service image" : "")),
    preparation: parseServiceList(
      row.preparation,
      defaults.preparation,
      "preparation",
      hasPreparationItem,
    ),
    benefits: parseServiceList(row.benefits, defaults.benefits, "benefits", hasBenefit),
    faqs: parseServiceList(row.faqs, defaults.faqs, "faqs", hasFaq),
    nextStep:
      row.next_step === "Submit a request through the contact page"
        ? defaults.nextStep
        : row.next_step ?? defaults.nextStep,
    responseTime: row.response_time ?? defaults.responseTime,
    confirmationNote: row.confirmation_note ?? defaults.confirmationNote,
    formNote: row.form_note ?? defaults.formNote,
    imageUrl: row.image_url ?? "",
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: iso(row.updated_at),
  };
}

function normaliseSession(row: SessionRow): SessionRecord {
  const status = (SESSION_STATUSES as readonly string[]).includes(row.status)
    ? (row.status as SessionStatus)
    : "scheduled";
  return {
    id: row.id,
    courseId: row.course_id,
    startsOn: String(row.starts_on).slice(0, 10),
    endsOn: row.ends_on ? String(row.ends_on).slice(0, 10) : null,
    location: row.location,
    format: row.format,
    seats: Number(row.seats ?? 0),
    status,
  };
}

function normaliseVehicle(row: VehicleRow): VehicleRecord {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    seats: Number(row.seats ?? 0),
    transmission: row.transmission,
    fuel: row.fuel,
    rateRwf: row.rate_rwf === null ? null : Number(row.rate_rwf),
    summary: row.summary,
    imageUrl: row.image_url ?? "",
    galleryImages: lines(row.gallery_images).slice(0, 12),
    features: lines(row.features),
    rentalTerms: lines(row.rental_terms),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: iso(row.updated_at),
  };
}

function normaliseCourse(row: CourseRow, sessions: SessionRecord[]): CourseRecord {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    category: row.category,
    summary: row.summary ?? "",
    outcomes: lines(row.outcomes),
    audience: row.audience ?? "",
    level: row.level,
    durationHours: Number(row.duration_hours ?? 0),
    formats: list(row.formats),
    feeRwf: row.fee_rwf === null ? null : Number(row.fee_rwf),
    certificate: row.certificate,
    imageUrl: row.image_url ?? "",
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: iso(row.updated_at),
    sessions,
  };
}

/* ------------------------------------------------------------- preparation */

let ready: Promise<void> | null = null;

/**
 * Ensures the tables exist and that a fresh database has been seeded. Runs at
 * most once per server process; a failure clears the cached promise so the next
 * request can retry.
 */
export function ensureCatalogue(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await ensureSchema();
      await seedCatalogue();
      await seedFleet();
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function seedCatalogue(): Promise<void> {
  const marker = await query<RowDataPacket[]>(
    "SELECT v FROM app_meta WHERE k = ? LIMIT 1",
    ["catalogue_seed"],
  );
  if (marker.length > 0) return;

  const [serviceCount] = await query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM services",
  );
  if (Number(serviceCount?.total ?? 0) === 0) {
    for (const service of seedServices) {
      await execute(
        `INSERT INTO services
           (code, name, slug, category, short, summary, deliverables, audience, active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          service.code,
          service.name,
          service.slug,
          service.category,
          service.short,
          service.summary,
          service.deliverables.join("\n"),
          service.audience.join("\n"),
          1,
          Number(service.code) || 0,
        ],
      );
    }
  }

  const [courseCount] = await query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM training_courses",
  );
  if (Number(courseCount?.total ?? 0) === 0) {
    for (const [index, course] of seedCourses.entries()) {
      const result = await execute(
        `INSERT INTO training_courses
           (code, title, category, summary, outcomes, audience, level, duration_hours,
            formats, fee_rwf, certificate, active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          course.code,
          course.title,
          course.category,
          course.summary,
          course.outcomes.join("\n"),
          course.audience,
          course.level,
          course.durationHours,
          course.formats.join(", "),
          course.feeRwf,
          course.certificate,
          1,
          index + 1,
        ],
      );

      for (const session of course.sessions) {
        await execute(
          `INSERT INTO training_sessions
             (course_id, starts_on, ends_on, location, format, seats, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            result.insertId,
            session.startsOn,
            session.endsOn ?? null,
            session.location,
            session.format,
            session.seats,
            session.status,
          ],
        );
      }
    }
  }

  /* The marker is written last: a failure above leaves the seed to retry. */
  await execute("INSERT IGNORE INTO app_meta (k, v) VALUES (?, ?)", [
    "catalogue_seed",
    new Date().toISOString(),
  ]);
}

async function seedFleet(): Promise<void> {
  const marker = await query<RowDataPacket[]>(
    "SELECT v FROM app_meta WHERE k = ? LIMIT 1",
    ["vehicle_seed"],
  );
  if (marker.length > 0) return;

  const [count] = await query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM rental_vehicles",
  );
  if (Number(count?.total ?? 0) === 0) {
    for (const [index, vehicle] of seedVehicles.entries()) {
      await execute(
        `INSERT INTO rental_vehicles
           (name, category, seats, transmission, fuel, rate_rwf, summary, active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          vehicle.name,
          vehicle.category,
          vehicle.seats,
          vehicle.transmission,
          vehicle.fuel,
          vehicle.rateRwf,
          vehicle.summary,
          1,
          index + 1,
        ],
      );
    }
  }

  await execute("INSERT IGNORE INTO app_meta (k, v) VALUES (?, ?)", [
    "vehicle_seed",
    new Date().toISOString(),
  ]);
}

/* ---------------------------------------------------------------- services */

const SERVICE_SELECT = `
  SELECT id, code, name, slug, category, short, summary, deliverables, audience,
         tagline, image_alt, image_caption, preparation, benefits, faqs, next_step,
         response_time, confirmation_note, form_note, image_url, active, sort_order, updated_at
  FROM services
`;

export async function listServices(): Promise<ServiceRecord[]> {
  await ensureCatalogue();
  const rows = await query<ServiceRow[]>(
    `${SERVICE_SELECT} ORDER BY sort_order ASC, code ASC, id ASC`,
  );
  return rows.map(normaliseService);
}

export async function listPublishedServices(): Promise<ServiceRecord[]> {
  if (!hasDatabaseConfiguration()) {
    return seedServices.map((seed, index) => {
      const details = getServiceDetailDefaults(seed.slug);
      const staticService = getService(seed.slug);

      return {
        id: index + 1,
        code: seed.code,
        name: seed.name,
        slug: seed.slug,
        category: seed.category,
        short: seed.short,
        summary: seed.summary,
        deliverables: seed.deliverables,
        audience: seed.audience,
        tagline: details.tagline,
        imageAlt: details.imageAlt || `${seed.name} service`,
        imageCaption: details.imageCaption,
        preparation: details.preparation,
        benefits: details.benefits,
        faqs: details.faqs,
        nextStep: details.nextStep,
        responseTime: details.responseTime,
        confirmationNote: details.confirmationNote,
        formNote: details.formNote,
        imageUrl: staticService?.image.src ?? "",
        active: true,
        sortOrder: index,
        updatedAt: "",
      };
    });
  }
  await ensureCatalogue();
  const rows = await query<ServiceRow[]>(
    `${SERVICE_SELECT} WHERE active = 1 ORDER BY sort_order ASC, code ASC, id ASC`,
  );
  return rows.map(normaliseService);
}

export async function getServiceById(id: number): Promise<ServiceRecord | null> {
  await ensureCatalogue();
  const rows = await query<ServiceRow[]>(`${SERVICE_SELECT} WHERE id = ? LIMIT 1`, [id]);
  return rows.length ? normaliseService(rows[0]) : null;
}

export async function getPublishedServiceBySlug(slug: string): Promise<ServiceRecord | null> {
  if (!hasDatabaseConfiguration()) {
    const services = await listPublishedServices();
    return services.find((service) => service.slug === slug) ?? null;
  }
  await ensureCatalogue();
  const rows = await query<ServiceRow[]>(
    `${SERVICE_SELECT} WHERE slug = ? AND active = 1 LIMIT 1`,
    [slug],
  );
  return rows.length ? normaliseService(rows[0]) : null;
}

export async function createService(input: ServiceInput): Promise<number> {
  await ensureCatalogue();
  const result = await execute(
    `INSERT INTO services
       (code, name, slug, category, short, summary, deliverables, audience, tagline,
        image_alt, image_caption, preparation, benefits, faqs, next_step, response_time,
        confirmation_note, form_note, image_url, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.code.trim().slice(0, 10),
      input.name.trim().slice(0, 160),
      input.slug.trim().slice(0, 80),
      input.category.trim().slice(0, 80),
      input.short.trim().slice(0, 400),
      input.summary.trim(),
      input.deliverables.trim(),
      input.audience.trim(),
      input.tagline.trim().slice(0, 400),
      input.imageAlt.trim().slice(0, 500),
      input.imageCaption.trim().slice(0, 500),
      JSON.stringify(input.preparation),
      JSON.stringify(input.benefits),
      JSON.stringify(input.faqs),
      input.nextStep.trim().slice(0, 500),
      input.responseTime.trim().slice(0, 255),
      input.confirmationNote.trim(),
      input.formNote.trim(),
      input.imageUrl.trim().slice(0, 1000),
      input.active ? 1 : 0,
      input.sortOrder,
    ],
  );
  return result.insertId;
}

export async function updateService(id: number, input: ServiceInput): Promise<void> {
  await ensureCatalogue();
  await execute(
    `UPDATE services
     SET code = ?, name = ?, slug = ?, category = ?, short = ?, summary = ?,
         deliverables = ?, audience = ?, tagline = ?, image_alt = ?, image_caption = ?,
         preparation = ?, benefits = ?, faqs = ?, next_step = ?, response_time = ?,
         confirmation_note = ?, form_note = ?, image_url = ?, active = ?, sort_order = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      input.code.trim().slice(0, 10),
      input.name.trim().slice(0, 160),
      input.slug.trim().slice(0, 80),
      input.category.trim().slice(0, 80),
      input.short.trim().slice(0, 400),
      input.summary.trim(),
      input.deliverables.trim(),
      input.audience.trim(),
      input.tagline.trim().slice(0, 400),
      input.imageAlt.trim().slice(0, 500),
      input.imageCaption.trim().slice(0, 500),
      JSON.stringify(input.preparation),
      JSON.stringify(input.benefits),
      JSON.stringify(input.faqs),
      input.nextStep.trim().slice(0, 500),
      input.responseTime.trim().slice(0, 255),
      input.confirmationNote.trim(),
      input.formNote.trim(),
      input.imageUrl.trim().slice(0, 1000),
      input.active ? 1 : 0,
      input.sortOrder,
      id,
    ],
  );
}

export async function deleteService(id: number): Promise<void> {
  await ensureCatalogue();
  await execute("DELETE FROM services WHERE id = ?", [id]);
}

/* ------------------------------------------------------------- training */

const COURSE_SELECT = `
  SELECT id, code, title, category, summary, outcomes, audience, level,
         duration_hours, formats, fee_rwf, certificate, image_url, active, sort_order, updated_at
  FROM training_courses
`;

async function sessionsFor(courseIds: number[]): Promise<Map<number, SessionRecord[]>> {
  const map = new Map<number, SessionRecord[]>();
  if (courseIds.length === 0) return map;

  const placeholders = courseIds.map(() => "?").join(", ");
  const rows = await query<SessionRow[]>(
    `SELECT id, course_id, DATE_FORMAT(starts_on, '%Y-%m-%d') AS starts_on,
            DATE_FORMAT(ends_on, '%Y-%m-%d') AS ends_on,
            location, format, seats, status
     FROM training_sessions
     WHERE course_id IN (${placeholders})
     ORDER BY starts_on ASC, id ASC`,
    courseIds,
  );

  for (const row of rows) {
    const list = map.get(row.course_id) ?? [];
    list.push(normaliseSession(row));
    map.set(row.course_id, list);
  }
  return map;
}

export async function listCourses(): Promise<CourseRecord[]> {
  await ensureCatalogue();
  const rows = await query<CourseRow[]>(
    `${COURSE_SELECT} ORDER BY sort_order ASC, code ASC, id ASC`,
  );
  const sessions = await sessionsFor(rows.map((row) => row.id));
  return rows.map((row) => normaliseCourse(row, sessions.get(row.id) ?? []));
}

/** Only courses published from administration, with future sessions only. */
export async function listPublishedCourses(): Promise<CourseRecord[]> {
  if (!hasDatabaseConfiguration()) return [];
  await ensureCatalogue();
  const rows = await query<CourseRow[]>(
    `${COURSE_SELECT} WHERE active = 1 ORDER BY sort_order ASC, code ASC, id ASC`,
  );
  const sessions = await sessionsFor(rows.map((row) => row.id));
  const today = new Date().toISOString().slice(0, 10);

  return rows.map((row) =>
    normaliseCourse(
      row,
      (sessions.get(row.id) ?? []).filter(
        (session) => session.startsOn >= today && session.status !== "cancelled",
      ),
    ),
  );
}

export function courseTitleSlug(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function courseRouteSlug(
  course: Pick<CourseRecord, "id" | "title">,
  courses: readonly Pick<CourseRecord, "id" | "title">[],
): string {
  const base = courseTitleSlug(course.title) || `course-${course.id}`;
  const hasDuplicate = courses.some(
    (other) => other.id !== course.id && courseTitleSlug(other.title) === base,
  );
  return hasDuplicate ? `${base}-${course.id}` : base;
}

export async function getCourseById(id: number): Promise<CourseRecord | null> {
  await ensureCatalogue();
  const rows = await query<CourseRow[]>(`${COURSE_SELECT} WHERE id = ? LIMIT 1`, [id]);
  if (!rows.length) return null;
  const sessions = await sessionsFor([id]);
  return normaliseCourse(rows[0], sessions.get(id) ?? []);
}

export async function getPublishedCourseById(id: number): Promise<CourseRecord | null> {
  if (!hasDatabaseConfiguration()) return null;
  await ensureCatalogue();
  const rows = await query<CourseRow[]>(
    `${COURSE_SELECT} WHERE id = ? AND active = 1 LIMIT 1`,
    [id],
  );
  if (!rows.length) return null;

  const sessions = await sessionsFor([id]);
  const today = new Date().toISOString().slice(0, 10);
  const upcomingSessions = (sessions.get(id) ?? []).filter(
    (session) => session.startsOn >= today && session.status !== "cancelled",
  );
  return normaliseCourse(rows[0], upcomingSessions);
}

export async function createCourse(input: CourseInput): Promise<number> {
  await ensureCatalogue();
  const result = await execute(
    `INSERT INTO training_courses
       (code, title, category, summary, outcomes, audience, level, duration_hours,
        formats, fee_rwf, certificate, image_url, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.code.trim().slice(0, 16),
      input.title.trim().slice(0, 160),
      input.category.trim().slice(0, 80),
      input.summary.trim(),
      input.outcomes.trim(),
      input.audience.trim().slice(0, 500),
      input.level.trim().slice(0, 40),
      input.durationHours,
      input.formats.trim().slice(0, 160),
      input.feeRwf,
      input.certificate.trim().slice(0, 160),
      input.imageUrl.trim().slice(0, 1000),
      input.active ? 1 : 0,
      input.sortOrder,
    ],
  );
  return result.insertId;
}

export async function updateCourse(id: number, input: CourseInput): Promise<void> {
  await ensureCatalogue();
  await execute(
    `UPDATE training_courses
     SET code = ?, title = ?, category = ?, summary = ?, outcomes = ?, audience = ?,
         level = ?, duration_hours = ?, formats = ?, fee_rwf = ?, certificate = ?,
         image_url = ?, active = ?, sort_order = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      input.code.trim().slice(0, 16),
      input.title.trim().slice(0, 160),
      input.category.trim().slice(0, 80),
      input.summary.trim(),
      input.outcomes.trim(),
      input.audience.trim().slice(0, 500),
      input.level.trim().slice(0, 40),
      input.durationHours,
      input.formats.trim().slice(0, 160),
      input.feeRwf,
      input.certificate.trim().slice(0, 160),
      input.imageUrl.trim().slice(0, 1000),
      input.active ? 1 : 0,
      input.sortOrder,
      id,
    ],
  );
}

export async function deleteCourse(id: number): Promise<void> {
  await ensureCatalogue();
  await execute("DELETE FROM training_courses WHERE id = ?", [id]);
}

/* --------------------------------------------------------------- vehicles */

const VEHICLE_SELECT = `
  SELECT id, name, category, seats, transmission, fuel, rate_rwf, summary,
         image_url, gallery_images, features, rental_terms, active, sort_order, updated_at
  FROM rental_vehicles
`;

export async function listVehicles(): Promise<VehicleRecord[]> {
  await ensureCatalogue();
  const rows = await query<VehicleRow[]>(
    `${VEHICLE_SELECT} ORDER BY sort_order ASC, name ASC, id ASC`,
  );
  return rows.map(normaliseVehicle);
}

export async function listPublishedVehicles(): Promise<VehicleRecord[]> {
  if (!hasDatabaseConfiguration()) return [];
  await ensureCatalogue();
  const rows = await query<VehicleRow[]>(
    `${VEHICLE_SELECT} WHERE active = 1 ORDER BY sort_order ASC, name ASC, id ASC`,
  );
  return rows.map(normaliseVehicle);
}

export async function getVehicleById(id: number): Promise<VehicleRecord | null> {
  await ensureCatalogue();
  const rows = await query<VehicleRow[]>(`${VEHICLE_SELECT} WHERE id = ? LIMIT 1`, [id]);
  return rows.length ? normaliseVehicle(rows[0]) : null;
}

export async function getPublishedVehicleById(id: number): Promise<VehicleRecord | null> {
  if (!hasDatabaseConfiguration()) return null;
  await ensureCatalogue();
  const rows = await query<VehicleRow[]>(
    `${VEHICLE_SELECT} WHERE id = ? AND active = 1 LIMIT 1`,
    [id],
  );
  return rows.length ? normaliseVehicle(rows[0]) : null;
}

export async function createVehicle(input: VehicleInput): Promise<number> {
  await ensureCatalogue();
  const result = await execute(
    `INSERT INTO rental_vehicles
       (name, category, seats, transmission, fuel, rate_rwf, summary, image_url,
        gallery_images, features, rental_terms, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name.trim().slice(0, 160),
      input.category.trim().slice(0, 80),
      input.seats,
      input.transmission.trim().slice(0, 40),
      input.fuel.trim().slice(0, 40),
      input.rateRwf,
      input.summary.trim().slice(0, 500),
      input.imageUrl.trim().slice(0, 1000),
      input.galleryImages.slice(0, 12).map((image) => image.trim().slice(0, 1000)).join("\n"),
      input.features.join("\n"),
      input.rentalTerms.join("\n"),
      input.active ? 1 : 0,
      input.sortOrder,
    ],
  );
  return result.insertId;
}

export async function updateVehicle(id: number, input: VehicleInput): Promise<void> {
  await ensureCatalogue();
  await execute(
    `UPDATE rental_vehicles
     SET name = ?, category = ?, seats = ?, transmission = ?, fuel = ?, rate_rwf = ?,
         summary = ?, image_url = ?, gallery_images = ?, features = ?, rental_terms = ?,
         active = ?, sort_order = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      input.name.trim().slice(0, 160),
      input.category.trim().slice(0, 80),
      input.seats,
      input.transmission.trim().slice(0, 40),
      input.fuel.trim().slice(0, 40),
      input.rateRwf,
      input.summary.trim().slice(0, 500),
      input.imageUrl.trim().slice(0, 1000),
      input.galleryImages.slice(0, 12).map((image) => image.trim().slice(0, 1000)).join("\n"),
      input.features.join("\n"),
      input.rentalTerms.join("\n"),
      input.active ? 1 : 0,
      input.sortOrder,
      id,
    ],
  );
}

export async function deleteVehicle(id: number): Promise<void> {
  await ensureCatalogue();
  await execute("DELETE FROM rental_vehicles WHERE id = ?", [id]);
}

export async function createSession(courseId: number, input: SessionInput): Promise<void> {
  await ensureCatalogue();
  await execute(
    `INSERT INTO training_sessions
       (course_id, starts_on, ends_on, location, format, seats, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      courseId,
      input.startsOn,
      input.endsOn || null,
      input.location.trim().slice(0, 160),
      input.format.trim().slice(0, 40),
      input.seats,
      input.status,
    ],
  );
}

export async function updateSession(id: number, input: SessionInput): Promise<void> {
  await ensureCatalogue();
  await execute(
    `UPDATE training_sessions
     SET starts_on = ?, ends_on = ?, location = ?, format = ?, seats = ?, status = ?
     WHERE id = ?`,
    [
      input.startsOn,
      input.endsOn || null,
      input.location.trim().slice(0, 160),
      input.format.trim().slice(0, 40),
      input.seats,
      input.status,
      id,
    ],
  );
}

export async function deleteSession(id: number): Promise<void> {
  await ensureCatalogue();
  await execute("DELETE FROM training_sessions WHERE id = ?", [id]);
}
