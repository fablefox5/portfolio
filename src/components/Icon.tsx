import type { LucideIcon, LucideProps } from "lucide-react";

/** Lucide icons at the system's sizes: 18px in buttons and links, 20px standalone, stroke 1.75. */
export function Icon({
  icon: I,
  size = 18,
  className,
  ...rest
}: { icon: LucideIcon; size?: 18 | 20 } & Omit<LucideProps, "size">) {
  return (
    <I
      size={size}
      strokeWidth={1.75}
      aria-hidden="true"
      className={`flex-none ${className ?? ""}`}
      {...rest}
    />
  );
}
