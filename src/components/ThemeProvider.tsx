"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import type { ReactNode } from "react";

/**
 * First visit follows prefers-color-scheme; the visitor's toggle choice is
 * stored and wins afterwards. Applied before first paint, so there's no flash.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemes
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      themes={["dark", "light"]}
      disableTransitionOnChange
    >
      {children}
    </NextThemes>
  );
}
