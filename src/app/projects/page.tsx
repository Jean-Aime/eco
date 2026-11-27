import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { listPublishedServices } from "@/lib/catalogue";
import { listPublishedProjectCaseStudies } from "@/lib/project-case-studies";
import { ProjectCaseStudyCards } from "@/components/project-case-study-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects & experience",
  description:
    "How EcoHealth & Transport Solutions Ltd publishes project experience: verified records, client approval, scope of work and outcomes — and a capability-led view until records are approved.",
  alternates: { canonical: "/projects" },
};

const contexts = [
  {
    title: "Industrial & construction sites",
    body: "Active construction, fit-out and installation work where safety documentation, lifting operations, protective equipment and waste handling have to be coordinated across several contractors at once.",
    image: "/media/site-crane.jpg",
    alt: "A mobile crane lifting a steel beam above an active construction site.",
  },
  {
    title: "Institutions & programmes",
    body: "Organisations delivering funded or contracted programmes that require documented delivery: transport arrangements, staff training, environmental records, and evidence that can be produced for a review.",
    image: "/media/kigali-hills.jpg",
    alt: "Green hills and low-rise buildings across Kigali at golden hour.",
  },
  {
    title: "Commercial & logistics operations",
    body: "Premises that must keep operating while arrangements improve — warehouses, depots, workshops and offices where interruptions carry a direct commercial cost.",
    image: "/media/warehouse.jpg",
    alt: "Racking, pallets and marked lanes inside an organised distribution warehouse.",
  },
];

const recordFields = [
  "Client and sector, published only with written client approval",
  "The requirement as it was described at enquiry",
  "Scope of work actually delivered",
  "Service area, location and completion date, where available",
  "The outcome the client can verify",
  "Selected photography, cleared for publication",
];

export default async function ProjectsPage() {
  const [services, projects] = await Promise.all([
    listPublishedServices(),
    listPublishedProjectCaseStudies(),
  ]);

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
                Experience described honestly, or not at all.
              </h1>
            </div>
            <div className="g-d">
              <p className="lede" style={{ marginTop: 8 }}>
                {projects.length
                  ? "These records describe completed work with outcomes that can be verified and wording approved for publication by the client."
                  : "Project records will appear here only when work is complete, outcomes are verifiable and the client has approved the wording. Until then, we describe the environments we work in and the way an engagement is run."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="cols">
            <div className="g-a">
              <div className="note note--lime">
                <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                  Publication policy
                </p>
                <h2 className="h3" style={{ marginTop: 8 }}>
                  Project records are published only with approval.
                </h2>
                <p className="small dim" style={{ marginTop: 12 }}>
                  Client names, contract values, workforce numbers and outcome claims are exactly
                  the details that clients are entitled to control. A portfolio assembled from
                  those details without permission is a commercial risk to us and to them.
                </p>
                <p className="small dim">
                  Every published record follows the same structure: what was asked for, what
                  was delivered and what changed. The team does not publish client names unless
                  the client has explicitly approved their use.
                </p>
              </div>
            </div>
            <div className="g-b">
              <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 12 }}>
                What a published record will contain
              </p>
              <ol className="rows">
                {recordFields.map((field, i) => (
                  <li key={field}>
                    <span className="rows__num">{String(i + 1).padStart(2, "0")}</span>
                    <span>{field}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {projects.length > 0 ? (
        <section className="section" id="case-studies">
          <div className="shell">
            <div className="sect-head">
              <div className="sect-head__index">
                <span className="sect-head__num">01</span>
                <span className="eyebrow">Approved project records</span>
              </div>
              <p className="small dim sect-head__aside" style={{ margin: 0 }}>
                {projects.length} {projects.length === 1 ? "case study" : "case studies"}
              </p>
            </div>
            <ProjectCaseStudyCards projects={projects} />
          </div>
        </section>
      ) : null}

      <section className="section dark on-dark">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">{projects.length ? "02" : "01"}</span>
              <span className="eyebrow">Environments we work in</span>
            </div>
          </div>
          <div className="trio">
            {contexts.map((context, i) => (
              <Reveal key={context.title} index={i} as="div">
                <figure className="figure trio__figure">
                  <img src={context.image} alt={context.alt} width={1248} height={832} />
                </figure>
                <p className="mono mono--sm" style={{ color: "var(--lime)", margin: "0 0 10px" }}>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="h4">{context.title}</h2>
                <p className="small" style={{ color: "#b9c7c3", marginTop: 10 }}>
                  {context.body}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="cols">
            <div className="g-c">
              <h2 className="h2">Capability by service area</h2>
              <p className="small dim" style={{ marginTop: 16, maxWidth: "44ch" }}>
                Each service area page describes what the work involves, what a client should
                prepare and how the enquiry is handled. That is a more useful indicator of fit
                than a photograph of a completed job.
              </p>
            </div>
            <div className="g-d">
              <div className="defs">
                {services.map((service, i) => (
                  <Link href={`/services/${service.slug}`} className="def" key={service.slug}>
                    <span className="def__num">{String(i + 1).padStart(2, "0")}</span>
                    <div className="def__body">
                      <h3 className="h4">{service.name}</h3>
                      <p>{service.short}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section forest on-dark">
        <div className="shell">
          <div className="cols" style={{ alignItems: "end" }}>
            <div className="g-c">
              <h2 className="display--sm" style={{ color: "#fbf9f4" }}>
                Ask us about a comparable requirement.
              </h2>
            </div>
            <div className="g-d">
              <p className="small" style={{ color: "#c3d4ce" }}>
                If your situation resembles something we have handled, we will describe that
                experience in a conversation — with the client&apos;s details removed where consent
                has not been given.
              </p>
              <Link href="/#service-areas" className="btn btn--lime btn--lg" style={{ marginTop: 22 }}>
                Browse services <ArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
