import type { RowDataPacket } from "mysql2/promise";
import { execute, hasDatabaseConfiguration, query } from "@/lib/db";

export type ProjectCaseStudy = {
  id: number;
  slug: string;
  title: string;
  clientName: string;
  showClientName: boolean;
  clientApproved: boolean;
  isDemo: boolean;
  sector: string;
  serviceArea: string;
  location: string;
  completedOn: string;
  summary: string;
  challenge: string;
  workDelivered: string;
  verifiedOutcome: string;
  imageUrl: string;
  imageAlt: string;
  draft: boolean;
  sortOrder: number;
  updatedAt: string;
};

export type ProjectCaseStudyInput = Omit<ProjectCaseStudy, "id" | "updatedAt">;

export function isProjectCaseStudyStarter(
  project: Pick<
    ProjectCaseStudy,
    "title" | "sector" | "summary" | "challenge" | "workDelivered" | "verifiedOutcome"
  >,
): boolean {
  return (
    project.title.startsWith("STARTER DRAFT") ||
    project.sector === "Sector to be confirmed" ||
    project.summary.includes("Admin template only.") ||
    project.challenge.includes("Starter prompt only:") ||
    project.workDelivered.includes("Starter prompt only:") ||
    project.verifiedOutcome.includes("No verified result supplied.")
  );
}

export function isProjectCaseStudyPublic(
  project: Pick<
    ProjectCaseStudy,
    | "title"
    | "sector"
    | "summary"
    | "challenge"
    | "workDelivered"
    | "verifiedOutcome"
    | "draft"
    | "clientApproved"
    | "isDemo"
  >,
): boolean {
  return (
    !project.draft &&
    !isProjectCaseStudyStarter(project) &&
    (project.isDemo || project.clientApproved)
  );
}

const STARTER_SEED_KEY = "project_case_starters_v1";

const projectCaseStudyStarters: ProjectCaseStudyInput[] = [
  {
    slug: "starter-ehs-consultancy",
    title: "STARTER DRAFT — EHS consultancy engagement",
    clientName: "",
    showClientName: false,
    clientApproved: false,
    isDemo: false,
    sector: "Sector to be confirmed",
    serviceArea: "Environmental Health & Safety Consultancy",
    location: "",
    completedOn: "",
    summary:
      "Admin template only. No specific completed project has been provided. Replace this with verified project details before publishing.",
    challenge:
      "Starter prompt only: replace with the actual client requirement, site context and evidence from a completed EcoHealth engagement. Do not retain this placeholder in a published record.",
    workDelivered:
      "Starter prompt only: record work actually delivered, dates, responsibilities and supporting evidence. Do not infer delivery from the service description.",
    verifiedOutcome:
      "No verified result supplied. Add only an outcome supported by records or client confirmation, or keep this record unpublished.",
    imageUrl: "",
    imageAlt: "",
    draft: true,
    sortOrder: 10,
  },
  {
    slug: "starter-transport-logistics",
    title: "STARTER DRAFT — Transport and logistics engagement",
    clientName: "",
    showClientName: false,
    clientApproved: false,
    isDemo: false,
    sector: "Sector to be confirmed",
    serviceArea: "Transport & Logistics",
    location: "",
    completedOn: "",
    summary:
      "Admin template only. No specific completed project has been provided. Replace this with verified project details before publishing.",
    challenge:
      "Starter prompt only: describe the actual movement or logistics requirement, its constraints and the evidence available from a completed engagement.",
    workDelivered:
      "Starter prompt only: record the transport or logistics work actually delivered, dates, responsibilities and supporting evidence.",
    verifiedOutcome:
      "No verified result supplied. Add only an outcome supported by records or client confirmation, or keep this record unpublished.",
    imageUrl: "",
    imageAlt: "",
    draft: true,
    sortOrder: 20,
  },
  {
    slug: "starter-rigging-lifting",
    title: "STARTER DRAFT — Rigging and lifting engagement",
    clientName: "",
    showClientName: false,
    clientApproved: false,
    isDemo: false,
    sector: "Sector to be confirmed",
    serviceArea: "Rigging & Lifting Services",
    location: "",
    completedOn: "",
    summary:
      "Admin template only. No specific completed project has been provided. Replace this with verified project details before publishing.",
    challenge:
      "Starter prompt only: add the real lifting requirement and site constraints from a completed engagement, without including unapproved client details.",
    workDelivered:
      "Starter prompt only: describe the rigging or lifting work actually delivered and identify the records that substantiate it.",
    verifiedOutcome:
      "No verified result supplied. Add only an outcome supported by records or client confirmation, or keep this record unpublished.",
    imageUrl: "",
    imageAlt: "",
    draft: true,
    sortOrder: 30,
  },
  {
    slug: "starter-waste-management",
    title: "STARTER DRAFT — Waste management engagement",
    clientName: "",
    showClientName: false,
    clientApproved: false,
    isDemo: false,
    sector: "Sector to be confirmed",
    serviceArea: "Waste Management",
    location: "",
    completedOn: "",
    summary:
      "Admin template only. No specific completed project has been provided. Replace this with verified project details before publishing.",
    challenge:
      "Starter prompt only: describe the actual waste-management requirement and site context from a completed engagement.",
    workDelivered:
      "Starter prompt only: record the waste-management work actually delivered and the available transfer, collection or compliance records.",
    verifiedOutcome:
      "No verified result supplied. Add only an outcome supported by records or client confirmation, or keep this record unpublished.",
    imageUrl: "",
    imageAlt: "",
    draft: true,
    sortOrder: 40,
  },
];

