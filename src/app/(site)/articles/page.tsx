import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleList } from "@/components/ArticleList";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { getArticles } from "@/lib/articles";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Articles",
  description: "Writing on web development, testing and working with LLMs.",
};

export default async function ArticlesPage() {
  const articles = await getArticles();
  // No published articles yet: the page doesn't exist.
  if (articles.length === 0) notFound();

  return (
    <PageTransition>
      <main id="main" className="mx-auto max-w-page px-4 md:px-8">
        <section aria-labelledby="articles-title" className="pt-12 pb-16">
          <Button variant="ghost" href="/" className="-ml-3">
            <Icon icon={ArrowLeft} />
            Home
          </Button>
          <h1 id="articles-title" className="mt-4 mb-6 text-h1-mobile opsz-32 md:text-h1">
            Articles
          </h1>
          <ArticleList articles={articles} />
        </section>
      </main>
    </PageTransition>
  );
}
