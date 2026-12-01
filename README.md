# Andrew Goldstein · Portfolio

My personal portfolio site: experience, selected projects, skills and contact, built to be quick to scan and accessible in both themes.

Built with Next.js (App Router), TypeScript and Tailwind CSS v4, from my own design system.

## Getting started

Requires Node.js 22.12 or newer (see `.nvmrc`).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Command             | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                      |
| `npm run build`     | Production build (all pages are prerendered)              |
| `npm start`         | Serve the production build                                |
| `npm run lint`      | ESLint (Next.js core web vitals + TypeScript rules)       |
| `npm run typecheck` | Generate route types and run `tsc`                        |
| `npm run format`    | Format with Prettier (sorts Tailwind classes)             |
| `npm test`          | Unit and component tests (Vitest + Testing Library)       |
| `npm run test:e2e`  | End-to-end and accessibility tests (Playwright + axe)     |
| `npm run tokens`    | Regenerate `src/styles/tokens.css` from the design tokens |

The first time you run the end-to-end tests, install a browser with `npx playwright install chromium`. They build on `npm run build`, so build first.

## Project structure

```
design-system/tokens.json   Design tokens, copied from the design system (source of truth)
scripts/build-tokens.mjs    Turns tokens.json into CSS variables
src/styles/tokens.css       Generated CSS variables, per theme (don't edit by hand)
src/app/(site)/             Pages with the site header and footer: home, /projects, /articles
src/app/keystatic/          The article editor (/keystatic) and its API (src/app/api/keystatic/)
src/app/                    Root layout, 404, favicon (icon.tsx), Open Graph image
content/articles/           Articles, one Markdown file each (written with the editor)
keystatic.config.ts         The editor's fields and where it saves
src/components/             UI components, one per design system component
src/content/                Site content as typed data: experience, projects, skills, about
src/lib/                    Helpers: loading articles, dates, fonts for generated images
e2e/                        Playwright tests
```

## Editing content

All copy lives in `src/content/`, so changing the site rarely means touching components.

- **Experience and education:** `experience.ts`, newest first. Dates are ISO months (`"2026-10"`) and are formatted for you.
- **Projects:** `projects.ts`, newest first. Every project appears in the /projects archive. Add a `featured` block (one line, up to three tags, a screenshot) to show it on the home page; keep three or four featured.
- **Skills:** `skills.ts` is the single list of skills. Project tags must be names from it, and their dot colors come from its categories.
- **About:** `about.ts` holds the headshot, your line, bio, "Off the clock" and photos. Put images in `public/images/` and strip GPS metadata first.

`npm test` checks the content rules from the design system (tag names, counts, ordering).

## Writing articles

Articles are Markdown files in `content/articles/`, written in a visual editor at `/keystatic` (Keystatic). The Articles page, the nav link and every article page stay hidden until at least one article is published.

**Locally** (no setup needed):

1. `npm run dev`, then open http://localhost:3000/keystatic.
2. Under Articles, click **Add**. Write the title, summary, up to three tags and the body (headings, lists, links, images, code blocks with a language for highlighting). Leave **Published** unchecked while drafting.
3. **Save** writes the file. Drafts are visible only under `npm run dev`, at http://localhost:3000/articles, marked Draft.
4. To publish, check **Published**, save, then commit and push the file (and any images in `public/images/articles/`).

**On the live site**, once the GitHub setup below is done: open `https://<your site>/keystatic`, sign in with GitHub, write and save. Each save is a commit to `main`, and Vercel redeploys in a minute or two. Checking **Published** and saving is all it takes to publish.

Reading time, the article list (newest first) and code highlighting (light and dark) are worked out at build time. The home page has a "Latest writing" strip ready; turn it on with `showLatestWriting` in `src/content/site.ts`.

### One-time setup: editing on the live site

The deployed editor saves through a GitHub App that you own. Keystatic creates it for you:

1. Create `.env.local` with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`, run `npm run dev`, and open http://127.0.0.1:3000/keystatic.
2. Click **Create GitHub App**, give it a name (for example "Andrew portfolio editor") and confirm on GitHub. Keystatic writes four variables into a `.env` file: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
3. When asked, install the app on the `fablefox5/portfolio` repository only.
4. In Vercel → Settings → Environment Variables, add those four variables (Production and Preview), then redeploy.
5. In GitHub → Settings → Developer settings → GitHub Apps → your app, add a callback URL for the live site: `https://<your site>/api/keystatic/github/oauth/callback`. Add one per domain you'll edit from.
6. Remove `NEXT_PUBLIC_KEYSTATIC_STORAGE` from `.env.local` to go back to local files for `npm run dev`.

Keep `.env` private: it's ignored by git. Only people with write access to the repository can sign in to the editor.

## Design system

The design system lives in a Claude artifact ("Andrew Goldstein"): its README, component guidelines and tokens are the reference for everything here. In code:

- Tokens become CSS variables on `:root` / `[data-theme="dark"]` / `[data-theme="light"]`, then Tailwind theme values, so classes read `bg-bg text-ink border-line rounded-lg text-h2`.
- Tailwind's default palette, type scale and breakpoints are turned off. Use token-backed classes only, no arbitrary colors or sizes.
- Breakpoints are `sm` 480px, `md` 720px and `lg` 1024px.
- To update tokens: replace `design-system/tokens.json` with the system's `tokens.json`, run `npm run tokens`, and commit both.

## Deploying

Every page is prerendered (only the article editor's API runs on the server). The site is set up for [Vercel](https://vercel.com)'s free Hobby plan, which covers personal, non-commercial sites:

1. Sign in to Vercel with GitHub and import this repository. The defaults (Next.js, `npm run build`) are correct.
2. Add an environment variable `NEXT_PUBLIC_SITE_URL` with the site's address (for example `https://andrew-goldstein.vercel.app`) so link previews use absolute URLs. For the article editor, also add the four Keystatic variables (see [One-time setup](#one-time-setup-editing-on-the-live-site)).
3. In the project's Analytics tab, enable Web Analytics (no cookies, no consent banner needed).

Every push to `main` then deploys, and every pull request gets a preview URL. A custom domain can be added later under Settings → Domains.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs formatting, lint, type checks, unit tests, the production build and the Playwright tests on every pull request and push to `main`.
