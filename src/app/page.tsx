import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { ServiceRail } from "@/components/service-rail";
import { services as sourceServices } from "@/content/services";
import {
  courseRouteSlug,
  listPublishedCourses,
  listPublishedServices,
  listPublishedVehicles,
} from "@/lib/catalogue";
import { vehicleRouteSlug } from "@/lib/vehicle-routes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Environmental, health, safety and transport — Rwanda",
  description:
    "EcoHealth & Transport Solutions Ltd is a Rwandan practice working across environmental health and safety, transport and logistics, PPE supply, rigging and lifting, training, environmental management, telecommunications field support and waste management.",
  alternates: { canonical: "/" },
};

const reasons = [
  {
    label: "One accountable partner across related disciplines",
    body: "A transport movement, a lifting operation and the safety documentation around them are usually bought separately, then reconciled on site. Here they are scoped together, by people who understand how each affects the other.",
  },
  {
    label: "Written scope before work begins",
    body: "Every engagement is confirmed in writing — what will be done, by when, on what basis, and what it depends on. You should never have to guess what you have agreed to.",
  },
  {
    label: "We say what we cannot do",
    body: "If a task needs a competence, authorisation or piece of equipment we do not hold, you will hear it at enquiry stage. That is faster and cheaper than discovering it on site.",
  },
  {
    label: "Built for organisations that are inspected",
    body: "Our work is designed to be evidenced: records, sign-offs and documentation that hold up when a client, lender or authority asks for them.",
  },
];

const capabilities = [
  {
    title: "Industrial & construction sites",
    body: "Safety arrangements, lifting operations, equipment and waste handling coordinated around active construction and installation work.",
  },
  {
    title: "Institutions & development projects",
    body: "Transport, training and environmental support for programmes that need documented delivery against a contract or funding condition.",
  },
  {
    title: "Commercial & logistics operations",
    body: "Workplace safety systems, protective equipment and waste arrangements for premises that must keep operating while they improve.",
  },
];

function heroPoints(serviceCount: number) {
  return [
  `${serviceCount} service areas under one accountable partner`,
  "Written scope and pricing before any work begins",
  "Every enquiry reviewed by the responsible service lead",
  "Records and documentation that hold up under inspection",
  ];
}

