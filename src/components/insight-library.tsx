"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "@/components/icons";

export type InsightCardData = {
  slug: string;
  title: string;
  standfirst: string;
  category: string;
  published: string;
  readingMinutes: number;
  imageUrl: string;
};

const categoryImages: Record<string, { src: string; alt: string }> = {
  "Health & Safety": {
    src: "/media/briefing-table.jpg",
    alt: "A printed site plan, checklist and protective gloves on a briefing table.",
  },
  Environment: {
    src: "/media/road-hills.jpg",
    alt: "A paved road curving through green terraced hills in the early morning.",
  },
  "Lifting & Rigging": {
    src: "/media/site-crane.jpg",
    alt: "A mobile crane lifting a steel beam on an active construction site.",
  },
  Transport: {
    src: "/media/warehouse.jpg",
    alt: "Racking and pallets inside an organised distribution warehouse.",
  },
};

const fallbackImage = {
  src: "/media/warehouse.jpg",
  alt: "Racking and pallets inside an organised distribution warehouse.",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function InsightLibrary({ articles }: { articles: InsightCardData[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const categories = Array.from(new Set(articles.map((article) => article.category))).sort();
  const normalisedSearch = search.trim().toLocaleLowerCase();
  const filtered = articles.filter((article) => {
    const matchesCategory = category === "all" || article.category === category;
    const matchesSearch =
      !normalisedSearch ||
      `${article.title} ${article.standfirst} ${article.category}`
        .toLocaleLowerCase()
        .includes(normalisedSearch);
    return matchesCategory && matchesSearch;
  });
  const [featured, ...rest] = filtered;
  const image = featured
    ? featured.imageUrl
      ? { src: featured.imageUrl, alt: featured.title }
      : categoryImages[featured.category] ?? fallbackImage
    : fallbackImage;
  const filtersActive = Boolean(search.trim()) || category !== "all";

  return (
    <section className="section paper-2">
      <div className="shell">
        <div className="sect-head insight-library__head">
          <div className="sect-head__index">
            <span className="sect-head__num">—</span>
            <span className="eyebrow">Published notes</span>
          </div>
          <p className="small dim sect-head__aside" style={{ margin: 0 }}>
            {filtered.length} {filtered.length === 1 ? "result" : "results"}
          </p>
        </div>

        {articles.length > 0 ? (
          <div className="insight-filters" role="search">
            <label>
              <span>Search notes</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="Search title, topic or summary"
              />
            </label>
            <label>
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.currentTarget.value)}>
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            {filtersActive ? (
              <button
                type="button"
                className="insight-filters__reset"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                }}
              >
                Clear filters
              </button>
            ) : null}
          </div>
        ) : null}

        {featured ? (
          <>
            <Link href={`/insights/${featured.slug}`} className="insight-featured">
              <div className="insight-featured__copy">
                <div className="insight-featured__meta">
                  <span className="badge">{featured.category}</span>
                  <span className="mono mono--sm">{formatDate(featured.published)}</span>
                  <span className="mono mono--sm">{featured.readingMinutes} min read</span>
                </div>
                <h2 className="display--sm">{featured.title}</h2>
                <p className="lede">{featured.standfirst}</p>
                <span className="link-arrow">
                  Read the note <ArrowRight />
                </span>
              </div>
              <figure className="figure insight-featured__image">
                <img src={image.src} alt={image.alt} width={1248} height={832} />
              </figure>
            </Link>

            {rest.length > 0 ? (
              <div className="svc-list insight-library__list">
                {rest.map((article, index) => (
                  <Link href={`/insights/${article.slug}`} className="svc-row" key={article.slug}>
                    <span className="svc-row__num">{String(index + 2).padStart(2, "0")}</span>
                    <span className="svc-row__name">{article.title}</span>
                    <span className="svc-row__desc">
                      {article.standfirst}
                      <span className="mono mono--sm insight-library__meta">
                        {article.category} · {formatDate(article.published)} ·{" "}
                        {article.readingMinutes} min
                      </span>
                    </span>
                    <ArrowRight className="svc-row__arrow" size={16} />
                  </Link>
                ))}
              </div>
            ) : null}
          </>
        ) : articles.length > 0 ? (
          <div className="note insight-library__empty" role="status">
            <p className="mono mono--sm">No matching notes</p>
            <p className="small dim">
              Try a different phrase or category, or clear the filters to see all published notes.
            </p>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <p className="small dim">No insights are published yet. Please check back soon.</p>
        )}
      </div>
    </section>
  );
}
