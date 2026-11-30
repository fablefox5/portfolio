import type { ReactNode } from "react";

/** The heading that opens each home-page section: one or two words, nothing else. */
export function SectionHeader({ id, title, action }: { id: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h2 id={id} className="m-0 text-h2-mobile opsz-28 md:text-h2">
        {title}
      </h2>
      {action}
    </div>
  );
}
