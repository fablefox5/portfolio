import { ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { Icon } from "./Icon";

const link =
  "inline-flex min-h-11 items-center gap-1 text-label text-ink-muted no-underline hover:text-accent";

export function Footer() {
  const year = 2026;
  return (
    <footer className="mx-auto grid max-w-page gap-4 border-t border-line px-4 pt-8 pb-12 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <span className="text-body font-wordmark tracking-[-0.01em]">{site.name}</span>
        <ul className="m-0 flex list-none flex-wrap gap-x-4 p-0">
          <li>
            <a className={link} href={`mailto:${site.email}`}>
              Email
            </a>
          </li>
          <li>
            <a className={link} href={site.githubUrl} rel="noopener">
              GitHub <Icon icon={ArrowUpRight} className="nudge-arrow" />
            </a>
          </li>
          <li>
            <a className={link} href={site.linkedinUrl} rel="noopener">
              LinkedIn <Icon icon={ArrowUpRight} className="nudge-arrow" />
            </a>
          </li>
          {site.resumeHref && (
            <li>
              <a className={link} href={site.resumeHref}>
                Resume
              </a>
            </li>
          )}
        </ul>
      </div>
      <p className="m-0 max-w-prose text-body-sm text-ink-muted">
        {site.colophon} © {year} {site.name}
      </p>
    </footer>
  );
}
