const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-10" → "Oct 2026" */
export function formatMonth(iso: string): string {
  const [year, month] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

/**
 * A date range in the site's style, with an en dash:
 * "Oct 2026 – Present", "Jan – Jul 2026", "Nov 2025 – Feb 2026".
 */
export function formatRange(start: string, end?: string): string {
  if (!end) return `${formatMonth(start)} – Present`;
  const [sy] = start.split("-");
  const [ey] = end.split("-");
  if (sy === ey) return `${formatMonth(start).split(" ")[0]} – ${formatMonth(end)}`;
  return `${formatMonth(start)} – ${formatMonth(end)}`;
}
