"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Marks <html data-navigated> after the first route change. From then on the page
 * transition is the only entrance animation, so the hero's load-in doesn't replay
 * each time the visitor comes back to the home page (see globals.css).
 */
export function NavigationMarker() {
  const pathname = usePathname();
  const first = useRef(pathname);
  useEffect(() => {
    if (pathname !== first.current) document.documentElement.dataset.navigated = "";
  }, [pathname]);
  return null;
}
