import { Code } from "lucide-react";
import Image from "next/image";
import type { Project } from "@/content/projects";
import { Icon } from "./Icon";
import { Tag, TagList } from "./Tag";

const linkButton =
  "inline-flex min-h-11 items-center gap-1 rounded-md border border-line-strong px-3 text-body-sm font-label text-ink no-underline transition-[background-color,border-color] duration-fast ease-out hover:border-ink-muted hover:bg-surface hover:text-ink";

/** One featured project: screenshot, title, one line, tags and links. The card itself is static. */
export function ProjectCard({
  project,
}: {
  project: Project & { featured: NonNullable<Project["featured"]> };
}) {
  const { title, repoUrl, demoUrl, featured } = project;
  const href = demoUrl ?? repoUrl;
  return (
    <article className="grid grid-cols-1 gap-4 rounded-lg border border-line bg-surface-raised p-4 shadow-sm md:grid-cols-[160px_minmax(0,1fr)]">
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden rounded-md border border-line bg-surface md:aspect-auto md:min-h-42">
        {featured.image ? (
          <Image
            src={featured.image.src}
            alt={featured.image.alt}
            fill
            sizes="(min-width: 720px) 160px, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="font-mono text-tag text-ink-muted" aria-hidden="true">
            screenshot
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-2 pt-1 pr-1">
        <h3 className="m-0 truncate text-title-sm">
          {href ? (
            <a
              href={href}
              rel="noopener"
              className="text-ink underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-fast ease-out hover:text-accent hover:decoration-current"
            >
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        <p className="m-0 min-h-11 text-ui text-ink-muted">{featured.description}</p>
        <TagList tags={featured.tags} className="mt-1" />
        <div className="mt-auto flex min-h-11 items-center justify-between gap-2">
          {demoUrl ? <Tag tone="success">Live demo</Tag> : <span />}
          <div className="flex gap-2">
            {repoUrl && (
              <a href={repoUrl} rel="noopener" className={linkButton}>
                <Icon icon={Code} />
                <span className="sr-only">{title} </span>Code
              </a>
            )}
            {demoUrl && (
              <a href={demoUrl} rel="noopener" className={linkButton}>
                <span className="sr-only">{title} </span>Demo
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
