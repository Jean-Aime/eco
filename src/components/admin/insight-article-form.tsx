import {
  createArticleAction,
  updateArticleAction,
} from "@/app/admin/content-actions";
import {
  ARTICLE_CATEGORIES,
  blocksToMarkdown,
  type InsightArticle,
} from "@/lib/insights";
import { AdminImageField } from "@/components/admin/image-field";

function ArticleFields({ article }: { article?: InsightArticle }) {
  const prefix = article ? `edit-${article.slug}` : "new-article";
  return (
    <>
      {article ? <input type="hidden" name="currentSlug" value={article.slug} /> : null}
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-title`}>Article title</label>
        <input
          id={`${prefix}-title`}
          name="title"
          className="adm-input"
          defaultValue={article?.title}
          required
          maxLength={160}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-slug`}>URL slug</label>
        <input
          id={`${prefix}-slug`}
          name="slug"
          className="adm-input"
          defaultValue={article?.slug}
          placeholder="Leave blank to create from the title"
          maxLength={80}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-category`}>Category</label>
        <select
          id={`${prefix}-category`}
          name="category"
          className="adm-select"
          defaultValue={article?.category ?? ARTICLE_CATEGORIES[0]}
          required
        >
          {ARTICLE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-published`}>Article date</label>
        <input
          id={`${prefix}-published`}
          name="published"
          type="date"
          className="adm-input"
          defaultValue={article?.published ?? new Date().toISOString().slice(0, 10)}
          required
        />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-standfirst`}>Short introduction</label>
        <textarea
          id={`${prefix}-standfirst`}
          name="standfirst"
          className="adm-textarea"
          defaultValue={article?.standfirst}
          rows={2}
          required
          maxLength={500}
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-readingMinutes`}>Reading time (minutes)</label>
        <input
          id={`${prefix}-readingMinutes`}
          name="readingMinutes"
          type="number"
          min={1}
          max={60}
          className="adm-input"
          defaultValue={article?.readingMinutes ?? 5}
          required
        />
      </div>
      <div className="adm-form__field">
        <label htmlFor={`${prefix}-status`}>Publication status</label>
        <select
          id={`${prefix}-status`}
          name="status"
          className="adm-select"
          defaultValue={article?.draft ? "draft" : "published"}
        >
          <option value="draft">Draft — hidden from the public site</option>
          <option value="published">Published</option>
        </select>
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <AdminImageField initialValue={article?.imageUrl} />
      </div>
      <div className="adm-form__field adm-form__field--wide">
        <label htmlFor={`${prefix}-body`}>Article body</label>
        <textarea
          id={`${prefix}-body`}
          name="body"
          className="adm-textarea"
          defaultValue={article ? blocksToMarkdown(article.body) : ""}
          rows={14}
          required
          maxLength={25000}
          placeholder={"Write paragraphs separated by a blank line.\n\n## Use headings\n\n- Use bullet points\n\n> Add a quote"}
        />
        <span className="adm-muted">
          Use blank lines between paragraphs. Start headings with ##, list items with - and quotes
          with &gt;.
        </span>
      </div>
    </>
  );
}

export function CreateInsightArticleForm() {
  return (
    <form action={createArticleAction} className="adm-form adm-form--modal-grid">
      <ArticleFields />
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">
          Save article
        </button>
      </div>
    </form>
  );
}

export function EditInsightArticleForm({
  article,
  error,
}: {
  article: InsightArticle;
  error?: string;
}) {
  return (
    <form action={updateArticleAction} className="adm-form adm-form--modal-grid">
      <ArticleFields article={article} />
      {error ? (
        <p className="adm-form__alert adm-form__field--wide" role="alert">
          {error}
        </p>
      ) : null}
      <div className="adm-form__actions adm-form__field--wide">
        <button type="submit" className="adm-btn adm-btn--primary">
          Save changes
        </button>
      </div>
    </form>
  );
}
