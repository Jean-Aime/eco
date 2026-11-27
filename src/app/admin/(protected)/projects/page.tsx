import Link from "next/link";
import { AdminModal } from "@/components/admin/modal";
import { Empty, Panel, StatCard } from "@/components/admin/ui";
import {
  CreateProjectCaseStudyForm,
  EditProjectCaseStudyForm,
} from "@/components/admin/project-case-study-form";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import {
  listProjectCaseStudies,
  type ProjectCaseStudy,
} from "@/lib/project-case-studies";
import { deleteProjectCaseStudyAction } from "../../project-actions";

export const metadata = { title: "Projects — Administration" };

function projectError(
  flags: { error?: string; edit?: string },
  project: ProjectCaseStudy,
): string | undefined {
  if (flags.edit !== project.slug) return undefined;
  if (flags.error === "slug") return "Another case study already uses that URL slug.";
  if (flags.error === "approval") {
    return "Record written client approval before publishing this case study.";
  }
  if (flags.error === "missing") return "That case study no longer exists. Refresh the list.";
  if (flags.error === "details") return "Check all required fields and image details, then try again.";
  return undefined;
}

export default async function AdminProjectsPage({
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
  const projects = await listProjectCaseStudies();
  const published = projects.filter((project) => !project.draft && project.clientApproved).length;
  const awaitingApproval = projects.filter((project) => !project.clientApproved).length;

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Projects &amp; experience</h1>
          <p className="adm__sub">
            Manage case studies. Public pages show only published records with written client
            approval; keep unapproved work as a draft.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add case study"
            title="Create project case study"
            description="Record completed work, evidence and publication approval before it is shared publicly."
            size="large"
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <CreateProjectCaseStudyForm />
          </AdminModal>
          <Link href="/admin/content" className="adm-btn adm-btn--quiet">
            Manage insights
          </Link>
        </div>
      </header>

      {flags.saved ? (
        <p className="adm-login__success" role="status">Case study saved.</p>
      ) : null}
      {flags.deleted === "1" ? (
        <p className="adm-login__success" role="status">Case study deleted.</p>
      ) : null}
      {flags.error && !flags.edit ? (
        <p className="adm-login__error" role="alert">
          {flags.error === "slug"
            ? "A case study already uses that URL slug."
            : flags.error === "approval"
              ? "Record written client approval before publishing this case study."
              : flags.error === "confirm"
                ? "The confirmation did not match. The case study was not deleted."
                : flags.error === "missing"
                  ? "That case study no longer exists. Refresh the list."
                  : "Check the required fields and image details, then try again."}
        </p>
      ) : null}

      <p className="adm-muted">
        Starter drafts are templates, not records of work performed. Replace them with verified
        engagement details or delete them; they remain hidden until approval and publication.
      </p>

      <div className="adm-stats">
        <StatCard label="Case studies" value={projects.length} note="All records" />
        <StatCard label="Published" value={published} note="Client-approved records" />
        <StatCard label="Drafts" value={projects.length - published} note="Hidden from public pages" />
        <StatCard label="Approval missing" value={awaitingApproval} note="Cannot be published yet" />
      </div>

      <Panel title="Project records" aside={`${projects.length} records`}>
        {projects.length === 0 ? (
          <Empty title="No project records yet">
            Add completed work only. Drafts remain private until the outcome is verified and the
            client has approved public use.
          </Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Sector / service</th>
                  <th>Client approval</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <strong>{project.title}</strong>
                      <div className="adm-muted">/projects/{project.slug}</div>
                    </td>
                    <td>
                      {project.sector}
                      <div className="adm-muted">{project.serviceArea}</div>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${project.clientApproved ? "won" : "reviewing"}`}>
                        {project.clientApproved ? "Recorded" : "Missing"}
                      </span>
                      {project.showClientName ? <div className="adm-muted">Name visible</div> : null}
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${project.draft ? "closed" : "won"}`}>
                        {project.draft ? "Draft" : "Published"}
                      </span>
                    </td>
                    <td>
                      <div className="adm__actions">
                        <AdminModal
                          triggerLabel="Edit"
                          title={`Edit ${project.title}`}
                          description="Update project details, evidence and publication status."
                          triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                          size="large"
                          defaultOpen={flags.edit === project.slug}
                          stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}:${flags.edit ?? ""}`}
                        >
                          <EditProjectCaseStudyForm
                            project={project}
                            error={projectError(flags, project)}
                          />
                        </AdminModal>
                        {!project.draft && project.clientApproved ? (
                          <Link
                            href={`/projects/${project.slug}`}
                            className="adm-btn adm-btn--quiet adm-table__action"
                            target="_blank"
                            rel="noreferrer"
                          >
                            View
                          </Link>
                        ) : null}
                        <AdminModal
                          triggerLabel="Delete"
                          title="Delete case study?"
                          description="This permanently removes the case study from administration and all public pages."
                          triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                          defaultOpen={flags.error === "confirm" && flags.confirm === project.slug}
                          stateKey={`${flags.error ?? ""}:${flags.confirm ?? ""}`}
                        >
                          <form action={deleteProjectCaseStudyAction} className="adm-form">
                            <input type="hidden" name="slug" value={project.slug} />
                            <label htmlFor={`confirm-project-${project.id}`}>
                              Type {project.slug} to confirm
                            </label>
                            <input
                              id={`confirm-project-${project.id}`}
                              name="confirm"
                              className="adm-input"
                              autoComplete="off"
                              required
                            />
                            <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                              Permanently delete
                            </button>
                          </form>
                        </AdminModal>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
