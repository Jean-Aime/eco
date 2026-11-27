import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import type { ProjectCaseStudy } from "@/lib/project-case-studies";

function projectYear(value: string): string {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).getFullYear().toString();
}

export function ProjectCaseStudyVisual({
  project,
  variant = "card",
}: {
  project: ProjectCaseStudy;
  variant?: "card" | "featured" | "hero";
}) {
  if (project.imageUrl) {
    return (
      <img
        className={`project-visual__image project-visual__image--${variant}`}
        src={project.imageUrl}
        alt={project.imageAlt}
        loading={variant === "hero" ? "eager" : "lazy"}
      />
    );
  }

  return (
    <div
      className={`project-visual__placeholder project-visual__placeholder--${variant}`}
      role="img"
      aria-label={
        project.isDemo
          ? `${project.title}; fictional illustrative example`
          : `${project.title}; project image not supplied`
      }
    >
      <span className="project-visual__brand">EcoHealth · Project record</span>
      <strong>{project.serviceArea}</strong>
      <span className="project-visual__caption">
        {project.isDemo ? "Illustrative example · not completed work" : "Project image not supplied"}
      </span>
    </div>
  );
}

function ProjectCaseStudyCard({
  project,
  index,
}: {
  project: ProjectCaseStudy;
  index: number;
}) {
  return (
    <article className="project-case-card">
      <Link href={`/projects/${project.slug}`} className="project-case-card__link">
        <div className="project-case-card__image">
          <ProjectCaseStudyVisual project={project} />
        </div>
        <div className="project-case-card__content">
          <div className="project-case-card__topline">
            <span className={project.isDemo ? "project-case-card__demo" : "project-case-card__type"}>
              {project.isDemo ? "Illustrative example" : "Project record"}
            </span>
            <span className="project-case-card__index">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <p className="mono mono--sm">{project.serviceArea}</p>
          <h3>{project.title}</h3>
          <p className="project-case-card__summary">{project.summary}</p>
          <span className="link-arrow">
            Read more <ArrowRight />
          </span>
        </div>
      </Link>
    </article>
  );
}

export function ProjectCaseStudyCards({
  projects,
}: {
  projects: ProjectCaseStudy[];
}) {
  const [featured, ...remaining] = projects;

  if (!featured) return null;

  return (
    <>
      <article className="project-case-featured">
        <Link href={`/projects/${featured.slug}`} className="project-case-featured__link">
          <div className="project-case-featured__image">
            <ProjectCaseStudyVisual project={featured} variant="featured" />
          </div>
          <div className="project-case-featured__content">
            <div className="project-case-featured__topline">
              <span className={featured.isDemo ? "project-case-card__demo" : "project-case-featured__badge"}>
                {featured.isDemo ? "Illustrative example" : "Featured project"}
              </span>
              <span className="project-case-card__index">
                01 / {String(projects.length).padStart(2, "0")}
              </span>
            </div>
            <p className="project-case-featured__category">
              {projectYear(featured.completedOn) || (featured.isDemo ? "Example" : "Project record")}
              <span aria-hidden="true">|</span>
              {featured.serviceArea}
              {featured.sector && !featured.isDemo ? (
                <>
                  <span aria-hidden="true">|</span>
                  {featured.sector}
                </>
              ) : null}
            </p>
            <h2>{featured.title}</h2>
            <p className="project-case-featured__summary">{featured.summary}</p>
            <dl className="project-case-featured__facts">
              <div>
                <dt>{featured.isDemo ? "Record type" : "Client"}</dt>
                <dd>
                  {featured.isDemo
                    ? "Fictional example"
                    : featured.showClientName && featured.clientName
                      ? featured.clientName
                      : "Anonymised"}
                </dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{projectYear(featured.completedOn) || (featured.isDemo ? "Example" : "Not stated")}</dd>
              </div>
            </dl>
            <span className="project-case-featured__read">
              Read more <ArrowRight />
            </span>
          </div>
        </Link>
      </article>

      {remaining.length ? (
        <section className="project-library" aria-labelledby="project-library-title">
          <div className="project-library__heading">
            <h2 id="project-library-title">All projects</h2>
            <p>{remaining.length} more {remaining.length === 1 ? "record" : "records"}</p>
          </div>
          <div className="project-case-grid">
            {remaining.map((project, index) => (
              <ProjectCaseStudyCard
                key={project.slug}
                project={project}
                index={index + 1}
              />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
