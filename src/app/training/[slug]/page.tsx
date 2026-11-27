import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { RequestModal } from "@/components/request-modal";
import { courseTrainingFields } from "@/content/enquiry-forms";
import { TrainingCorporateCta } from "@/components/training-corporate-cta";
import {
  courseRouteSlug,
  courseTitleSlug,
  listPublishedCourses,
  type CourseRecord,
} from "@/lib/catalogue";

type Params = { slug: string };

export const dynamic = "force-dynamic";

function feeLabel(feeRwf: number | null) {
  return feeRwf === null
    ? "Fee on request"
    : `RWF ${feeRwf.toLocaleString("en-GB")} per participant`;
}

async function courseFromParams(params: Promise<Params>) {
  const { slug: rawSlug } = await params;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch (error) {
    if (!(error instanceof URIError)) throw error;
  }

  const courses = await listPublishedCourses();
  const course =
    courses.find((candidate) => courseRouteSlug(candidate, courses) === slug) ??
    (/^\d+$/.test(slug) ? courses.find((candidate) => candidate.id === Number(slug)) : undefined) ??
    courses.find((candidate) => courseTitleSlug(candidate.title) === courseTitleSlug(slug));

  if (!course) return null;

  const canonicalSlug = courseRouteSlug(course, courses);
  if (slug !== canonicalSlug) permanentRedirect(`/training/${canonicalSlug}`);
  return course;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const course = await courseFromParams(params);
  if (!course) return { title: "Course not found" };
  const { slug } = await params;

  return {
    title: course.title,
    description: course.summary.slice(0, 158),
    alternates: { canonical: `/training/${slug}` },
    openGraph: {
      title: `${course.title} — Professional training`,
      description: course.summary.slice(0, 158),
      images: [course.imageUrl || "/media/training-room.jpg"],
    },
  };
}

export default async function TrainingCoursePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const course = await courseFromParams(params);
  if (!course) notFound();

  return (
    <>
      <section className="training-detail-hero">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/training">Training</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{course.title}</span>
          </nav>

          <div className="training-detail-hero__grid">
            <div className="training-detail-hero__copy">
              <p className="mono mono--sm">
                {course.code}
                {course.category ? ` · ${course.category}` : ""}
              </p>
              <h1 className="display">{course.title}</h1>
              <p className="training-detail-hero__summary">{course.summary}</p>
              <div className="training-detail-hero__badges">
                <span className="badge">{course.level}</span>
                <span className="badge">
                  {course.durationHours} hour{course.durationHours === 1 ? "" : "s"}
                </span>
                {course.formats.map((format) => (
                  <span className="badge" key={format}>
                    {format}
                  </span>
                ))}
              </div>
              <RequestModal
                serviceSlug="training-enquiry"
                fields={courseTrainingFields}
                title={`Ask about ${course.title}`}
                note="Tell us how many learners and which dates or delivery format suit you. Staff will confirm availability and next steps; this is not a confirmed registration."
                triggerLabel="Ask about this course"
                initialValues={{ courseName: course.title, participants: "1" }}
              />
            </div>

            <figure className="training-detail-hero__visual">
              <img
                src={course.imageUrl || "/media/training-room.jpg"}
                alt={`${course.title} training`}
                fetchPriority="high"
              />
              <figcaption className="mono mono--sm">{course.code} · Course overview</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section training-detail">
        <div className="shell">
          <div className="training-detail__layout">
            <div className="training-detail__main">
              {course.outcomes.length > 0 ? (
                <section className="training-detail__section" aria-labelledby="outcomes-title">
                  <p className="eyebrow">01 · What you will learn</p>
                  <h2 className="h2" id="outcomes-title">
                    Learning outcomes
                  </h2>
                  <ul className="training-detail__outcomes">
                    {course.outcomes.map((outcome, index) => (
                      <li key={`${outcome}-${index}`}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <p>{outcome}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {course.audience ? (
                <section className="training-detail__section" aria-labelledby="audience-title">
                  <p className="eyebrow">02 · The participants</p>
                  <h2 className="h2" id="audience-title">
                    Who this course is for
                  </h2>
                  <p className="training-detail__prose">{course.audience}</p>
                </section>
              ) : null}
            </div>

            <aside className="training-detail__aside">
              <div className="training-detail__facts">
                <p className="mono mono--sm">Course information</p>
                <dl>
                  <div>
                    <dt>Course code</dt>
                    <dd>{course.code}</dd>
                  </div>
                  {course.category ? (
                    <div>
                      <dt>Category</dt>
                      <dd>{course.category}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Level</dt>
                    <dd>{course.level}</dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>
                      {course.durationHours} hour{course.durationHours === 1 ? "" : "s"}
                    </dd>
                  </div>
                  <div>
                    <dt>Fee</dt>
                    <dd>{feeLabel(course.feeRwf)}</dd>
                  </div>
                  {course.certificate ? (
                    <div>
                      <dt>Certificate</dt>
                      <dd>{course.certificate}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Delivery formats</dt>
                    <dd>{course.formats.join(" · ") || "Discuss with the team"}</dd>
                  </div>
                </dl>
                <p className="training-detail__note">
                  A course enquiry is not a confirmed registration. Staff review availability and
                  prerequisites before confirming a place.
                </p>
              </div>
              <Link href="/training" className="training-detail__back">
                <ArrowRight aria-hidden="true" />
                Back to all courses
              </Link>
            </aside>
          </div>
          <div className="training-detail__cta">
            <TrainingCorporateCta />
          </div>
        </div>
      </section>
    </>
  );
}
