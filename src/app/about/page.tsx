import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { getPublicCompanySettings } from "@/lib/company-settings";
import { listPublishedServices } from "@/lib/catalogue";
import { listPublishedProjectCaseStudies } from "@/lib/project-case-studies";
import { ProjectCaseStudyCards } from "@/components/project-case-study-cards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About the practice",
  description:
    "EcoHealth & Transport Solutions Ltd is an integrated environmental, health, safety and transport practice based in Kigali, Rwanda. Our mission, approach and areas of operation.",
  alternates: { canonical: "/about" },
};

const values = [
  {
    label: "Say what is true",
    body: "Scope, capability and limitations are described plainly — in writing, before work begins. A proposal that overstates capability costs the client more later.",
  },
  {
    label: "Document the work",
    body: "Agreements, methods and records are part of the service, not an extra. If an operation cannot be evidenced afterwards, it was not properly managed.",
  },
  {
    label: "Respect the site",
    body: "The people who work in a place know it best. We plan around their operation rather than asking them to stop while we impose a system.",
  },
  {
    label: "Refuse what we cannot do",
    body: "Where a task needs a competence, authorisation or equipment we do not hold, we say so at enquiry stage and, where possible, point to the right alternative.",
  },
  {
    label: "Keep people safe first",
    body: "Commercial pressure does not move a safety decision. If a movement or a lift cannot be done safely as specified, the specification changes.",
  },
];

const approach = [
  {
    label: "Understand",
    body: "A conversation about the operation, the site and the constraint that prompted the enquiry. We ask for the documents you already hold — reviewing what exists is usually faster than starting again.",
  },
  {
    label: "Define",
    body: "A written scope: what will be delivered, on what basis of fee, what we need from you and what we are not covering. Any dependency or exclusion is stated up front.",
  },
  {
    label: "Deliver",
    body: "Work is carried out to the agreed scope, with a named contact and a schedule you can hold us to.",
  },
  {
    label: "Hand over",
    body: "Deliverables, records and a briefing for the people who will maintain the arrangement after we leave. A system nobody can run is not a system.",
  },
];

