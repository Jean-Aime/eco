import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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

function formatDate(value: string) {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectCaseStudy(slug);
  if (!project) notFound();

  const completedLabel = formatDate(project.completedOn);

  return (
    <>
      <section className="page-head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/projects">Projects &amp; experience</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>{project.title}</span>
          </nav>
          <p className="mono mono--sm project-case-detail__eyebrow">Approved project record</p>
          <h1 className="display page-head__title">{project.title}</h1>
          <p className="lede project-case-detail__summary">{project.summary}</p>
          <dl className="project-case-detail__facts">
            <div>
              <dt>Sector</dt>
              <dd>{project.sector}</dd>
            </div>
            <div>
              <dt>Service area</dt>
              <dd>{project.serviceArea}</dd>
            </div>
            {project.location ? (
              <div>
                <dt>Location</dt>
                <dd>{project.location}</dd>
              </div>
            ) : null}
            {completedLabel ? (
              <div>
                <dt>Completed</dt>
                <dd>{completedLabel}</dd>
              </div>
            ) : null}
            {project.showClientName && project.clientName ? (
              <div>
                <dt>Client</dt>
                <dd>{project.clientName}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      {project.imageUrl ? (
        <section className="project-case-detail__hero">
          <div className="shell">
            <figure className="figure">
              <img src={project.imageUrl} alt={project.imageAlt} width={1248} height={832} />
            </figure>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="shell project-case-detail__body">
          <article>
            <section aria-labelledby="project-challenge-title">
              <p className="mono mono--sm">01 — The requirement</p>
              <h2 className="h2" id="project-challenge-title">What the client needed</h2>
              <p>{project.challenge}</p>
            </section>
            <section aria-labelledby="project-delivery-title">
              <p className="mono mono--sm">02 — Delivery</p>
              <h2 className="h2" id="project-delivery-title">Work delivered</h2>
              <p>{project.workDelivered}</p>
            </section>
            <section aria-labelledby="project-outcome-title">
              <p className="mono mono--sm">03 — Outcome</p>
              <h2 className="h2" id="project-outcome-title">Verified outcome</h2>
              <p>{project.verifiedOutcome}</p>
            </section>
            <p className="project-case-detail__disclaimer">
              This case study is published with client approval. Outcomes are specific to this
              engagement and should not be read as a guarantee of results on other projects.
            </p>
          </article>
          <aside>
            <p className="mono mono--sm">Experience</p>
            <h2 className="h3">A comparable requirement?</h2>
            <p className="small dim">
              Share your site, timing and outcome requirements. The team will confirm whether the
              work is within its current capability before proposing a scope.
            </p>
            <Link href="/contact" className="link-arrow">Contact the team</Link>
            <Link href="/projects" className="link-arrow">All project experience</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
