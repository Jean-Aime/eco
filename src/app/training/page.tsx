import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { TrainingCorporateCta } from "@/components/training-corporate-cta";
import { enquiryPromise } from "@/content/site";
import { courseRouteSlug, listPublishedCourses, type CourseRecord } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Professional training",
  description:
    "Professional safety training in Rwanda: scheduled classroom courses, onsite corporate delivery, online and blended learning. Registration is reviewed before a place is confirmed.",
  alternates: { canonical: "/training" },
};

/* The programme is managed in administration, so the page reads it per request. */
export const dynamic = "force-dynamic";

const formats = [
  {
    title: "Classroom",
    body: "Scheduled sessions at a training room, with an instructor, printed materials and a written assessment at the end.",
    note: "Available for most courses",
  },
  {
    title: "Onsite corporate",
    body: "Delivered at your premises for a defined group, using your equipment and your site conditions where that improves the training.",
    note: "Subject to site suitability",
  },
  {
    title: "Online",
    body: "Self-paced theory with remote assessment, suited to refresher and awareness content.",
    note: "Only where the course design supports it",
  },
  {
    title: "Blended",
    body: "Theory online, practical assessment in person — often the most practical option for teams working shifts.",
    note: "Practical component required",
  },
];

const registrationSteps = [
  { label: "Find the course", body: "Review objectives, target audience, prerequisites, duration and available sessions." },
  { label: "Choose a session", body: "Select a scheduled date and location from those published for that course." },
  { label: "Create an account", body: "A learner account holds your registrations, materials, results and certificates." },
  { label: "Submit your registration", body: "A request for a place — not an automatic confirmation." },
  { label: "Staff review", body: "Your registration is confirmed, waitlisted or declined, and you are notified." },
  { label: "Attend and complete", body: "Attendance and the required assessment determine whether a certificate is issued." },
];

