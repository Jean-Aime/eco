import {
  createTeamMemberAction,
  updateTeamMemberAction,
} from "@/app/admin/team-actions";
import { isTeamMemberPlaceholder, type TeamMember } from "@/lib/team";
import { AdminImageField } from "@/components/admin/image-field";

function TeamMemberFields({ member }: { member?: TeamMember }) {
  const prefix = member ? `edit-team-${member.id}` : "new-team-member";
  return (
    <>
      {member ? <input type="hidden" name="id" value={member.id} /> : null}
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-name`}>Full name</label>
        <input
          id={`${prefix}-name`}
          name="fullName"
          className="adm-input"
          defaultValue={member?.fullName}
          placeholder="e.g. Alex Morgan"
          maxLength={120}
          required
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-position`}>Job title or role</label>
        <input
          id={`${prefix}-position`}
          name="position"
          className="adm-input"
          defaultValue={member?.position}
          placeholder="e.g. Operations Manager"
          maxLength={120}
          required
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-sort-order`}>Display order</label>
        <input
          id={`${prefix}-sort-order`}
          name="sortOrder"
          type="number"
          min={0}
          max={9999}
          className="adm-input"
          defaultValue={member?.sortOrder ?? 0}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-status`}>Publication status</label>
        <select
          id={`${prefix}-status`}
          name="status"
          className="adm-select"
          defaultValue={member?.published ? "published" : "draft"}
        >
          <option value="draft">Draft — hidden from the public site</option>
          <option value="published">Published</option>
        </select>
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label className="adm-check">
          <input
            type="checkbox"
            name="publicationApproved"
            value="1"
            defaultChecked={member?.publicationApproved ?? false}
          />
          The person has approved publication of this profile and photo, if provided
        </label>
        <span className="adm-muted">
          Written consent must be on file before this profile can be published.
        </span>
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-biography`}>Short biography (optional)</label>
        <textarea
          id={`${prefix}-biography`}
          name="biography"
          className="adm-textarea"
          defaultValue={member?.biography}
          rows={4}
          maxLength={2000}
          placeholder="Add a short, approved biography (optional)"
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <AdminImageField
          name="photoUrl"
          initialValue={member?.photoUrl}
          label="Profile photo (optional)"
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-photo-alt`}>Photo description (optional)</label>
        <input
          id={`${prefix}-photo-alt`}
          name="photoAlt"
          className="adm-input"
          defaultValue={member?.photoAlt}
          maxLength={500}
          placeholder="e.g. Profile photo of Alex Morgan"
        />
        <span className="adm-muted">
          If you add a photo and leave this blank, a default description using the member&apos;s
          name will be saved. You can edit it for more detail.
        </span>
      </div>
    </>
  );
}

export function CreateTeamMemberForm() {
  return (
    <form action={createTeamMemberAction} className="adm-form adm-form--modal-grid">
      <TeamMemberFields />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">
          Save team profile
        </button>
      </div>
    </form>
  );
}

export function EditTeamMemberForm({
  member,
  error,
}: {
  member: TeamMember;
  error?: string;
}) {
  return (
    <form action={updateTeamMemberAction} className="adm-form adm-form--modal-grid">
      <TeamMemberFields member={member} />
      {isTeamMemberPlaceholder(member) ? (
        <p className="adm-muted adm-form__field--wide">
          This placeholder stays hidden on About. Replace its name and role with confirmed
          details; publication also requires the person&apos;s written consent.
        </p>
      ) : null}
      {error ? (
        <p className="adm-form__alert adm-form__field--wide" role="alert">
          {error}
        </p>
      ) : null}
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">
          Save changes
        </button>
      </div>
    </form>
  );
}