let starterSeedPromise: Promise<void> | null = null;

type ProjectRow = RowDataPacket & {
  id: number;
  slug: string;
  title: string;
  client_name: string;
  show_client_name: number | boolean;
  client_approved: number | boolean;
  is_demo: number | boolean;
  sector: string;
  service_area: string;
  location: string;
  completed_on: Date | string | null;
  summary: string;
  challenge: string;
  work_delivered: string;
  verified_outcome: string;
  image_url: string;
  image_alt: string;
  draft: number | boolean;
  sort_order: number;
  updated_at: Date | string;
};

function dateOnly(value: Date | string | null): string {
  if (!value) return "";
  if (typeof value === "string") return value.slice(0, 10);
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function normalise(row: ProjectRow): ProjectCaseStudy {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    clientName: row.client_name ?? "",
    showClientName: Boolean(row.show_client_name),
    clientApproved: Boolean(row.client_approved),
    isDemo: Boolean(row.is_demo),
    sector: row.sector ?? "",
    serviceArea: row.service_area ?? "",
    location: row.location ?? "",
    completedOn: dateOnly(row.completed_on),
    summary: row.summary ?? "",
    challenge: row.challenge ?? "",
    workDelivered: row.work_delivered ?? "",
    verifiedOutcome: row.verified_outcome ?? "",
    imageUrl: row.image_url ?? "",
    imageAlt: row.image_alt ?? "",
    draft: Boolean(row.draft),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: iso(row.updated_at),
  };
}

const PROJECT_SELECT = `
  SELECT id, slug, title, client_name, show_client_name, client_approved, is_demo,
         sector, service_area, location, completed_on, summary, challenge,
         work_delivered, verified_outcome, image_url, image_alt, draft,
         sort_order, updated_at
  FROM project_case_studies
`;

const PUBLIC_PROJECT_FILTER = "draft = 0 AND (client_approved = 1 OR is_demo = 1)";

