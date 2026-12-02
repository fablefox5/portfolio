import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page's content so route changes fade the old page out quickly and ease the new
 * one in (see "Page transitions" in globals.css). Put it in each page, not a layout:
 * layouts stay mounted between navigations, so they never enter or exit. Only navigations
 * animate (default="none"); with reduced motion, pages swap instantly.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