export default async function HomePage() {
  const [services, courses, vehicles] = await Promise.all([
    listPublishedServices(),
    listPublishedCourses(),
    listPublishedVehicles(),
  ]);
  const featuredServices = services.slice(0, 4).map((service) => {
    const source = sourceServices.find((item) => item.slug === service.slug);
    return {
      code: service.code,
      slug: service.slug,
      name: service.name,
      short: service.short || service.summary,
      imageUrl: service.imageUrl || source?.image.src || "/media/warehouse.jpg",
      imageAlt: source?.image.alt || `${service.name} service`,
    };
  });

  return (
    <>
      {/* ---------------------------------------------------------------- HERO */}
      <section className="hero">
        <div className="shell hero__grid">
          <div className="hero__copy">
            <Link href="/training" className="hero__pill">
              <b>New</b>
              Corporate training requests are open
              <ArrowRight />
            </Link>
            <h1 className="hero__h1">
              <span className="hero__h1-a">Environmental health, safety</span>
              <span className="hero__h1-b">and transport — one discipline.</span>
            </h1>
            <p className="hero__lede">
              EcoHealth &amp; Transport Solutions Ltd supports organisations that need their
              operations to be safe, their environmental obligations handled, and their people
              and equipment moved without incident.
            </p>
            <ul className="hero__checklist">
              {heroPoints(services.length).map((point) => (
                <li key={point}>
                  <span className="hero__tick" aria-hidden="true">
                    ✓
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="hero__actions">
              <Link href="/#service-areas" className="btn btn--lime btn--lg">
                Explore services <ArrowRight />
              </Link>
              <Link href="#service-areas" className="btn btn--ghost btn--lg">
                Explore the service areas
              </Link>
            </div>
          </div>

          <figure className="hero__visual">
            <img
              src="/media/hero-yard.jpg"
              alt="A paved logistics yard at first light with a loaded truck and safety cones in place."
              width={1568}
              height={672}
            />
            <figcaption className="hero__caption mono mono--sm">Placeholder image</figcaption>
          </figure>
        </div>

      </section>

      {/* --------------------------------------------------------- POSITIONING */}
      <section className="section">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">01</span>
              <span className="eyebrow">The practice</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              An integrated provider of environmental, health, safety, transport and technical
              solutions.
            </p>
          </div>

          <div className="cols">
            <div className="g-a">
              <Reveal>
                <h2 className="h2">
                  {services.length} service areas that meet in the middle of an operation — not
                  separate businesses sharing a logo.
                </h2>
              </Reveal>
            </div>
            <div className="g-b">
              <Reveal index={1}>
                <p className="lede" style={{ maxWidth: "46ch" }}>
                  A site that needs a lift plan also needs the rigging, the protective
                  equipment, the waste route and the transport that brings it all together. We
                  work across those boundaries deliberately.
                </p>
                <p className="small dim" style={{ marginTop: 22 }}>
                  Our approach is straightforward. Understand the requirement properly, confirm
                  the scope in writing, then deliver what was agreed and document it. Where the
                  right answer is outside our capability, we say so rather than absorb it into a
                  proposal.
                </p>
                <Link href="/about" className="link-arrow" style={{ marginTop: 26 }}>
                  About EcoHealth <ArrowRight />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- SERVICE INDEX */}
      <section className="section paper-2" id="service-areas">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">02</span>
              <span className="eyebrow">What we do</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Explore each service area, then contact us to discuss your requirements.
            </p>
          </div>

          <ServiceRail services={featuredServices} />

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 24,
              justifyContent: "space-between",
              alignItems: "baseline",
              marginTop: 34,
            }}
          >
            <Link href="#service-areas" className="link-arrow">
              Browse service areas <ArrowRight />
            </Link>
            <p className="small dim" style={{ margin: 0, maxWidth: "46ch" }}>
              Not sure which service area applies? Describe the situation in the general
              enquiry form and we will route it internally.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------- INTEGRATED PRACTICE */}
      <section className="section dark on-dark">
        <div className="shell">
          <div className="split">
            <div className="split__media">
              <Reveal>
                <figure className="figure">
                  <img
                    src="/media/waste-bay.jpg"
                    alt="A waste segregation bay with separated bays, drums and baled cardboard."
                    width={1248}
                    height={832}
                  />
                  <figcaption>
                    Placeholder photography — segregation arrangements are designed per site.
                  </figcaption>
                </figure>
              </Reveal>
            </div>
            <div className="split__text">
              <Reveal index={1}>
                <p className="eyebrow">Where the work overlaps</p>
                <h2 className="h2" style={{ marginTop: 16 }}>
                  Safety, environment and movement decided in the same conversation.
                </h2>
                <p className="small" style={{ color: "#b9c7c3", marginTop: 20 }}>
                  Most operational failures are not caused by a single service failing. They
                  happen in the gap between them: a load moved without the right lifting plan, a
                  waste stream stored where it should not be, a subcontractor on site without the
                  induction the client assumed was handled.
                </p>
                <div className="defs" style={{ marginTop: 30 }}>
                  <div className="def">
                    <span className="def__num">A</span>
                    <div className="def__body">
                      <h4 className="h4">One requirement, one scope</h4>
                      <p>
                        We describe how the parts of an operation relate before quoting them
                        separately.
                      </p>
                    </div>
                  </div>
                  <div className="def">
                    <span className="def__num">B</span>
                    <div className="def__body">
                      <h4 className="h4">Documentation as standard</h4>
                      <p>
                        Method, agreement and record — so the work can be evidenced after the
                        fact.
                      </p>
                    </div>
                  </div>
                  <div className="def">
                    <span className="def__num">C</span>
                    <div className="def__body">
                      <h4 className="h4">One point of contact</h4>
                      <p>
                        You deal with a named person who can see the whole engagement, not a
                        queue.
                      </p>
                    </div>
                  </div>
                </div>
                <Link href="/services/ehs-consultancy" className="link-arrow" style={{ marginTop: 30 }}>
                  Start with EHS consultancy <ArrowRight />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- WHY ENGAGE */}
      <section className="section commitments">
        <div className="shell">
          <div className="commitments__intro">
            <div className="sect-head__index commitments__index">
              <span className="sect-head__num">03</span>
              <span className="eyebrow">Why organisations engage EcoHealth</span>
            </div>
            <h2 className="h2">Four commitments we can be held to.</h2>
            <p className="small dim">
              These are working principles, not marketing claims. They describe how an engagement
              is run.
            </p>
          </div>
          <div className="commitments__grid">
            {reasons.map((reason, i) => (
              <Reveal
                key={reason.label}
                index={i}
                as="article"
                className={
                  i === 0
                    ? "commitment-feature commitment-feature--photo"
                    : "commitment-row"
                }
              >
                <span className="commitment-card__number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="commitment-card__body">
                  <h3 className="h4">{reason.label}</h3>
                  <p>{reason.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- TRAINING */}
      <section className="section paper-2">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">04</span>
              <span className="eyebrow">Professional training</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Courses for individuals and teams, with details and sessions managed by our training
              staff.
            </p>
          </div>

          <h2 className="h2 home-courses__title">Training that changes what people do on site.</h2>

          {courses.length > 0 ? (
            <div className="training-course-grid">
              {courses.slice(0, 3).map((course, index) => (
                <Reveal
                  key={course.id}
                  index={index}
                  as="article"
                  className="training-course"
                >
                  <Link
                    className="training-course__link"
                    href={`/training/${courseRouteSlug(course, courses)}`}
                  >
                    <figure className="training-course__visual">
                      <img
                        src={course.imageUrl || "/media/training-room.jpg"}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="training-course__code">{course.code}</span>
                    </figure>
                    <div className="training-course__content">
                      <div className="training-course__meta">
                        <span className="badge">{course.level}</span>
                        <span className="training-course__duration">
                          {course.durationHours} hour{course.durationHours === 1 ? "" : "s"}
                        </span>
                      </div>
                      <h3 className="h4">{course.title}</h3>
                      <p className="training-course__summary">{course.summary}</p>
                      <span className="training-course__more">
                        View course details <ArrowRight />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="small dim">The training catalogue is being prepared for publication.</p>
          )}

          <Link href="/training" className="link-arrow home-courses__all">
            Explore all courses <ArrowRight />
          </Link>
        </div>
      </section>

      {/* ------------------------------------------- TRANSPORT & CAR RENTAL */}
      <section className="section dark on-dark">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">04</span>
              <span className="eyebrow">Movement</span>
            </div>
            <p className="small sect-head__aside" style={{ margin: 0, color: "#8b9d98" }}>
              Two distinct commercial services, with two different customer journeys.
            </p>
          </div>

          <div className="duo">
            <div className="duo__part">
              <Reveal>
                <figure className="figure" style={{ marginBottom: 26 }}>
                  <img
                    src="/media/fleet.jpg"
                    alt="White passenger vehicles parked in a diagonal row at early morning."
                    width={1248}
                    height={832}
                    style={{ aspectRatio: "16 / 9", objectFit: "cover" }}
                  />
                </figure>
                <h3 className="h2" style={{ fontSize: "clamp(1.6rem, 2.4vw, 2.2rem)" }}>
                  Transport &amp; logistics
                </h3>
                <p className="small" style={{ color: "#b9c7c3", marginTop: 14 }}>
                  Cargo and personnel movements planned around load dimensions, access and
                  delivery windows. Feasibility, configuration and price are confirmed in writing
                  before anything moves.
                </p>
                <Link href="/services/transport-logistics" className="link-arrow" style={{ marginTop: 22 }}>
                  Request transport <ArrowRight />
                </Link>
              </Reveal>
            </div>
            <div className="duo__part">
              <Reveal index={1}>
                <div className="home-rental__intro">
                  <p className="eyebrow">Car rental</p>
                  <h3 className="h2">Vehicles for project teams, visitors and field work.</h3>
                  <p className="small">
                    Choose hire with or without a driver. Availability and terms are confirmed by
                    staff before a reservation exists.
                  </p>
                </div>

                {vehicles.length > 0 ? (
                  <div className="home-rental__vehicles">
                    {vehicles.slice(0, 2).map((vehicle) => (
                      <Link
                        href={`/car-rental/${vehicleRouteSlug(vehicle)}`}
                        className="home-rental__vehicle"
                        key={vehicle.id}
                      >
                        <img
                          src={vehicle.imageUrl || "/media/fleet.jpg"}
                          alt={`${vehicle.name} vehicle`}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="home-rental__vehicle-details">
                          <strong>{vehicle.name}</strong>
                          <span>
                            {[vehicle.category, vehicle.seats > 0 ? `${vehicle.seats} seats` : ""]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                          <span className="home-rental__rate">
                            {vehicle.rateRwf === null
                              ? "Rate on request"
                              : `RWF ${vehicle.rateRwf.toLocaleString("en-GB")} / day`}
                          </span>
                        </span>
                        <ArrowRight />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="small">Our rental fleet is being updated. Contact us to enquire.</p>
                )}

                <Link href="/car-rental" className="link-arrow home-rental__browse">
                  Browse the rental fleet <ArrowRight />
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- CAPABILITY */}
      <section className="section">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">05</span>
              <span className="eyebrow">Capability in practice</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Project records are published only with client approval. Until then, we describe
              the environments we work in.
            </p>
          </div>

          <div className="trio">
            {capabilities.map((item, i) => (
              <Reveal key={item.title} index={i} as="div">
                <p className="mono mono--sm" style={{ color: "var(--green)", margin: "0 0 10px" }}>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="h4">{item.title}</h3>
                <p className="small dim" style={{ marginTop: 10 }}>
                  {item.body}
                </p>
              </Reveal>
            ))}
          </div>

          <div style={{ marginTop: 40 }}>
            <Link href="/projects" className="link-arrow">
              Projects &amp; experience <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

    </>
  );
}
