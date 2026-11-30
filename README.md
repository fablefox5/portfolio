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
src/app/                    Routes: home, /projects, 404, favicon (icon.tsx), Open Graph image
src/components/             UI components, one per design system component
src/content/                Site content as typed data: experience, projects, skills, about
src/lib/                    Small helpers (date formatting, fonts for generated images)
e2e/                        Playwright tests
```

## Editing content

All copy lives in `src/content/`, so changing the site rarely means touching components.

- **Experience and education:** `experience.ts`, newest first. Dates are ISO months (`"2026-10"`) and are formatted for you.
- **Projects:** `projects.ts`, newest first. Every project appears in the /projects archive. Add a `featured` block (one line, up to three tags, a screenshot) to show it on the home page; keep three or four featured.
- **Skills:** `skills.ts` is the single list of skills. Project tags must be names from it, and their dot colors come from its categories.
- **About:** `about.ts` holds the headshot, your line, bio, "Off the clock" and photos. Put images in `public/images/` and strip GPS metadata first.

`npm test` checks the content rules from the design system (tag names, counts, ordering).

## Design system

The design system lives in a Claude artifact ("Andrew Goldstein"): its README, component guidelines and tokens are the reference for everything here. In code:

- Tokens become CSS variables on `:root` / `[data-theme="dark"]` / `[data-theme="light"]`, then Tailwind theme values, so classes read `bg-bg text-ink border-line rounded-lg text-h2`.
- Tailwind's default palette, type scale and breakpoints are turned off. Use token-backed classes only, no arbitrary colors or sizes.
- Breakpoints are `sm` 480px, `md` 720px and `lg` 1024px.
- To update tokens: replace `design-system/tokens.json` with the system's `tokens.json`, run `npm run tokens`, and commit both.

## Deploying

The site is fully static and is set up for [Vercel](https://vercel.com)'s free Hobby plan, which covers personal, non-commercial sites:

1. Sign in to Vercel with GitHub and import this repository. The defaults (Next.js, `npm run build`) are correct.
2. Add an environment variable `NEXT_PUBLIC_SITE_URL` with the site's address (for example `https://andrew-goldstein.vercel.app`) so link previews use absolute URLs.
3. In the project's Analytics tab, enable Web Analytics (no cookies, no consent banner needed).

Every push to `main` then deploys, and every pull request gets a preview URL. A custom domain can be added later under Settings → Domains.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs formatting, lint, type checks, unit tests, the production build and the Playwright tests on every pull request and push to `main`.