async function seedProjectCaseStudyStartersOnce(): Promise<void> {
  const marker = await query<Array<RowDataPacket & { v: string }>>(
    "SELECT v FROM app_meta WHERE k = ? LIMIT 1",
    [STARTER_SEED_KEY],
  );
  if (marker[0]?.v === "complete") return;

  await execute(
    "INSERT IGNORE INTO app_meta (k, v) VALUES (?, '')",
    [STARTER_SEED_KEY],
  );
  for (const project of projectCaseStudyStarters) {
    await execute(
      `INSERT IGNORE INTO project_case_studies
        (slug, title, client_name, show_client_name, client_approved, is_demo, sector, service_area,
         location, completed_on, summary, challenge, work_delivered, verified_outcome,
         image_url, image_alt, draft, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project.slug,
        project.title,
        project.clientName,
        project.showClientName ? 1 : 0,
        project.clientApproved ? 1 : 0,
        project.isDemo ? 1 : 0,
        project.sector,
        project.serviceArea,
        project.location,
        project.completedOn || null,
        project.summary,
        project.challenge,
        project.workDelivered,
        project.verifiedOutcome,
        project.imageUrl,
        project.imageAlt,
        project.draft ? 1 : 0,
        project.sortOrder,
      ],
    );
  }
  await execute(
    "UPDATE app_meta SET v = 'complete' WHERE k = ?",
    [STARTER_SEED_KEY],
  );
}

async function ensureProjectCaseStudyStarters(): Promise<void> {
  if (!starterSeedPromise) {
    starterSeedPromise = seedProjectCaseStudyStartersOnce().catch((error) => {
      starterSeedPromise = null;
      throw error;
    });
  }
  await starterSeedPromise;
}

export async function listProjectCaseStudies(): Promise<ProjectCaseStudy[]> {
  await ensureProjectCaseStudyStarters();
  const rows = await query<ProjectRow[]>(
    `${PROJECT_SELECT} ORDER BY sort_order ASC, updated_at DESC, title ASC`,
  );
  return rows.map(normalise);
}

export async function getProjectCaseStudyBySlug(
  slug: string,
): Promise<ProjectCaseStudy | null> {
  await ensureProjectCaseStudyStarters();
  const rows = await query<ProjectRow[]>(
    `${PROJECT_SELECT} WHERE slug = ? LIMIT 1`,
    [slug],
  );
  return rows.length ? normalise(rows[0]) : null;
}

export async function listPublishedProjectCaseStudies(): Promise<ProjectCaseStudy[]> {
  if (!hasDatabaseConfiguration()) return [];

  await ensureProjectCaseStudyStarters();
  const rows = await query<ProjectRow[]>(
    `${PROJECT_SELECT}
     WHERE ${PUBLIC_PROJECT_FILTER}
     ORDER BY completed_on DESC, sort_order ASC, title ASC`,
  );
  return rows.map(normalise).filter(isProjectCaseStudyPublic);
}

export async function getPublishedProjectCaseStudy(
  slug: string,
): Promise<ProjectCaseStudy | null> {
  if (!hasDatabaseConfiguration()) return null;

  await ensureProjectCaseStudyStarters();
  const rows = await query<ProjectRow[]>(
    `${PROJECT_SELECT}
     WHERE slug = ? AND ${PUBLIC_PROJECT_FILTER}
     LIMIT 1`,
    [slug],
  );
  if (!rows.length) return null;
  const project = normalise(rows[0]);
  return isProjectCaseStudyPublic(project) ? project : null;
}

export async function createProjectCaseStudy(input: ProjectCaseStudyInput): Promise<number> {
  const result = await execute(
    `INSERT INTO project_case_studies
      (slug, title, client_name, show_client_name, client_approved, is_demo, sector, service_area,
       location, completed_on, summary, challenge, work_delivered, verified_outcome,
       image_url, image_alt, draft, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.slug,
      input.title,
      input.clientName,
      input.showClientName ? 1 : 0,
      input.clientApproved ? 1 : 0,
      input.isDemo ? 1 : 0,
      input.sector,
      input.serviceArea,
      input.location,
      input.completedOn || null,
      input.summary,
      input.challenge,
      input.workDelivered,
      input.verifiedOutcome,
      input.imageUrl,
      input.imageAlt,
      input.draft ? 1 : 0,
      input.sortOrder,
    ],
  );
  return result.insertId;
}

export async function updateProjectCaseStudy(
  slug: string,
  input: ProjectCaseStudyInput,
): Promise<boolean> {
  const result = await execute(
    `UPDATE project_case_studies
     SET slug = ?, title = ?, client_name = ?, show_client_name = ?, client_approved = ?, is_demo = ?,
         sector = ?, service_area = ?, location = ?, completed_on = ?, summary = ?,
         challenge = ?, work_delivered = ?, verified_outcome = ?, image_url = ?,
         image_alt = ?, draft = ?, sort_order = ?, updated_at = NOW()
     WHERE slug = ?`,
    [
      input.slug,
      input.title,
      input.clientName,
      input.showClientName ? 1 : 0,
      input.clientApproved ? 1 : 0,
      input.isDemo ? 1 : 0,
      input.sector,
      input.serviceArea,
      input.location,
      input.completedOn || null,
      input.summary,
      input.challenge,
      input.workDelivered,
      input.verifiedOutcome,
      input.imageUrl,
      input.imageAlt,
      input.draft ? 1 : 0,
      input.sortOrder,
      slug,
    ],
  );
  return result.affectedRows > 0;
}

export async function deleteProjectCaseStudy(slug: string): Promise<boolean> {
  const result = await execute(
    "DELETE FROM project_case_studies WHERE slug = ?",
    [slug],
  );
  return result.affectedRows > 0;
}
