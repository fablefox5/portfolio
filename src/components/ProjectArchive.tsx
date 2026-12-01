"use client";

import { Code, ExternalLink, Play } from "lucide-react";
import { useState } from "react";
import { projectTypes, type Project, type ProjectType } from "@/content/projects";
import { Icon } from "./Icon";

const filterLabels: Record<ProjectType, string> = {
  "Web app": "Web apps",
  Game: "Games",
  Tool: "Tools",
  Testing: "Testing",
};

const chip =
  "min-h-11 cursor-pointer rounded-md border border-line-strong bg-transparent px-3 text-body-sm text-ink-muted transition-[color,border-color] duration-fast ease-out hover:border-ink-muted hover:text-ink aria-pressed:border-transparent aria-pressed:bg-accent-soft aria-pressed:text-accent";

const rowLink =
  "-my-[11px] inline-flex min-h-11 items-center gap-1 text-body-sm font-label text-ink-muted no-underline hover:text-accent";

/** Every project in one table, newest first, filterable by type. Rows are static. */
export function ProjectArchive({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectType | "All">("All");
  const shown = projects.filter((p) => filter === "All" || p.type === filter);
  const options: (ProjectType | "All")[] = ["All", ...projectTypes];

  return (
    <>
      <div role="group" aria-label="Filter by type" className="mb-4 flex flex-wrap gap-2">
        {options.map((o) => {
          const count = projects.filter((p) => o === "All" || p.type === o).length;
          return (
            <button
              key={o}
              type="button"
              className={chip}
              aria-pressed={filter === o}
              onClick={() => setFilter(o)}
            >
              {o === "All" ? "All" : filterLabels[o]} <span className="tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {`${shown.length} projects shown`}
      </p>
      <table className="w-full border-collapse text-ui">
        <caption className="sr-only">All projects, newest first</caption>
        <thead>
          <tr className="[&>th]:border-b [&>th]:border-line-strong [&>th]:py-3 [&>th]:pr-3 [&>th]:text-left [&>th]:text-caption [&>th]:font-semibold [&>th]:text-ink">
            <th scope="col">Year</th>
            <th scope="col">Project</th>
            <th scope="col" className="max-md:hidden">
              Type
            </th>
            <th scope="col" className="max-md:hidden">
              Built with
            </th>
            <th scope="col">Link</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((p) => (
            <tr
              key={p.slug}
              className="animate-[fade_var(--duration-base)_var(--ease-out)] [&>td]:border-b [&>td]:border-line [&>td]:py-4 [&>td]:pr-3 [&>td]:align-top [&>td]:text-ink-muted"
            >
              <td className="w-[4.5em] tabular-nums">{p.year}</td>
              <td className="font-semibold text-ink!">
                {p.title}
                <small className="block text-body-sm font-normal text-ink-muted md:hidden">
                  {[p.type, p.builtWith.join(", ")].filter(Boolean).join(" · ")}
                </small>
              </td>
              <td className="max-md:hidden">{p.type}</td>
              <td className="max-md:hidden">{p.builtWith.join(", ")}</td>
              <td>
                <div className="flex flex-wrap gap-x-3">
                  {p.repoUrl && (
                    <a className={rowLink} href={p.repoUrl} rel="noopener">
                      <Icon icon={Code} />
                      <span className="sr-only">{p.title} </span>Code
                    </a>
                  )}
                  {p.demoUrl && (
                    <a className={rowLink} href={p.demoUrl} rel="noopener">
                      <Icon icon={p.type === "Game" ? Play : ExternalLink} />
                      <span className="sr-only">{p.title} </span>
                      {p.type === "Game" ? "Play" : "Demo"}
                    </a>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
