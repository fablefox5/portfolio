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
  colophon: "Built with Next.js and Tailwind CSS.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export type NavLink = { label: string; id: string };

export const nav: NavLink[] = [
  { label: "Experience", id: "experience" },
  { label: "Projects", id: "projects" },
  { label: "Skills", id: "skills" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];
