import { collection, config, fields } from "@keystatic/core";

/**
 * The article editor at /keystatic.
 *
 * - `npm run dev`: edits save straight to files in content/articles/ (local mode).
 * - Deployed: edits are committed to GitHub (GitHub mode), which redeploys the site.
 *
 * Set NEXT_PUBLIC_KEYSTATIC_STORAGE=github in .env.local to try GitHub mode locally
 * (that's also how the one-time GitHub App setup is done; see README).
 */
const storageMode =
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE ?? (process.env.NODE_ENV === "development" ? "local" : "github");

export const usesGitHub = storageMode === "github";

export default config({
  storage: usesGitHub
    ? { kind: "github", repo: { owner: "fablefox5", name: "portfolio" } }
    : { kind: "local" },
  ui: {
    brand: { name: "Andrew Goldstein" },
  },
  collections: {
    articles: collection({
      label: "Articles",
      slugField: "title",
      path: "content/articles/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "publishedAt"],
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: { isRequired: true } },
          slug: { label: "URL", description: "The address of the article: /articles/<this>." },
        }),
        published: fields.checkbox({
          label: "Published",
          description: "Leave unchecked while drafting. Only published articles appear on the site.",
          defaultValue: false,
        }),
        publishedAt: fields.date({
          label: "Date",
          description: "Shown on the article and used to order the list, newest first.",
          defaultValue: { kind: "today" },
          validation: { isRequired: true },
        }),
        summary: fields.text({
          label: "Summary",
          description: "One or two sentences for the article list and link previews.",
          multiline: true,
          validation: { isRequired: true, length: { max: 200 } },
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          description: "Up to three. Names from the Skills list get their color dot.",
          itemLabel: (props) => props.value,
          validation: { length: { max: 3 } },
        }),
        content: fields.markdoc({
          label: "Content",
          extension: "md",
          options: {
            image: {
              directory: "public/images/articles",
              publicPath: "/images/articles/",
            },
          },
        }),
      },
    }),
  },
});
