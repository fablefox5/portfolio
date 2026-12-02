import { createReader } from "@keystatic/core/reader";
import Markdoc, { Tag, type Config, type Node, type RenderableTreeNode } from "@markdoc/markdoc";
import { cacheLife } from "next/cache";
import { createHighlighter, type Highlighter } from "shiki";
import keystaticConfig from "../../keystatic.config";
import { readingMinutes, slugifyHeading } from "./article-text";

/** An article as listed on /articles: everything but the body. */
export type ArticleSummary = {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  tags: string[];
  published: boolean;
  readingMinutes: number;
};

export type Article = ArticleSummary & {
  /** The body as a Markdoc render tree (plain JSON, so it can be cached). */
  body: RenderableTreeNode;
};

const reader = createReader(process.cwd(), keystaticConfig);

/** Drafts are previewable while running `npm run dev`; they never reach a build. */
const showDrafts = process.env.NODE_ENV === "development";

/**
 * Part of every cache key. Deployed, articles only change with a new build, so it's
 * constant and pages stay fully static. Under `npm run dev` it ticks each second, so
 * an edit saved in the editor shows on the next reload. (performance.now() is the
 * clock Next.js allows while prerendering.)
 */
function freshness(): number {
  return showDrafts ? Math.floor(performance.now() / 1000) : 0;
}

const LANGUAGES = [
  "bash",
  "css",
  "diff",
  "html",
  "javascript",
  "json",
  "jsx",
  "markdown",
  "python",
  "sql",
  "tsx",
  "typescript",
  "yaml",
] as const;

const ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  sh: "bash",
  shell: "bash",
  py: "python",
  yml: "yaml",
  md: "markdown",
};

let highlighter: Promise<Highlighter> | undefined;
function getHighlighter() {
  highlighter ??= createHighlighter({
    themes: ["github-light-default", "github-dark-default"],
    langs: [...LANGUAGES],
  });
  return highlighter;
}

function markdocConfig(hl: Highlighter): Config {
  return {
    nodes: {
      // The page already wraps the body in <article>; render the document's children directly.
      document: {
        transform(node, config) {
          return node.transformChildren(config);
        },
      },
      heading: {
        children: ["inline"],
        attributes: { level: { type: Number, required: true } },
        transform(node, config) {
          const children = node.transformChildren(config);
          const level = Math.min(Math.max(node.attributes.level as number, 2), 4);
          const text = Array.from(node.walk())
            .flatMap((n: Node) =>
              n.type === "text" && typeof n.attributes.content === "string" ? [n.attributes.content] : [],
            )
            .join("");
          return new Tag(`h${level}`, { id: slugifyHeading(text) }, children);
        },
      },
      fence: {
        attributes: { content: { type: String }, language: { type: String } },
        transform(node) {
          const code = String(node.attributes.content ?? "").replace(/\n$/, "");
          const requested = String(node.attributes.language ?? "").toLowerCase();
          const lang = ALIASES[requested] ?? requested;
          const known = (LANGUAGES as readonly string[]).includes(lang);
          const html = hl.codeToHtml(code, {
            lang: known ? lang : "text",
            themes: { light: "github-light-default", dark: "github-dark-default" },
            defaultColor: false,
          });
          return new Tag("CodeBlock", { html, language: known ? lang : undefined }, []);
        },
      },
    },
  };
}

/** Reads one entry from disk. Only slugs that exist are read, so a crafted URL can't point the reader elsewhere. */
async function readEntry(slug: string) {
  if (!(await reader.collections.articles.list()).includes(slug)) return null;
  const entry = await reader.collections.articles.read(slug);
  if (!entry) return null;
  const ast = (await entry.content()).node as unknown as Node;
  const summary: ArticleSummary = {
    slug,
    title: entry.title,
    summary: entry.summary,
    publishedAt: entry.publishedAt ?? "",
    tags: entry.tags.filter(Boolean),
    published: entry.published,
    readingMinutes: readingMinutes(Markdoc.format(ast)),
  };
  return { summary, ast };
}

/** The full article, with its body rendered and code highlighted. */
async function load(slug: string): Promise<Article | null> {
  const read = await readEntry(slug);
  if (!read) return null;
  const body = Markdoc.transform(read.ast, markdocConfig(await getHighlighter()));
  // Round-trip to plain JSON so the result can be cached (Markdoc tags are class instances).
  return { ...read.summary, body: JSON.parse(JSON.stringify(body)) };
}

/** Every article the site can show, newest first. Drafts only under `npm run dev`. */
export function getArticles(): Promise<ArticleSummary[]> {
  return listArticles(freshness());
}

async function listArticles(tick: number): Promise<ArticleSummary[]> {
  "use cache";
  cacheLife("max");
  void tick; // Only part of the cache key.
  // The list only needs front matter and reading time, so bodies aren't rendered or highlighted here.
  const slugs = await reader.collections.articles.list();
  const all = (await Promise.all(slugs.map(readEntry))).flatMap((r) => (r ? [r.summary] : []));
  return all
    .filter((a) => a.published || showDrafts)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Published articles only, whatever the environment. Drives the nav link and the home strip. */
export async function getPublishedArticles(): Promise<ArticleSummary[]> {
  return (await getArticles()).filter((a) => a.published);
}

export function getArticle(slug: string): Promise<Article | null> {
  return readArticle(slug, freshness());
}

async function readArticle(slug: string, tick: number): Promise<Article | null> {
  "use cache";
  cacheLife("max");
  void tick; // Only part of the cache key.
  const article = await load(slug);
  if (!article || (!article.published && !showDrafts)) return null;
  return article;
}
