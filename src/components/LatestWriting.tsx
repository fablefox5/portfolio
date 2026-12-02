import { ArrowUpRight } from "lucide-react";
import { getPublishedArticles } from "@/lib/articles";
import { ArticleList } from "./ArticleList";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./SectionHeader";

/**
 * "Latest writing" on the home page: the newest few published articles.
 * Off for now (see `site.showLatestWriting`), and renders nothing without published articles.
 */
export async function LatestWriting({ className }: { className?: string }) {
  const articles = (await getPublishedArticles()).slice(0, 3);
  if (articles.length === 0) return null;
  return (
    <Reveal as="section" id="writing" aria-labelledby="writing-title" className={className}>
      <SectionHeader
        id="writing-title"
        title="Latest writing"
        action={
          <Button variant="ghost" href="/articles">
            All articles
            <Icon icon={ArrowUpRight} className="nudge-arrow" />
          </Button>
        }
      />
      <ArticleList articles={articles} headingLevel={3} />
    </Reveal>
  );
}
