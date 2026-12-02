export const site = {
  name: "Andrew Goldstein",
  role: "Software Engineer",
  location: "Tampa Bay, FL",
  lede: "I build React and TypeScript web apps, Playwright test suites and LLM-powered tools.",
  email: "amgoldstein5@gmail.com",
  githubUrl: "https://github.com/fablefox5/",
  linkedinUrl: "https://www.linkedin.com/in/andrew-goldstein5/",
  /** The /resume page and its PDF arrive in a later change; Resume links stay hidden until then. */
  resumeHref: null as string | null,
  /** The "Latest writing" strip on the home page. Off for now; it also needs a published article. */
  showLatestWriting: false as boolean,
  colophon: "Built with Next.js and Tailwind CSS.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

/** A home-page section (`#id`), or with `page`, a page of its own (`/id`). */
export type NavLink = { label: string; id: string; page?: boolean };

export const nav: NavLink[] = [
  { label: "Experience", id: "experience" },
  { label: "Projects", id: "projects" },
  // Only shown once at least one article is published (see SiteChrome).
  { label: "Articles", id: "articles", page: true },
  { label: "Skills", id: "skills" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];
