<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## This project

- UI follows the design system ("Andrew Goldstein" artifact). Read its README and the relevant component guidelines before building UI, and check the motion and accessibility rules.
- Style with token-backed Tailwind classes only (`bg-surface`, `text-ink-muted`, `text-title-sm`, `md:`). No arbitrary colors, no Tailwind default palette.
- Content lives in `src/content/`; `skills.ts` is the single source for technology tags.
- Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:e2e` before opening a PR.
- Articles are Markdown in `content/articles/`, edited with Keystatic (`keystatic.config.ts`, `/keystatic`). Articles and the Articles nav link stay hidden until one is published.
