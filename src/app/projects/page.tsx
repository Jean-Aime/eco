import type { Metadata } from "next";
import Link from "next/link";
import { listPublishedProjectCaseStudies } from "@/lib/project-case-studies";
import { ProjectCaseStudyCards } from "@/components/project-case-study-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects & experience",
  description:
    "Project records and clearly labeled illustrative examples from EcoHealth & Transport Solutions Ltd.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await listPublishedProjectCaseStudies();

  return (
    <>
      <section className="page-head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>Projects &amp; experience</span>
          </nav>
          <div className="cols">
            <div className="g-c">
              <h1 className="display page-head__title">
                Projects &amp; experience
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="case-studies">
        <div className="shell">
          {projects.length > 0 ? (
            <>
              {projects.some((project) => project.isDemo) ? (
                <p className="note note--lime small" role="note">
                  Illustrative examples only. Demo entries are fictional and do not describe
                  completed EcoHealth work or imply client endorsement.
                </p>
              ) : null}
              <div className="sect-head">
                <div className="sect-head__index">
                  <span className="eyebrow">Project records and examples</span>
                </div>
                <p className="small dim sect-head__aside" style={{ margin: 0 }}>
                  {projects.length} {projects.length === 1 ? "project" : "projects"}
                </p>
              </div>
              <ProjectCaseStudyCards projects={projects} />
            </>
          ) : (
            <div className="note note--lime" role="status">
              <h2 className="h3" style={{ margin: 0 }}>
                No approved project records yet
              </h2>
              <p className="small dim" style={{ marginTop: 10 }}>
                Case studies will be added when completed work is verified and approved for
                publication by the client.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
