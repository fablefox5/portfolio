import { ArrowUpRight, Download } from "lucide-react";
import { site } from "@/content/site";
import { Button } from "./Button";
import { Icon } from "./Icon";

/** The first screen: role line, name, one sentence, two actions and profile links. */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-name" className="hero-in grid gap-6 py-16 md:py-24">
      <p className="m-0 font-mono text-eyebrow text-accent uppercase">
        {site.role} · {site.location}
      </p>
      <h1 id="hero-name" className="m-0 text-display-mobile opsz-32 md:text-display">
        {site.name}
      </h1>
      <p className="m-0 max-w-prose text-body-lg-mobile text-ink-muted md:text-body-lg">{site.lede}</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="primary" href="#contact">
          Get in touch
        </Button>
        {site.resumeHref && (
          <Button href={site.resumeHref}>
            <Icon icon={Download} className="nudge-down" />
            Resume
          </Button>
        )}
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
        {[
          { label: "GitHub", href: site.githubUrl },
          { label: "LinkedIn", href: site.linkedinUrl },
        ].map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              rel="noopener"
              className="inline-flex min-h-11 items-center gap-1 text-label text-ink-muted no-underline hover:text-ink"
            >
              {l.label}
              <Icon icon={ArrowUpRight} className="nudge-arrow" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
