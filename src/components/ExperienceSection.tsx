"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useState } from "react";
import type { Degree, Job } from "@/content/experience";
import { formatMonth, formatRange } from "@/lib/dates";

type Tab = "work" | "education";

function Row({
  date,
  dateTime,
  title,
  meta,
  points,
}: {
  date: string;
  dateTime: string;
  title: string;
  meta?: string;
  points?: string[];
}) {
  return (
    <li className="grid grid-cols-1 gap-x-6 gap-y-1 border-t border-line py-5 last:border-b md:grid-cols-[136px_minmax(0,1fr)]">
      <time
        dateTime={dateTime}
        className="text-caption whitespace-nowrap text-ink-muted tabular-nums md:pt-[3px]"
      >
        {date}
      </time>
      <div>
        <h3 className="m-0 text-title-sm text-ink">{title}</h3>
        {meta && <p className="m-0 text-body-sm text-ink-muted">{meta}</p>}
        {points && points.length > 0 && (
          <ul className="mt-2 mb-0 grid list-disc gap-1 pl-[1.1em] text-ink-muted marker:text-line-strong">
            {points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

/**
 * One list at a time, switched by a two-option control (Work by default).
 * Both lists are in the HTML; the unselected one is hidden.
 */
export function ExperienceSection({ work, education }: { work: Job[]; education: Degree[] }) {
  const [tab, setTab] = useState<Tab>("work");
  const [moved, setMoved] = useState(false);

  const panel = (from: "left" | "right") =>
    `max-w-panel data-[state=inactive]:hidden ${
      moved
        ? from === "right"
          ? "animate-[from-right_var(--duration-slow)_var(--ease-out)]"
          : "animate-[from-left_var(--duration-slow)_var(--ease-out)]"
        : ""
    }`;
  const tabClass =
    "relative z-1 min-h-11 cursor-pointer rounded-sm border-0 bg-transparent px-6 text-label text-ink-muted transition-colors duration-base ease-out hover:text-ink data-[state=active]:text-ink";

  return (
    <Tabs.Root
      value={tab}
      onValueChange={(v) => {
        setTab(v as Tab);
        setMoved(true);
      }}
      activationMode="automatic"
    >
      <Tabs.List
        aria-label="Experience"
        className="relative mb-6 inline-grid grid-cols-2 rounded-md border border-line bg-surface p-1"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-1 left-1 w-[calc(50%-var(--space-1))] rounded-sm border border-line-strong bg-surface-raised shadow-sm transition-transform duration-base ease-in-out ${
            tab === "education" ? "translate-x-full" : ""
          }`}
        />
        <Tabs.Trigger value="work" className={tabClass}>
          Work
        </Tabs.Trigger>
        <Tabs.Trigger value="education" className={tabClass}>
          Education
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="work" forceMount className={panel("left")}>
        <ol className="m-0 grid list-none p-0">
          {work.map((j) => (
            <Row
              key={`${j.org}-${j.start}`}
              date={formatRange(j.start, j.end)}
              dateTime={j.start}
              title={`${j.title} · ${j.org}`}
              meta={
                [j.via && `Contract via ${j.via}`, j.location, j.workStyle].filter(Boolean).join(" · ") ||
                undefined
              }
              points={j.points}
            />
          ))}
        </ol>
      </Tabs.Content>
      <Tabs.Content value="education" forceMount className={panel("right")}>
        <ol className="m-0 grid list-none p-0">
          {education.map((d) => (
            <Row
              key={d.school}
              date={formatMonth(d.end)}
              dateTime={d.end}
              title={`${d.degree} · ${d.school}`}
              meta={d.honors}
            />
          ))}
        </ol>
      </Tabs.Content>
    </Tabs.Root>
  );
}
