import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { listArticles } from "@/lib/insights";
import { InsightLibrary, type InsightCardData } from "@/components/insight-library";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Practice notes on environmental health and safety, lifting operations, waste management and transport — written for people who run sites in Rwanda.",
  alternates: { canonical: "/insights" },
};

export default async function InsightsPage() {
  const storedArticles = await listArticles(false);
  const articles: InsightCardData[] = storedArticles.map((article) => ({
    slug: article.slug,
    title: article.title,
    standfirst: article.standfirst,
    category: article.category,
    published: article.published,
    readingMinutes: article.readingMinutes,
    imageUrl: article.imageUrl,
  }));

  return (
    <>
      <section className="page-head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>Insights</span>
          </nav>
          <div className="cols">
            <div className="g-c">
              <h1 className="display page-head__title">
                Notes from the work, not from the marketing department.
              </h1>
            </div>
            <div className="g-d">
              <p className="lede" style={{ marginTop: 8 }}>
                Short, practical writing about the parts of safety, environment and transport that
                are usually decided by a detail nobody had time to check.
              </p>
            </div>
          </div>
        </div>
      </section>

      <InsightLibrary articles={articles} />

      <section className="section forest on-dark">
        <div className="shell">
          <div className="cols" style={{ alignItems: "end" }}>
            <div className="g-c">
              <h2 className="display--sm" style={{ color: "#fbf9f4" }}>
                A question worth writing about?
              </h2>
            </div>
            <div className="g-d">
              <p className="small" style={{ color: "#c3d4ce" }}>
                If there is a practical problem you would like addressed in a note, contact the
                team through platform support. We answer the ones we can address properly.
              </p>
              <Link href="/contact" className="btn btn--lime btn--lg" style={{ marginTop: 22 }}>
                Contact support <ArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
