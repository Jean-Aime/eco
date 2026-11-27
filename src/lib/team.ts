import type { RowDataPacket } from "mysql2/promise";
import { execute, getPool, hasDatabaseConfiguration, query } from "@/lib/db";

export type TeamMember = {
  id: number;
  fullName: string;
  position: string;
  biography: string;
  photoUrl: string;
  photoAlt: string;
  publicationApproved: boolean;
  published: boolean;
  sortOrder: number;
  updatedAt: string;
};

export type TeamMemberInput = Omit<TeamMember, "id" | "updatedAt">;

const TEAM_PLACEHOLDER_SEED_KEY = "team_profile_placeholders_v1";

const teamMemberPlaceholders = [1, 2, 3, 4].map((number) => ({
  fullName: `Team member placeholder ${number}`,
  position: "Role to be confirmed",
  sortOrder: number * 10,
}));

interface TeamMemberRow extends RowDataPacket {
  id: number;
  full_name: string;
  position: string;
  biography: string;
  photo_url: string;
  photo_alt: string;
  publication_approved: number;
  published: number;
  sort_order: number;
  updated_at: string;
}

function mapTeamMember(row: TeamMemberRow): TeamMember {
  return {
    id: row.id,
    fullName: row.full_name,
    position: row.position,
    biography: row.biography,
    photoUrl: row.photo_url,
    photoAlt: row.photo_alt,
    publicationApproved: Boolean(row.publication_approved),
    published: Boolean(row.published),
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

export function isTeamMemberPlaceholder(
  member: Pick<TeamMember, "fullName" | "position">,
): boolean {
  return (
    /^Team member placeholder \d+$/i.test(member.fullName.trim()) ||
    member.position.trim().toLowerCase() === "role to be confirmed"
  );
}

export function isTeamMemberPublic(
  member: Pick<
    TeamMember,
    "fullName" | "position" | "published" | "publicationApproved"
  >,
): boolean {
  return (
    member.published &&
    member.publicationApproved &&
    !isTeamMemberPlaceholder(member)
  );
}

const TEAM_MEMBER_COLUMNS = `
  id, full_name, position, biography, photo_url, photo_alt,
  publication_approved, published, sort_order, updated_at
`;

let teamPlaceholderSeedPromise: Promise<void> | null = null;

async function seedTeamMemberPlaceholdersOnce(): Promise<void> {
  await query<Array<RowDataPacket & { v: string }>>(
    "SELECT v FROM app_meta WHERE k = ? LIMIT 1",
    [TEAM_PLACEHOLDER_SEED_KEY],
  );

  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      "INSERT IGNORE INTO app_meta (k, v) VALUES (?, '')",
      [TEAM_PLACEHOLDER_SEED_KEY],
    );
    const [markers] = await connection.execute<Array<RowDataPacket & { v: string }>>(
      "SELECT v FROM app_meta WHERE k = ? LIMIT 1 FOR UPDATE",
      [TEAM_PLACEHOLDER_SEED_KEY],
    );
    if (markers[0]?.v === "complete") {
      await connection.commit();
      return;
    }

    const [counts] = await connection.execute<Array<RowDataPacket & { total: number }>>(
      "SELECT COUNT(*) AS total FROM team_members",
    );
    if (Number(counts[0]?.total) === 0) {
      for (const member of teamMemberPlaceholders) {
        await connection.execute(
          `INSERT INTO team_members (
             full_name, position, biography, photo_url, photo_alt,
             publication_approved, published, sort_order
           ) VALUES (?, ?, '', '', '', 0, 0, ?)`,
          [member.fullName, member.position, member.sortOrder],
        );
      }
    }

    await connection.execute(
      "UPDATE app_meta SET v = 'complete' WHERE k = ?",
      [TEAM_PLACEHOLDER_SEED_KEY],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function ensureTeamMemberPlaceholders(): Promise<void> {
  if (!teamPlaceholderSeedPromise) {
    teamPlaceholderSeedPromise = seedTeamMemberPlaceholdersOnce().catch((error) => {
      teamPlaceholderSeedPromise = null;
      throw error;
    });
  }
  await teamPlaceholderSeedPromise;
}

export async function listTeamMembers(): Promise<TeamMember[]> {
  await ensureTeamMemberPlaceholders();
  const rows = await query<TeamMemberRow[]>(
    `SELECT ${TEAM_MEMBER_COLUMNS}
     FROM team_members
     ORDER BY sort_order ASC, full_name ASC`,
  );
  return rows.map(mapTeamMember);
}

export async function listPublishedTeamMembers(): Promise<TeamMember[]> {
  if (!hasDatabaseConfiguration()) return [];

  const rows = await query<TeamMemberRow[]>(
    `SELECT ${TEAM_MEMBER_COLUMNS}
     FROM team_members
     WHERE published = 1 AND publication_approved = 1
     ORDER BY sort_order ASC, full_name ASC`,
  );
  return rows.map(mapTeamMember).filter(isTeamMemberPublic);
}

export async function createTeamMember(input: TeamMemberInput): Promise<number> {
  const result = await execute(
    `INSERT INTO team_members (
       full_name, position, biography, photo_url, photo_alt,
       publication_approved, published, sort_order
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.fullName,
      input.position,
      input.biography,
      input.photoUrl,
      input.photoAlt,
      input.publicationApproved ? 1 : 0,
      input.published ? 1 : 0,
      input.sortOrder,
    ],
  );
  return result.insertId;
}

export async function updateTeamMember(
  id: number,
  input: TeamMemberInput,
): Promise<boolean> {
  const result = await execute(
    `UPDATE team_members
     SET full_name = ?, position = ?, biography = ?, photo_url = ?, photo_alt = ?,
         publication_approved = ?, published = ?, sort_order = ?
     WHERE id = ?`,
    [
      input.fullName,
      input.position,
      input.biography,
      input.photoUrl,
      input.photoAlt,
      input.publicationApproved ? 1 : 0,
      input.published ? 1 : 0,
      input.sortOrder,
      id,
    ],
  );
  return result.affectedRows > 0;
}

export async function deleteTeamMember(id: number): Promise<boolean> {
  const result = await execute("DELETE FROM team_members WHERE id = ?", [id]);
  return result.affectedRows > 0;
}
