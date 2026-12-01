import Link from "next/link";
import type { ArticleSummary } from "@/lib/articles";
import { formatMonth } from "@/lib/dates";
import { Tag } from "./Tag";

/** Date, reading time, tags (and a Draft marker under `npm run dev`). */
export function ArticleMeta({ article, date }: { article: ArticleSummary; date: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-body-sm text-ink-muted">
      {!article.published && (
        <span className="rounded-sm bg-accent-soft px-2 font-mono text-tag text-accent">Draft</span>
      )}
      <time dateTime={article.publishedAt}>{date}</time>
      <span>{article.readingMinutes} min read</span>
      {article.tags.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0" aria-label="Tags">
          {article.tags.map((t) => (
            <li key={t} className="flex">
              <Tag>{t}</Tag>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Article rows: meta, title (the whole row is the link target) and summary. */
export function ArticleList({
  articles,
  headingLevel = 2,
}: {
  articles: ArticleSummary[];
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ul className="m-0 max-w-prose list-none p-0">
      {articles.map((a) => (
        <li key={a.slug} className="group relative grid gap-2 border-t border-line py-6">
          <ArticleMeta article={a} date={formatMonth(a.publishedAt.slice(0, 7))} />
          <Heading className="m-0 text-h3">
            <Link
              href={`/articles/${a.slug}`}
              className="text-ink no-underline transition-colors duration-fast ease-out group-hover:text-accent after:absolute after:inset-0 after:content-['']"
            >
              {a.title}
            </Link>
          </Heading>
          <p className="m-0 text-ink-muted">{a.summary}</p>
        </li>
      ))}
    </ul>
  );
}
