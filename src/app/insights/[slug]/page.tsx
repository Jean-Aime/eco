import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { getPublishedArticle, listArticles } from "@/lib/insights";

type Params = { slug: string };

export const dynamic = "force-dynamic";

const articleImages: Record<string, { src: string; alt: string }> = {
  "Health & Safety": {
    src: "/media/briefing-table.jpg",
    alt: "A printed site plan, checklist and protective gloves on a briefing table.",
  },
  "Environment": {
    src: "/media/road-hills.jpg",
    alt: "A paved road curving through green terraced hills in the early morning.",
  },
  "Lifting & Rigging": {
    src: "/media/site-crane.jpg",
    alt: "A mobile crane lifting a steel beam on an active construction site.",
  },
  "Transport & Logistics": {
    src: "/media/warehouse.jpg",
    alt: "Racking and stacked pallets inside an organised distribution warehouse.",
  },
};

const fallbackImage = {
  src: "/media/warehouse.jpg",
  alt: "Racking and stacked pallets inside an organised distribution warehouse.",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) return { title: "Note not found" };

  return {
    title: article.title,
    description: article.standfirst.slice(0, 158),
    alternates: { canonical: `/insights/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.standfirst.slice(0, 158),
      publishedTime: article.published,
    },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();

  const related = (await listArticles(false)).filter((a) => a.slug !== article.slug).slice(0, 2);
  const image = article.imageUrl
    ? { src: article.imageUrl, alt: article.title }
    : articleImages[article.category] ?? fallbackImage;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.standfirst,
    datePublished: article.published,
    author: {
      "@type": "Organization",
      name: "EcoHealth & Transport Solutions Ltd",
    },
    publisher: {
      "@type": "Organization",
      name: "EcoHealth & Transport Solutions Ltd",
    },
    articleSection: article.category,
  };
  const jsonLdText = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdText }}
      />

      <section className="page-head">
        <div className="shell">
          <nav className="crumbs mono mono--sm" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/insights">Insights</Link>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--ink)" }}>{article.category}</span>
          </nav>

          <h1 className="display page-head__title">{article.title}</h1>

          <div className="cols" style={{ marginTop: 30 }}>
            <div className="g-c">
              <p className="lede">{article.standfirst}</p>
            </div>
            <div className="g-d">
              <dl
                style={{
                  margin: 0,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  paddingTop: 16,
                }}
              >
                <div>
                  <dt className="mono mono--sm" style={{ color: "var(--slate-dim)" }}>
                    Published
                  </dt>
                  <dd className="small" style={{ margin: "4px 0 0" }}>
                    {formatDate(article.published)}
                  </dd>
                </div>
                <div>
                  <dt className="mono mono--sm" style={{ color: "var(--slate-dim)" }}>
                    Reading time
                  </dt>
                  <dd className="small" style={{ margin: "4px 0 0" }}>
                    {article.readingMinutes} minutes
                  </dd>
                </div>
                <div>
                  <dt className="mono mono--sm" style={{ color: "var(--slate-dim)" }}>
                    Category
                  </dt>
                  <dd className="small" style={{ margin: "4px 0 0" }}>
                    {article.category}
                  </dd>
                </div>
                <div>
                  <dt className="mono mono--sm" style={{ color: "var(--slate-dim)" }}>
                    Author
                  </dt>
                  <dd className="small" style={{ margin: "4px 0 0" }}>
                    EcoHealth editorial
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="article-hero">
        <div className="shell">
          <figure className="figure article-hero__figure">
            <img src={image.src} alt={image.alt} width={1248} height={832} />
            <figcaption>
              Placeholder photography — to be replaced with EcoHealth imagery.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="cols">
            <div className="g-a">
              <article className="prose">
                {article.body.map((block, i) => {
                  if (block.type === "h2") {
                    return (
                      <h2 key={i} className="h3">
                        {block.text}
                      </h2>
                    );
                  }
                  if (block.type === "list") {
                    return (
                      <ul key={i} className="rows">
                        {block.items.map((item) => (
                          <li key={item.slice(0, 20)}>
                            <span className="rows__mark" aria-hidden="true">
                              ✓
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === "quote") {
                    return (
                      <blockquote key={i} className="pullquote">
                        {block.text}
                      </blockquote>
                    );
                  }
                  return <p key={i}>{block.text}</p>;
                })}
              </article>

              <div className="note" style={{ marginTop: 46 }}>
                <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                  Editorial note
                </p>
                <p className="small dim" style={{ marginTop: 8, marginBottom: 0 }}>
                  This practical note is for general information and does not replace a
                  site-specific assessment or professional advice.
                </p>
              </div>

              <div style={{ marginTop: 34 }}>
                <Link href="/insights" className="link-arrow">
                  All insights <ArrowRight />
                </Link>
              </div>
            </div>

            <aside className="g-d">
              <div className="sticky-col">
                <p className="mono mono--sm" style={{ color: "var(--slate-dim)", marginBottom: 12 }}>
                  Related notes
                </p>
                {related.map((item) => (
                  <Link key={item.slug} href={`/insights/${item.slug}`} className="card-link">
                    <span className="badge">{item.category}</span>
                    <p className="h4">{item.title}</p>
                  </Link>
                ))}
                <div className="note" style={{ marginTop: 30 }}>
                  <p className="mono mono--sm" style={{ color: "var(--green)", margin: 0 }}>
                    Need this applied?
                  </p>
                  <p className="small dim" style={{ marginTop: 8 }}>
                    General advice is not a substitute for looking at your site.
                  </p>
                  <Link href="/#service-areas" className="link-arrow" style={{ marginTop: 14 }}>
                    Browse services <ArrowRight />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
