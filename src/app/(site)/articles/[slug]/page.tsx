import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleMeta } from "@/components/ArticleList";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { formatDay } from "@/lib/article-text";
import { getArticle, getArticles } from "@/lib/articles";
import { PageTransition } from "@/components/PageTransition";

/**
 * Every article is prerendered at build time, so known URLs are instant. Unknown ones
 * render on request and show the not-found page; no loading placeholder is needed.
 */
export const instant = false;

/** A slug that never matches an article, for builds with nothing published (Next needs one param). */
const NONE = "__none__";

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.length > 0 ? articles.map((a) => ({ slug: a.slug })) : [{ slug: NONE }];
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      publishedTime: article.publishedAt,
      tags: article.tags,
    },
    robots: article.published ? undefined : { index: false },
  };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = slug === NONE ? null : await getArticle(slug);
  if (!article) notFound();

  return (
    <PageTransition>
      <main id="main" className="mx-auto max-w-page px-4 md:px-8">
        <article aria-labelledby="article-title" className="max-w-prose pt-12 pb-16">
          <Button variant="ghost" href="/articles" className="-ml-3">
            <Icon icon={ArrowLeft} />
            All articles
          </Button>
          <header className="mt-4 mb-10 grid gap-4">
            <h1 id="article-title" className="m-0 text-h1-mobile opsz-32 md:text-h1">
              {article.title}
            </h1>
            <ArticleMeta article={article} date={formatDay(article.publishedAt)} />
          </header>
          <ArticleBody body={article.body} />
        </article>
      </main>
    </PageTransition>
  );
}
