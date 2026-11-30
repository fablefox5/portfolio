/** The faded background dot grid: behind the top right of the page and, faintly, the bottom left. */
export function DotGrid({ position }: { position: "top" | "bottom" }) {
  return (
    <div
      aria-hidden="true"
      className={`dot-grid pointer-events-none absolute inset-x-0 z-0 ${
        position === "top" ? "dot-grid-top top-0 h-[880px]" : "dot-grid-bottom bottom-0 h-[640px]"
      }`}
    />
  );
}
