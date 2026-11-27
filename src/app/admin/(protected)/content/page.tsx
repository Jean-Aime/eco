import Link from "next/link";
import { requireAdmin, requirePermission } from "@/lib/admin-session";
import { listServices } from "@/lib/catalogue";
import { listArticles, type InsightArticle } from "@/lib/insights";
import { AdminModal } from "@/components/admin/modal";
import { Empty, Panel, StatCard } from "@/components/admin/ui";
import {
  CreateInsightArticleForm,
  EditInsightArticleForm,
} from "@/components/admin/insight-article-form";
import { deleteArticleAction } from "../../content-actions";

export const metadata = { title: "Content — Administration" };

function articleError(flags: { error?: string; edit?: string }, article: InsightArticle) {
  if (flags.edit !== article.slug) return undefined;
  if (flags.error === "slug") return "Another article already uses that URL slug.";
  if (flags.error === "details") return "Check the article fields and required content.";
  return undefined;
}

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{
    saved?: string;
    deleted?: string;
    error?: string;
    edit?: string;
    confirm?: string;
  }>;
}) {
  const identity = await requireAdmin();
  requirePermission(identity, "content.manage");
  const flags = await searchParams;
  const [services, articles] = await Promise.all([listServices(), listArticles()]);
  const publishedServices = services.filter((service) => service.active).length;
  const publishedArticles = articles.filter((article) => !article.draft).length;
  const categories = Array.from(new Set(articles.map((article) => article.category)));

  return (
    <>
      <header className="adm__top">
        <div>
          <h1 className="adm__title">Content</h1>
          <p className="adm__sub">
            Manage insight articles and publication status. Drafts remain private; published
            articles appear on the public Insights page.
          </p>
        </div>
        <div className="adm__actions">
          <AdminModal
            triggerLabel="Add article"
            title="Create insight article"
            description="Write an article, add a cover image, and choose whether it is public."
            size="large"
            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}`}
          >
            <CreateInsightArticleForm />
          </AdminModal>
          <Link href="/admin/services" className="adm-btn adm-btn--quiet">
            Manage services
          </Link>
        </div>
      </header>

      {flags.saved ? (
        <p className="adm-login__success" role="status">
          Article saved.
        </p>
      ) : null}
      {flags.deleted === "1" ? (
        <p className="adm-login__success" role="status">
          Article deleted.
        </p>
      ) : null}
      {flags.error && !flags.edit ? (
        <p className="adm-login__error" role="alert">
          {flags.error === "slug"
            ? "An article already uses that URL slug."
            : flags.error === "confirm"
              ? "The confirmation did not match. The article was not deleted."
              : flags.error === "missing"
                ? "That article no longer exists. The list has been refreshed."
                : "Check the required article fields and try again."}
        </p>
      ) : null}

      <div className="adm-stats">
        <StatCard label="Service areas" value={services.length} note={`${publishedServices} published`} />
        <StatCard label="Insight articles" value={articles.length} note={`${publishedArticles} published`} />
        <StatCard label="Article categories" value={categories.length} note={categories.join(" · ") || "None yet"} />
        <StatCard label="Draft queue" value={articles.length - publishedArticles} note="Hidden from the public site" />
      </div>

      <div className="adm-grid">
        <Panel title="Insight articles" aside={`${articles.length} records`}>
          {articles.length === 0 ? (
            <Empty title="No articles yet">
              Add an article to start the editorial library. Save as a draft while it is under
              review, then publish it when it is approved.
            </Empty>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Category</th>
                    <th>Article date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.map((article) => (
                    <tr key={article.slug}>
                      <td>
                        <strong>{article.title}</strong>
                        <div className="adm-muted">/insights/{article.slug}</div>
                      </td>
                      <td>{article.category}</td>
                      <td>{new Date(`${article.published}T00:00:00`).toLocaleDateString("en-GB")}</td>
                      <td>
                        <span className={`adm-badge adm-badge--${article.draft ? "closed" : "won"}`}>
                          {article.draft ? "Draft" : "Published"}
                        </span>
                      </td>
                      <td>
                        <div className="adm__actions">
                          <AdminModal
                            triggerLabel="Edit"
                            title={`Edit ${article.title}`}
                            description="Update article content, image and publication status."
                            triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                            size="large"
                            defaultOpen={flags.edit === article.slug}
                            stateKey={`${flags.saved ?? ""}:${flags.error ?? ""}:${flags.edit ?? ""}`}
                          >
                            <EditInsightArticleForm
                              article={article}
                              error={articleError(flags, article)}
                            />
                          </AdminModal>
                          {!article.draft ? (
                            <Link
                              href={`/insights/${article.slug}`}
                              className="adm-btn adm-btn--quiet adm-table__action"
                              target="_blank"
                              rel="noreferrer"
                            >
                              View
                            </Link>
                          ) : null}
                          <AdminModal
                            triggerLabel="Delete"
                            title="Delete article?"
                            description="This permanently removes the article from administration and the public site."
                            triggerClassName="adm-btn adm-btn--quiet adm-table__action"
                            defaultOpen={flags.error === "confirm" && flags.confirm === article.slug}
                            stateKey={`${flags.error ?? ""}:${flags.confirm ?? ""}`}
                          >
                            <form action={deleteArticleAction} className="adm-form">
                              <input type="hidden" name="slug" value={article.slug} />
                              <label htmlFor={`confirm-${article.slug}`}>
                                Type {article.slug} to confirm
                              </label>
                              <input
                                id={`confirm-${article.slug}`}
                                name="confirm"
                                className="adm-input"
                                autoComplete="off"
                                required
                              />
                              <button type="submit" className="adm-btn adm-btn--quiet" style={{ color: "#a33" }}>
                                Permanently delete
                              </button>
                            </form>
                          </AdminModal>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Service catalogue" aside={`${services.length} records`}>
        <p className="adm-muted" style={{ fontSize: "0.82rem", lineHeight: 1.55, marginTop: 0 }}>
          Service descriptions, images and publication are managed in the service catalogue.
        </p>
        {services.length ? (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td>{service.name}</td>
                    <td>{service.category || "—"}</td>
                    <td>{service.active ? "Published" : "Draft"}</td>
                    <td>
                      <Link href={`/admin/services/${service.id}`} className="adm-btn adm-btn--quiet adm-table__action">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No services in the catalogue">
            Add service areas from the services management page.
          </Empty>
        )}
      </Panel>
    </>
  );
}
