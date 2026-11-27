import type { RowDataPacket } from "mysql2/promise";
import { articles as seedArticles, type Article, type Block } from "@/content/articles";
import { execute, query } from "@/lib/db";

export type InsightArticle = Article & {
  imageUrl: string;
  updatedAt: string;
};

export type InsightArticleInput = Omit<InsightArticle, "updatedAt">;

export const ARTICLE_CATEGORIES: Article["category"][] = [
  "Health & Safety",
  "Lifting & Rigging",
  "Environment",
  "Transport",
];

type ArticleRow = RowDataPacket & {
  slug: string;
  title: string;
  standfirst: string;
  category: string;
  published_on: Date | string;
  reading_minutes: number | string;
  draft: number | boolean;
  image_url: string;
  body: Block[] | string;
  updated_at: Date | string;
};

function dateOnly(value: Date | string): string {
  if (typeof value === "string") return value.slice(0, 10);

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function parseBody(value: Block[] | string): Block[] {
  if (typeof value !== "string") return value;
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error("Stored insight body is not a block list.");
  return parsed as Block[];
}

function normalise(row: ArticleRow): InsightArticle {
  if (!ARTICLE_CATEGORIES.includes(row.category as Article["category"])) {
    throw new Error(`Unknown insight category: ${row.category}`);
  }
  return {
    slug: row.slug,
    title: row.title,
    standfirst: row.standfirst,
    category: row.category as Article["category"],
    published: dateOnly(row.published_on),
    readingMinutes: Number(row.reading_minutes),
    draft: Boolean(row.draft),
    imageUrl: row.image_url ?? "",
    body: parseBody(row.body),
    updatedAt: iso(row.updated_at),
  };
}

let seedPromise: Promise<void> | null = null;

async function seedArticlesOnce(): Promise<void> {
  const marker = await query<Array<RowDataPacket & { v: string }>>(
    "SELECT v FROM app_meta WHERE k = 'insight_articles_seed_v2' LIMIT 1",
  );
  if (marker[0]?.v === "complete") return;

  await execute(
    "INSERT IGNORE INTO app_meta (k, v) VALUES ('insight_articles_seed_v2', '')",
  );
  for (const article of seedArticles) {
    await execute(
      `INSERT IGNORE INTO insight_articles
        (slug, title, standfirst, category, published_on, reading_minutes, draft, image_url, body)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        article.slug,
        article.title,
        article.standfirst,
        article.category,
        article.published,
        article.readingMinutes,
        article.draft ? 1 : 0,
        article.imageUrl ?? "",
        JSON.stringify(article.body),
      ],
    );
    if (!article.draft) {
      await execute(
        "UPDATE insight_articles SET draft = 0 WHERE slug = ?",
        [article.slug],
      );
    }
  }
  await execute(
    "UPDATE app_meta SET v = 'complete' WHERE k = 'insight_articles_seed_v2'",
  );
}

async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedArticlesOnce().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

export async function listArticles(includeDrafts = true): Promise<InsightArticle[]> {
  await ensureSeeded();
  const rows = includeDrafts
    ? await query<ArticleRow[]>(
        "SELECT * FROM insight_articles ORDER BY published_on DESC, title ASC",
      )
    : await query<ArticleRow[]>(
        "SELECT * FROM insight_articles WHERE draft = 0 ORDER BY published_on DESC, title ASC",
      );
  return rows.map(normalise);
}

export async function getPublishedArticle(slug: string): Promise<InsightArticle | null> {
  await ensureSeeded();
  const rows = await query<ArticleRow[]>(
    "SELECT * FROM insight_articles WHERE slug = ? AND draft = 0 LIMIT 1",
    [slug],
  );
  return rows.length ? normalise(rows[0]) : null;
}

export async function createArticle(input: InsightArticleInput): Promise<void> {
  await ensureSeeded();
  await execute(
    `INSERT INTO insight_articles
      (slug, title, standfirst, category, published_on, reading_minutes, draft, image_url, body)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.slug,
      input.title,
      input.standfirst,
      input.category,
      input.published,
      input.readingMinutes,
      input.draft ? 1 : 0,
      input.imageUrl,
      JSON.stringify(input.body),
    ],
  );
}

export async function updateArticle(
  currentSlug: string,
  input: InsightArticleInput,
): Promise<boolean> {
  await ensureSeeded();
  const result = await execute(
    `UPDATE insight_articles
     SET slug = ?, title = ?, standfirst = ?, category = ?, published_on = ?,
         reading_minutes = ?, draft = ?, image_url = ?, body = ?, updated_at = NOW()
     WHERE slug = ?`,
    [
      input.slug,
      input.title,
      input.standfirst,
      input.category,
      input.published,
      input.readingMinutes,
      input.draft ? 1 : 0,
      input.imageUrl,
      JSON.stringify(input.body),
      currentSlug,
    ],
  );
  return result.affectedRows > 0;
}

export async function deleteArticle(slug: string): Promise<boolean> {
  await ensureSeeded();
  const result = await execute("DELETE FROM insight_articles WHERE slug = ?", [slug]);
  return result.affectedRows > 0;
}

export function blocksToMarkdown(blocks: Block[]): string {
  return blocks
    .map((block) => {
      if (block.type === "h2") return `## ${block.text}`;
      if (block.type === "quote") return `> ${block.text}`;
      if (block.type === "list") return block.items.map((item) => `- ${item}`).join("\n");
      return block.text;
    })
    .join("\n\n");
}

export function markdownToBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      index += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith("> ")) {
        quote.push(lines[index].trim().slice(2).trim());
        index += 1;
      }
      blocks.push({ type: "quote", text: quote.join(" ") });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, "").trim());
        index += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !lines[index].trim().startsWith("## ") &&
      !lines[index].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[index].trim())
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "p", text: paragraph.join(" ") });
  }

  return blocks;
}
