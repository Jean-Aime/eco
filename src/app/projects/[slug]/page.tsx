import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectCaseStudyVisual } from "@/components/project-case-study-cards";
import { getPublishedProjectCaseStudy } from "@/lib/project-case-studies";

type Params = { slug: string };

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectCaseStudy(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: `${project.title} — Project experience`,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
      ...(project.imageUrl ? { images: [project.imageUrl] } : {}),
    },
  };
}

function projectYear(value: string): string {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).getFullYear().toString();
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectCaseStudy(slug);
  if (!project) notFound();

  return (
    <>
      <section className="page-head project-case-detail__head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>{project.title}</span>
          </nav>
          <p className="mono mono--sm project-case-detail__eyebrow">
            {project.isDemo
              ? "Illustrative example — not completed client work"
              : "Approved project record"}
          </p>
          <h1 className="display page-head__title">{project.title}</h1>
          <p className="lede project-case-detail__summary">{project.serviceArea}</p>
        </div>
      </section>

      <section className="project-case-detail__hero">
        <div className="shell">
          <ProjectCaseStudyVisual project={project} variant="hero" />
        </div>
      </section>

      <section className="section project-case-detail__section">
        <div className="shell project-case-detail__body">
          <aside className="project-case-detail__glance" aria-labelledby="project-glance-title">
            <p className="mono mono--sm">Project information</p>
            <h2 className="h3" id="project-glance-title">At a glance</h2>
            <dl>
              <div>
                <dt>Client</dt>
                <dd>
                  {project.isDemo
                    ? "Fictional example"
                    : project.showClientName && project.clientName
                      ? project.clientName
                      : "Anonymised"}
                </dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{projectYear(project.completedOn) || (project.isDemo ? "Example" : "Not stated")}</dd>
              </div>
              <div>
                <dt>Primary service</dt>
                <dd>{project.serviceArea}</dd>
              </div>
              <div>
                <dt>Scope</dt>
                <dd>{project.sector}</dd>
              </div>
              {project.location ? (
                <div>
                  <dt>Location</dt>
                  <dd>{project.location}</dd>
                </div>
              ) : null}
              <div>
                <dt>Status</dt>
                <dd>{project.isDemo ? "Illustrative only" : "Client-approved"}</dd>
              </div>
            </dl>
            <Link href="/contact" className="link-arrow">
              Discuss a requirement
            </Link>
          </aside>

          <article className="project-case-detail__content">
            <section aria-labelledby="project-brief-title">
              <p className="mono mono--sm">The brief</p>
              <h2 className="h2" id="project-brief-title">The brief.</h2>
              <p>{project.summary}</p>
            </section>
            <section aria-labelledby="project-goal-title">
              <p className="mono mono--sm">
                {project.isDemo ? "Illustrative scenario" : "The goal"}
              </p>
              <h2 className="h2" id="project-goal-title">
                {project.isDemo ? "The scenario." : "The goal."}
              </h2>
              <p>{project.challenge}</p>
            </section>
            <section aria-labelledby="project-delivery-title">
              <p className="mono mono--sm">
                {project.isDemo ? "Example response" : "Delivery"}
              </p>
              <h2 className="h2" id="project-delivery-title">
                {project.isDemo ? "What a response could cover." : "What we built."}
              </h2>
              <p>{project.workDelivered}</p>
            </section>
            <section aria-labelledby="project-outcome-title">
              <p className="mono mono--sm">
                {project.isDemo ? "No result claimed" : "Outcome"}
              </p>
              <h2 className="h2" id="project-outcome-title">
                {project.isDemo ? "No real outcome claimed." : "The outcome."}
              </h2>
              <p>{project.verifiedOutcome}</p>
            </section>
            <p className="project-case-detail__disclaimer">
              {project.isDemo
                ? "This fictional example is for illustration only. It does not describe work performed by EcoHealth, a real client or a verified outcome."
                : "This case study is published with client approval. Outcomes are specific to this engagement and should not be read as a guarantee of results on other projects."}
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
