export type ButtonVariant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent px-5 text-label no-underline transition-[background-color,border-color,color,scale] duration-fast ease-out active:scale-98 motion-reduce:active:scale-100";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover hover:text-on-accent",
  secondary:
    "border-line-strong bg-transparent text-ink hover:border-ink-muted hover:bg-surface-raised hover:text-ink",
  ghost: "bg-transparent px-3 text-ink-muted hover:bg-surface hover:text-ink",
};

export function buttonClass(variant: ButtonVariant = "secondary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

export const iconButtonClass =
  "inline-grid size-11 cursor-pointer place-items-center rounded-md border border-line-strong bg-transparent text-ink transition-[background-color,border-color] duration-fast ease-out hover:border-ink-muted hover:bg-surface-raised";
