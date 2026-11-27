import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { TrackForm } from "./track-form";

export const metadata: Metadata = {
  title: "Track a request",
  description:
    "Follow the progress of an enquiry or service request submitted to EcoHealth & Transport Solutions Ltd. Enter your reference number and the email address used.",
  alternates: { canonical: "/track" },
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; email?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <section className="track-page">
        <div className="shell">
          <nav className="crumbs mono mono--sm track-page__crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Track a request</span>
          </nav>

          <div className="track-page__layout">
            <div className="track-page__intro">
              <p className="track-page__eyebrow mono mono--sm">REQUEST TRACKING · ECOHEALTH</p>
              <h1>
                A clear view of <em>what happens next.</em>
              </h1>
              <p className="track-page__lede">
                Check your request’s latest stage and any update from our team. You’ll need the
                reference number and the email address used when you submitted it.
              </p>
              <div className="track-page__highlights" aria-label="Tracking information">
                <span>Current stage</span>
                <span>Team updates</span>
                <span>Last updated</span>
              </div>
            </div>

            <div className="track-page__lookup">
              <div className="track-page__lookup-head">
                <span className="track-page__lookup-index mono">01</span>
                <div>
                  <p className="mono mono--sm">PRIVATE LOOKUP</p>
                  <h2>Find your request</h2>
                </div>
              </div>
              <p className="track-page__lookup-note">
                Enter the details exactly as they appeared on your enquiry.
              </p>
              <TrackForm
                initialReference={params.reference ?? ""}
                initialEmail={params.email ?? ""}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="track-guide">
        <div className="shell">
          <div className="track-guide__head">
            <p className="track-page__eyebrow mono mono--sm">A SIMPLE FOLLOW-UP</p>
            <h2>Everything you need to check in.</h2>
          </div>

          <div className="track-guide__grid">
            <article className="track-guide__card">
              <span className="track-guide__number mono">01</span>
              <h3>Find your reference</h3>
              <p>
                It appears after submission and in the acknowledgement for a request logged on
                your behalf.
              </p>
              <span className="track-guide__example mono">EH-2026-0001</span>
            </article>

            <article className="track-guide__card">
              <span className="track-guide__number mono">02</span>
              <h3>See the latest progress</h3>
              <p>
                Check the current stage, updates shared by the team and when the request was last
                changed. Internal notes stay private.
              </p>
            </article>

            <article className="track-guide__card">
              <span className="track-guide__number mono">03</span>
              <h3>Misplaced the reference?</h3>
              <p>
                Contact us with your name and organisation. We can help locate the request.
              </p>
              <Link href="/contact" className="track-guide__link">
                Contact the office <ArrowRight />
              </Link>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
