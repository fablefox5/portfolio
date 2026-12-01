import { skillGroups } from "@/content/skills";
import { Tag } from "./Tag";

/** Core skills only: one panel with a row per category. Static. */
export function Skills() {
  return (
    <dl data-stagger="" className="m-0 grid max-w-panel rounded-lg border border-line bg-surface-raised">
      {skillGroups.map((g) => (
        <div
          key={g.label}
          className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-[136px_minmax(0,1fr)] md:items-center md:gap-6 md:px-6 [&+&]:border-t [&+&]:border-line"
        >
          <dt className="text-body-sm font-semibold text-ink">{g.label}</dt>
          <dd className="m-0">
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
              {g.skills.map((s) => (
                <li key={s} className="flex">
                  <Tag size="body-sm">{s}</Tag>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
