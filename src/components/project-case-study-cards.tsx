import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import type { ProjectCaseStudy } from "@/lib/project-case-studies";

function formatDate(value: string) {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

export function ProjectCaseStudyCards({
  projects,
}: {
  projects: ProjectCaseStudy[];
}) {
  return (
    <div className="project-case-grid">
      {projects.map((project) => (
        <article className="project-case-card" key={project.slug}>
          <Link href={`/projects/${project.slug}`} className="project-case-card__link">
            <div className="project-case-card__image">
              {project.imageUrl ? (
                <img src={project.imageUrl} alt={project.imageAlt} />
              ) : (
                <div className="project-case-card__image-empty">
                  <span>Project case study</span>
                </div>
              )}
            </div>
            <div className="project-case-card__content">
              <p className="mono mono--sm">{project.serviceArea} · {project.sector}</p>
              <h3>{project.title}</h3>
              <p className="project-case-card__summary">{project.summary}</p>
              <div className="project-case-card__meta">
                {project.completedOn ? <span>{formatDate(project.completedOn)}</span> : null}
                {project.location ? <span>{project.location}</span> : null}
                {project.showClientName && project.clientName ? (
                  <span>{project.clientName}</span>
                ) : null}
              </div>
              <span className="link-arrow">
                Read case study <ArrowRight />
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
