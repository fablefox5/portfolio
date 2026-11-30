import { categoryOf, type Category } from "@/content/skills";

const dot: Record<Category, string> = {
  lang: "before:bg-cat-lang",
  front: "before:bg-cat-front",
  back: "before:bg-cat-back",
  test: "before:bg-cat-test",
  ai: "before:bg-cat-ai",
};

const base =
  "inline-flex items-center gap-1 whitespace-nowrap font-mono before:size-1.5 before:flex-none before:rounded-full before:content-['']";

/** A technology label: a category dot, then the name. Not interactive. */
export function Tag({
  children,
  tone,
  size = "tag",
}: {
  children: string;
  tone?: "success";
  size?: "tag" | "body-sm";
}) {
  const category = categoryOf(children);
  const color =
    tone === "success"
      ? "text-success before:bg-success"
      : `${size === "tag" ? "text-ink-muted" : "text-ink"} ${category ? dot[category] : "before:bg-line-strong"}`;
  const text = size === "tag" ? "text-tag" : "gap-2 text-body-sm";
  return <span className={`${base} ${text} ${color}`}>{children}</span>;
}

/** A row of tags as a list. Only names from the Skills list become tags. */
export function TagList({ tags, className = "" }: { tags: string[]; className?: string }) {
  return (
    <ul className={`m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 ${className}`}>
      {tags.map((t) => (
        <li key={t} className="flex">
          <Tag>{t}</Tag>
        </li>
      ))}
    </ul>
  );
}
