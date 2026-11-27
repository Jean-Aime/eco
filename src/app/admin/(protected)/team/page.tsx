import Link from "next/link";
import { AdminModal } from "@/components/admin/modal";
import { Empty, Panel, StatCard } from "@/components/admin/ui";
import {
  CreateTeamMemberForm,
  EditTeamMemberForm,
} from "@/components/admin/team-member-form";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import {
  isTeamMemberPlaceholder,
  isTeamMemberPublic,
  listTeamMembers,
  type TeamMember,
} from "@/lib/team";
import { deleteTeamMemberAction } from "../../team-actions";

export const metadata = { title: "Team — Administration" };

function teamError(
  flags: { error?: string; edit?: string },
  member: TeamMember,
): string | undefined {
  if (flags.edit !== String(member.id)) return undefined;
  if (flags.error === "approval") {
    return "Record written publication consent before publishing this profile.";
  }
  if (flags.error === "placeholder") {
    return "Replace the placeholder name and role with confirmed team details before publishing.";
  }
  if (flags.error === "missing") return "That team profile no longer exists. Refresh the list.";
  if (flags.error === "details") {
    return "Check the name, role, image URL and field lengths, then try again.";
  }
  return undefined;
}

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<{
    saved?: string;
    deleted?: string;
    error?: string;
    edit?: string;
    confirm?: string;
  }>;
}) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");
  const flags = await searchParams;
  const members = await listTeamMembers();
  const published = members.filter(isTeamMemberPublic).length;
  const awaitingApproval = members.filter(
    (member) => !isTeamMemberPlaceholder(member) && !member.publicationApproved,
  ).length;

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Team profiles</h1>
          <p className="adm__sub">
            Manage the people shown on About. A profile stays hidden unless it is published and
            written permission for public use is recorded.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add team member"
            title="Create team profile"
            description="Enter confirmed details only. Get the member's written approval before publishing."
            size="large"
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <CreateTeamMemberForm />
          </AdminModal>
          <Link href="/about" className="adm-btn adm-btn--quiet" target="_blank" rel="noreferrer">
            Preview About page
          </Link>
        </div>
      </header>

      {flags.saved ? (
        <p className="adm-login__success" role="status">Team profile saved.</p>
      ) : null}
      {flags.deleted === "1" ? (
        <p className="adm-login__success" role="status">Team profile deleted.</p>
      ) : null}
      {flags.error && !flags.edit ? (
        <p className="adm-login__error" role="alert">
          {flags.error === "approval"
            ? "Record written publication consent before publishing this profile."
            : flags.error === "placeholder"
              ? "Replace the placeholder name and role with confirmed team details before publishing."
              : flags.error === "confirm"
                ? "The confirmation did not match. The profile was not deleted."
                : flags.error === "missing"
                  ? "That team profile no longer exists. Refresh the list."
                  : "Check the name, role, image URL and field lengths, then try again."}
        </p>
      ) : null}

      <div className="adm-stats">
        <StatCard label="Team profiles" value={members.length} note="All records" />
        <StatCard label="Published" value={published} note="Visible on About" />
        <StatCard
          label="Consent missing"
          value={awaitingApproval}
          note="Cannot be published"
        />
      </div>

      <Panel title="Team directory" aside={`${members.length} profiles`}>
        {members.length === 0 ? (
          <Empty title="No team profiles yet">
            Add confirmed names and roles when the team is ready. Profiles remain private until
            publication consent is recorded and the profile is published.
          </Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Team member</th>
                  <th>Publication approval</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => {
                  const isPlaceholder = isTeamMemberPlaceholder(member);
                  const isPublic = isTeamMemberPublic(member);
                  return (
                    <tr key={member.id}>
                      <td>
                        <strong>{member.fullName}</strong>
                        <div className="adm-muted">{member.position}</div>
                      </td>
                      <td>
                        <span
                          className={`adm-badge adm-badge--${isPlaceholder ? "closed" : member.publicationApproved ? "won" : "reviewing"}`}
                        >
                          {isPlaceholder
                            ? "N/A — placeholder"
                            : member.publicationApproved
                              ? "Recorded"
                              : "Missing"}
                        </span>
                      </td>
                      <td>
                        <span className={`adm-badge adm-badge--${isPublic ? "won" : "closed"}`}>
                          {isPlaceholder
                            ? "Placeholder — complete details"
                            : isPublic
                              ? "Published"
                              : "Draft — hidden"}
                        </span>
                      </td>
                      <td>
                        <div className="adm__actions">
                          <AdminModal
                            triggerLabel="Edit"
                            title={`Edit ${member.fullName}`}
                            description="Update the profile, consent record and public status."
                            triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                            size="large"
                            defaultOpen={flags.edit === String(member.id)}
                            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}:${flags.edit ?? ""}`}
                          >
                            <EditTeamMemberForm
                              member={member}
                              error={teamError(flags, member)}
                            />
                          </AdminModal>
                          <AdminModal
                            triggerLabel="Delete"
                            title="Delete team profile?"
                            description="This permanently removes the profile from administration and the About page."
                            triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                            defaultOpen={
                              flags.error === "confirm" && flags.confirm === String(member.id)
                            }
                            stateKey={`${flags.error ?? ""}:${flags.confirm ?? ""}`}
                          >
                            <form action={deleteTeamMemberAction} className="adm-form">
                              <input type="hidden" name="id" value={member.id} />
                              <label htmlFor={`confirm-team-${member.id}`}>
                                Type {member.id} to confirm
                              </label>
                              <input
                                id={`confirm-team-${member.id}`}
                                name="confirm"
                                className="adm-input"
                                autoComplete="off"
                                required
                              />
                              <button
                                type="submit"
                                className="adm-btn adm-btn--quiet"
                                style={{ color: "#a33" }}
                              >
                                Permanently delete
                              </button>
                            </form>
                          </AdminModal>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
