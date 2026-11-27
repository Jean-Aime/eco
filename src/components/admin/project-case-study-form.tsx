import {
  createProjectCaseStudyAction,
  updateProjectCaseStudyAction,
} from "@/app/admin/project-actions";
import {
  isProjectCaseStudyStarter,
  type ProjectCaseStudy,
} from "@/lib/project-case-studies";
import { AdminImageField } from "@/components/admin/image-field";

function ProjectCaseStudyFields({ project }: { project?: ProjectCaseStudy }) {
  const prefix = project ? `edit-${project.id}` : "new-project";
  return (
    <>
      {project ? <input type="hidden" name="currentSlug" value={project.slug} /> : null}
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-title`}>Project title</label>
        <input
          id={`${prefix}-title`}
          name="title"
          className="adm-input"
          defaultValue={project?.title}
          maxLength={160}
          required
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-slug`}>URL slug</label>
        <input
          id={`${prefix}-slug`}
          name="slug"
          className="adm-input"
          defaultValue={project?.slug}
          placeholder="Leave blank to create from the title"
          maxLength={80}
        />
        {project?.slug.startsWith("starter-") ? (
          <span className="adm-muted">
            Leave this template URL unchanged to generate a clean URL from the project title.
          </span>
        ) : null}
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-sector`}>Sector</label>
        <input
          id={`${prefix}-sector`}
          name="sector"
          className="adm-input"
          defaultValue={project?.sector}
          maxLength={100}
          required
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-serviceArea`}>Service area</label>
        <input
          id={`${prefix}-serviceArea`}
          name="serviceArea"
          className="adm-input"
          defaultValue={project?.serviceArea}
          maxLength={120}
          required
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-location`}>Location</label>
        <input
          id={`${prefix}-location`}
          name="location"
          className="adm-input"
          defaultValue={project?.location}
          maxLength={160}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-completedOn`}>Completion date (optional)</label>
        <input
          id={`${prefix}-completedOn`}
          name="completedOn"
          type="date"
          className="adm-input"
          defaultValue={project?.completedOn}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-clientName`}>Client name (optional)</label>
        <input
          id={`${prefix}-clientName`}
          name="clientName"
          className="adm-input"
          defaultValue={project?.clientName}
          maxLength={160}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-sortOrder`}>Display order</label>
        <input
          id={`${prefix}-sortOrder`}
          name="sortOrder"
          type="number"
          min={0}
          max={9999}
          className="adm-input"
          defaultValue={project?.sortOrder ?? 0}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-status`}>Publication status</label>
        <select
          id={`${prefix}-status`}
          name="status"
          className="adm-select"
          defaultValue={project?.draft === false ? "published" : "draft"}
        >
          <option value="draft">Draft — hidden from the public site</option>
          <option value="published">Published</option>
        </select>
      </div>
      {project?.isDemo ? (
        <p className="adm-muted adm-form__field--wide">
          This illustrative demo is public without client approval and must remain clearly
          labeled as an example, not completed EcoHealth work.
        </p>
      ) : (
        <div className="adm-form__field adm-form__field--wide">
          <label className="adm-check">
            <input
              type="checkbox"
              name="clientApproved"
              value="1"
              defaultChecked={project?.clientApproved ?? false}
            />
            Written client approval for public use is on file
          </label>
          <span className="adm-muted">
            Approval is required for every published case study, including anonymised records.
          </span>
        </div>
      )}
      <div className="adm-form__field adm-form__field--wide">
        <label className="adm-check">
          <input
            type="checkbox"
            name="showClientName"
            value="1"
            defaultChecked={project?.showClientName ?? false}
          />
          Show the client name publicly
        </label>
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-summary`}>Short overview</label>
        <textarea
          id={`${prefix}-summary`}
          name="summary"
          className="adm-textarea"
          defaultValue={project?.summary}
          rows={3}
          maxLength={500}
          required
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-challenge`}>Client requirement or challenge</label>
        <textarea
          id={`${prefix}-challenge`}
          name="challenge"
          className="adm-textarea"
          defaultValue={project?.challenge}
          rows={4}
          maxLength={4000}
          required
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-workDelivered`}>Work delivered</label>
        <textarea
          id={`${prefix}-workDelivered`}
          name="workDelivered"
          className="adm-textarea"
          defaultValue={project?.workDelivered}
          rows={5}
          maxLength={8000}
          required
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-verifiedOutcome`}>Verifiable outcome</label>
        <textarea
          id={`${prefix}-verifiedOutcome`}
          name="verifiedOutcome"
          className="adm-textarea"
          defaultValue={project?.verifiedOutcome}
          rows={4}
          maxLength={4000}
          required
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <AdminImageField initialValue={project?.imageUrl} label="Project image (optional)" />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-imageAlt`}>Image description</label>
        <input
          id={`${prefix}-imageAlt`}
          name="imageAlt"
          className="adm-input"
          defaultValue={project?.imageAlt}
          maxLength={500}
          placeholder="Required when an image is provided"
        />
      </div>
    </>
  );
}

export function CreateProjectCaseStudyForm() {
  return (
    <form action={createProjectCaseStudyAction} className="adm-form adm-form--modal-grid">
      <ProjectCaseStudyFields />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">
          Save case study
        </button>
      </div>
    </form>
  );
}

export function EditProjectCaseStudyForm({
  project,
  error,
}: {
  project: ProjectCaseStudy;
  error?: string;
}) {
  return (
    <form action={updateProjectCaseStudyAction} className="adm-form adm-form--modal-grid">
      {isProjectCaseStudyStarter(project) ? (
        <p className="adm-muted adm-form__field--wide">
          This is a starter template, not a published project. Replace the starter title and all
          placeholder text, then set it to Published and record written client approval.
        </p>
      ) : null}
      <ProjectCaseStudyFields project={project} />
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