function formatDay(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function sessionDates(startsOn: string, endsOn: string | null) {
  return endsOn ? `${formatDay(startsOn)} – ${formatDay(endsOn)}` : formatDay(startsOn);
}

function feeLabel(course: CourseRecord) {
  return course.feeRwf === null
    ? "Fee on request"
    : `RWF ${course.feeRwf.toLocaleString("en-GB")} per participant`;
}

export default async function TrainingPage() {
  const courses = await listPublishedCourses();
  const sessions = courses.reduce(
    (sum, course) => sum + course.sessions.filter((session) => session.status === "scheduled").length,
    0,
  );

  return (
    <>
      <section className="training-hero training-hero--showcase">
        <div className="shell training-hero__shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="training-hero__crumb-current">Training</span>
          </nav>
          <div className="training-hero__grid">
            <div className="training-hero__copy">
              <p className="eyebrow">Professional development · Rwanda</p>
              <h1 className="display">
                Training that changes what people do on site.
              </h1>
              <p className="lede">
                A professional training programme for individuals and organisations, delivered in
                the format that suits the course and the team — with assessment, and certificates
                that can be verified.
              </p>
              <div className="training-hero__actions">
                <a href="#training-catalogue" className="btn btn--lime btn--lg">
                  Browse courses <ArrowRight />
                </a>
                <a href="#corporate" className="btn btn--ghost btn--lg">
                  Train your team
                </a>
              </div>
            </div>
            <div className="training-hero__programme">
              <div className="training-hero__programme-head">
                <div>
                  <p className="mono mono--sm">Course selection</p>
                  <h2 className="h3">Find the right training.</h2>
                </div>
                <span>{courses.length.toString().padStart(2, "0")}</span>
              </div>
              {courses.length > 0 ? (
                <div className="training-hero__course-list">
                  {courses.slice(0, 3).map((course) => (
                    <article className="training-hero__course" key={course.id}>
                      <img
                        src={course.imageUrl || "/media/training-room.jpg"}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <div>
                        <p className="mono mono--sm">{course.code} · {course.level}</p>
                        <h3>{course.title}</h3>
                        <span>
                          {course.durationHours} hour{course.durationHours === 1 ? "" : "s"}
                          {course.formats.length > 0 ? ` · ${course.formats.slice(0, 2).join(" / ")}` : ""}
                        </span>
                      </div>
                      <ArrowRight aria-hidden="true" />
                    </article>
                  ))}
                </div>
              ) : (
                <p className="training-hero__empty">
                  The course catalogue is being prepared. Check back soon or request training for
                  your team.
                </p>
              )}
              <a className="training-hero__all" href="#training-catalogue">
                View course catalogue <ArrowRight />
              </a>
            </div>
          </div>
          <div className="training-hero__stats" aria-label="Training programme at a glance">
            <div>
              <strong>{courses.length.toString().padStart(2, "0")}</strong>
              <span>Published courses</span>
            </div>
            <div>
              <strong>{sessions.toString().padStart(2, "0")}</strong>
              <span>Scheduled sessions</span>
            </div>
            <div>
              <strong>{formats.length.toString().padStart(2, "0")}</strong>
              <span>Ways to learn</span>
            </div>
          </div>
        </div>
      </section>

      {/* CATALOGUE */}
      <section className="section training-catalogue" id="training-catalogue">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">01</span>
              <span className="eyebrow">Course catalogue</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              {courses.length > 0
                ? `${courses.length} courses published · ${sessions} scheduled sessions`
                : "Courses are published only after EcoHealth approves the content and pricing."}
            </p>
          </div>

          {courses.length === 0 ? (
            <div className="cols">
              <div className="g-c">
                <div className="note">
                  <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                    In preparation
                  </p>
                  <h2 className="h3" style={{ marginTop: 8 }}>
                    The catalogue is being prepared for publication.
                  </h2>
                  <p className="small dim" style={{ marginTop: 12 }}>
                    We have deliberately not listed courses, durations or prices ahead of approval.
                    A published course sets an expectation that a learner will be able to register
                    for it on a stated date — and that has to be true.
                  </p>
                  <p className="small dim">
                    If you need training now, submit a corporate request below or make a general
                    enquiry. We will tell you what is currently running and what can be arranged.
                  </p>
                </div>
              </div>
              <div className="g-d">
                <p className="mono mono--sm" style={{ color: "var(--green)", marginBottom: 12 }}>
                  What each course page will state
                </p>
                <ul className="rows">
                  {[
                    "Learning objectives and what a participant will be able to do",
                    "Target audience and any prerequisites",
                    "Duration and delivery format actually available",
                    "Scheduled dates, location and remaining capacity",
                    "Price, or request-a-quotation where price depends on group size",
                    "Assessment method and certificate issued on completion",
                  ].map((item, i) => (
                    <li key={item}>
                      <span className="rows__num">{String(i + 1).padStart(2, "0")}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="training-course-grid">
              {courses.map((course, i) => (
                <Reveal
                  key={course.id}
                  index={i}
                  as="article"
                  className="training-course"
                >
                  <Link
                    className="training-course__link"
                    href={`/training/${courseRouteSlug(course, courses)}`}
                    aria-label={`View details for ${course.title}`}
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
                      {course.category ? (
                        <p className="training-course__category">{course.category}</p>
                      ) : null}
                      <h3 className="h4">{course.title}</h3>
                      <p className="training-course__summary">{course.summary}</p>
                      <div className="training-course__quick">
                        <span>{feeLabel(course)}</span>
                        <span>
                          {course.sessions.length} scheduled session
                          {course.sessions.length === 1 ? "" : "s"}
                        </span>
                      </div>
                      <span className="training-course__more">
                        View course details <ArrowRight />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}

          <p className="small dim" style={{ marginTop: 24, fontSize: "0.85rem" }}>
            Fees shown are per participant for the scheduled format. Onsite and corporate groups
            are quoted against the number of learners, location and equipment. No external
            accreditation is claimed; where a course is recognised by a body, it is named on the
            course entry.
          </p>
        </div>
      </section>

      {/* FORMATS */}
      <section className="section paper-2">
        <div className="shell">
          <div className="sect-head">
            <div className="sect-head__index">
              <span className="sect-head__num">02</span>
              <span className="eyebrow">Delivery formats</span>
            </div>
            <p className="small dim sect-head__aside" style={{ margin: 0 }}>
              Not every course is available in every format. The course entry states which apply.
            </p>
          </div>

          <div className="training-format-grid">
            {formats.map((format, i) => (
              <Reveal
                key={format.title}
                index={i}
                as="article"
                className="training-format"
              >
                <span className="training-format__number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="training-format__note">{format.note}</span>
                <h3 className="h4">{format.title}</h3>
                <p>{format.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* REGISTRATION JOURNEY */}
      <section className="section commitments training-registration">
        <div className="shell">
          <div className="commitments__intro">
            <div className="sect-head__index commitments__index">
              <span className="sect-head__num">03</span>
              <span className="eyebrow">Individual registration</span>
            </div>
            <h2 className="h2">A registration is a request for a place.</h2>
            <p className="small dim">
              Places are confirmed by staff after review, because capacity, prerequisites and
              session viability all have to be checked. You will always be told the outcome and
              the reason.
            </p>
          </div>
          <div className="commitments__grid">
            {registrationSteps.map((step, i) => (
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
                {i === 0 ? (
                  <div className="training-registration__certificate">
                    <span className="mono mono--sm">Certificates</span>
                    <p>
                      Each certificate carries a unique reference and a verification entry point,
                      so an employer can confirm it was issued by EcoHealth and has not been
                      revoked. Certificates are issued only when the configured attendance and
                      assessment requirements are met.
                    </p>
                  </div>
                ) : null}
              </Reveal>
            ))}
          </div>
          <p className="training-registration__disclaimer small dim">
            No external accreditation is claimed on this site. Where a course is accredited or
            recognised by a body, that will be stated explicitly on the course page with the body
            named.
          </p>
        </div>
      </section>

      {/* CORPORATE */}
      <section className="section training-corporate" id="corporate">
        <div className="shell">
          <header className="training-corporate__intro">
            <div>
              <p className="mono mono--sm">04 — Corporate training</p>
              <h2 className="h2">Train a team, on your site or ours.</h2>
            </div>
            <p className="small dim">
              Corporate requests are handled as a proposal, not a booking. Tell us the roles
              involved, what they need to be able to do afterwards, and any certificate the
              organisation has to hold. We will come back with a proposed programme, dates and
              a quotation.
            </p>
          </header>

          <div className="training-corporate__body">
            <figure className="figure training-corporate__figure">
              <img
                src="/media/training-room.jpg"
                alt="A training room arranged with tables, chairs and course materials."
                width={1248}
                height={832}
              />
              <figcaption>
                Placeholder photography — to be replaced with EcoHealth training imagery.
              </figcaption>
            </figure>

            <div className="training-corporate__process">
              <p className="mono mono--sm">From enquiry to delivery</p>
              <div className="training-corporate__steps">
                {enquiryPromise.slice(1, 4).map((step, i) => (
                  <article className="training-corporate__step" key={step.label}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{step.label}</h3>
                      <p>{step.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <TrainingCorporateCta />
        </div>
      </section>
    </>
  );
}