export default async function AboutPage() {
  const [company, services, projects] = await Promise.all([
    getPublicCompanySettings(),
    listPublishedServices(),
    listPublishedProjectCaseStudies(),
  ]);
  const publicOfficeLocation = company.addressVerified
    ? company.addressLine
    : `${company.city}, ${company.country} · exact office address being confirmed`;

  return (
    <>
      <section className="page-head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>About</span>
          </nav>
          <div className="cols">
            <div className="g-c">
              <h1 className="display page-head__title">An integrated practice, built around operations.</h1>
            </div>
            <div className="g-d">
              <p className="lede" style={{ marginTop: 8 }}>
                EcoHealth &amp; Transport Solutions Ltd works with organisations in Rwanda across
                environmental health and safety, transport and logistics, protective equipment,
                rigging and lifting, professional training, environmental management,
                telecommunications field support and waste management.
              </p>
            </div>
          </div>

          <div className="page-head__meta">
            <div>
              <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 6 }}>
                Based in
              </p>
              <p className="small" style={{ margin: 0 }}>
                {publicOfficeLocation}
              </p>
            </div>
            <div>
              <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 6 }}>
                Operating in
              </p>
              <p className="small" style={{ margin: 0 }}>
                {company.country}
              </p>
            </div>
            <div>
              <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 6 }}>
                Service areas
              </p>
              <p className="small" style={{ margin: 0 }}>
                {services.length}, integrated
              </p>
            </div>
            <div>
              <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 6 }}>
                Enquiries
              </p>
              <p className="small" style={{ margin: 0 }}>
                Reviewed by staff
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="section">
        <div className="shell">
          <div className="cols">
            <div className="g-a">
              <Reveal>
                <h2 className="h2">The company</h2>
                <p className="small dim" style={{ marginTop: 18 }}>
                  EcoHealth is a Rwandan company providing environmental, health, safety,
                  transport and technical services to organisations that operate physical sites:
                  construction and installation projects, industrial premises, logistics
                  operations, institutions and the teams that support them.
                </p>
                <p className="small dim">
                  The practice exists because those needs rarely arrive separately. A project
                  needs a lift planned, equipment supplied to site, waste removed and the people
                  moving between locations — and all of it has to satisfy the same safety and
                  environmental obligations. Working across those areas with one point of
                  accountability removes a layer of coordination from the client.
                </p>
                <p className="small dim">
                  We work on an enquiry basis. Every engagement begins with a described
                  requirement, is scoped in writing, and proceeds only when the client accepts
                  that scope.
                </p>
              </Reveal>
            </div>
            <div className="g-b">
              <Reveal index={1}>
                <figure className="figure">
                  <img
                    src="/media/environment.jpg"
                    alt="A terraced green hillside with young trees and a stone retaining wall at golden hour."
                    width={1248}
                    height={832}
                  />
                  <figcaption>
                    Placeholder photography — to be replaced with EcoHealth project imagery.
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* MISSION / VISION */}
      <section className="section paper-2">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">01</span>
              <span className="eyebrow">Mission &amp; vision</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Draft statements pending board confirmation.
            </p>
          </div>

          <div className="duo">
            <div className="duo__part">
              <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 12 }}>
                Mission
              </p>
              <h3 className="h2" style={{ fontSize: "clamp(1.5rem, 2.3vw, 2rem)" }}>
                To make safe, compliant and environmentally responsible operations the practical
                default — not an additional burden.
              </h3>
              <p className="small dim" style={{ marginTop: 18 }}>
                We do this by turning obligations into arrangements people can follow on a normal
                working day, and by moving goods, people and equipment in a way that can be
                documented afterwards.
              </p>
            </div>
            <div className="duo__part">
              <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 12 }}>
                Vision
              </p>
              <h3 className="h2" style={{ fontSize: "clamp(1.5rem, 2.3vw, 2rem)" }}>
                To be the practice Rwandan organisations call when safety, environment and
                movement have to be handled together.
              </h3>
              <p className="small dim" style={{ marginTop: 18 }}>
                Built on written scope, honest capability and records that stand up when someone
                asks for them.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="section">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">02</span>
              <span className="eyebrow">Core values</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Five principles that decide how an engagement is run.
            </p>
          </div>

          <div className="defs">
            {values.map((value, i) => (
              <Reveal key={value.label} index={i} as="div">
                <div className="def">
                  <span className="def__num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="def__body">
                    <h3 className="h4">{value.label}</h3>
                    <p>{value.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* APPROACH */}
      <section className="section commitments about-approach">
        <div className="shell">
          <div className="commitments__intro">
            <div className="sect-head__index commitments__index">
              <span className="sect-head__num">03</span>
              <span className="eyebrow">Business approach</span>
            </div>
            <h2 className="h2">Four stages, every engagement.</h2>
            <p className="small dim">
              The sequence is the same whether the requirement is a document, a movement or a
              multi-site programme. It is deliberately unremarkable: it exists so that nothing
              important is left to assumption.
            </p>
          </div>
          <div className="commitments__grid">
            {approach.map((step, i) => (
              <Reveal
                key={step.label}
                index={i}
                as="article"
                className={i === 0 ? "commitment-feature" : "commitment-row"}
              >
                <span className="commitment-card__number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="commitment-card__body">
                  <h3 className="h4">{step.label}</h3>
                  <p>{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* OPERATIONS */}
      <section className="section">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">04</span>
              <span className="eyebrow">Areas of operation</span>
            </div>
          </div>
          <div className="cols">
            <div className="g-a">
              <h2 className="h2" style={{ maxWidth: "26ch" }}>
                Based at {company.addressLine}, working where the requirement is.
              </h2>
            </div>
            <div className="g-b">
              <p className="small dim">
                EcoHealth is based in {company.city}, with work delivered at client sites across
                {` ${company.country}`}. Where a
                requirement falls outside the areas we can serve practically, we will say so
                rather than accept a job we cannot support.
              </p>
              <div className="trio" style={{ marginTop: 26 }}>
                <div>
                  <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 8 }}>
                    Office
                  </p>
                  <p className="small" style={{ margin: 0 }}>
                    {publicOfficeLocation}
                  </p>
                </div>
                <div>
                  <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 8 }}>
                    Service coverage
                  </p>
                  <p className="small" style={{ margin: 0 }}>
                    {company.country}, subject to feasibility
                  </p>
                </div>
                <div>
                  <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 8 }}>
                    Working hours
                  </p>
                  <p className="small" style={{ margin: 0 }}>
                    {company.hoursVerified ? company.hours : "Office hours to be confirmed"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section paper-2">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">05</span>
              <span className="eyebrow">Selected project experience</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Client-approved records only
            </p>
          </div>
          {projects.length ? (
            <>
              <ProjectCaseStudyCards projects={projects.slice(0, 3)} />
              <Link href="/projects" className="link-arrow" style={{ marginTop: 24 }}>
                All projects &amp; experience <ArrowRight />
              </Link>
            </>
          ) : (
            <div className="note">
              <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                No public case studies yet
              </p>
              <p className="small dim" style={{ marginTop: 8, marginBottom: 0 }}>
                Completed work appears here only after its details and outcomes are verified and
                approved for publication by the client.
              </p>
              <Link href="/projects" className="link-arrow" style={{ marginTop: 18 }}>
                How project experience is published <ArrowRight />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* COMPANY INFORMATION & SERVICE STRUCTURE */}
      <section className="section paper-2 about-records">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">06</span>
              <span className="eyebrow">Company &amp; capabilities</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Leadership, documents and the services we provide
            </p>
          </div>

          <div className="about-records__grid">
            <Reveal as="article" className="about-records__leadership">
              <span className="about-records__status">
                <span className="about-records__status-dot" aria-hidden="true" />
                Awaiting owner confirmation
              </span>
              <p className="mono mono--sm about-records__kicker">Company information</p>
              <h2 className="display--sm about-records__leadership-title">
                Leadership &amp; company documents
              </h2>
              <p className="small about-records__leadership-intro">
                Official company information belongs to the company. We publish it only after
                the details and documents have been supplied and approved.
              </p>

              <div className="about-records__items">
                <div className="about-records__item">
                  <span className="about-records__item-number">01</span>
                  <div>
                    <h3>Leadership profiles</h3>
                    <p>
                      Director names, biographies and qualifications will be added from
                      owner-approved information. We will not invent credentials.
                    </p>
                  </div>
                </div>
                <div className="about-records__item">
                  <span className="about-records__item-number">02</span>
                  <div>
                    <h3>Company profile</h3>
                    <p>
                      A profile download will be available when an approved company document
                      has been provided.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal as="article" index={1} className="about-records__services">
              <div className="about-records__services-head">
                <div>
                  <p className="mono mono--sm about-records__services-kicker">Service structure</p>
                  <h2 className="h2 about-records__services-title">
                    One practice. <span>{services.length} service areas.</span>
                  </h2>
                </div>
                <span className="about-records__count" aria-label={`${services.length} service areas`}>
                  {String(services.length).padStart(2, "0")}
                </span>
              </div>

              <ol className="about-records__service-list">
                {services.map((service, i) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="about-records__service-link"
                    >
                      <span className="about-records__service-number" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="about-records__service-name">{service.name}</span>
                      <ArrowUpRight />
                    </Link>
                  </li>
                ))}
              </ol>

              <Link href="/#service-areas" className="link-arrow about-records__all-services">
                Explore all service areas <ArrowRight />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

    </>
  );
}
