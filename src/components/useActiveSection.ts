"use client";

import { useEffect, useState } from "react";

/**
 * The id of the section in view, from scroll position. A section is active
 * while it crosses a line 40% down the viewport; none while the hero is in view.
 * At the very bottom of the page the last section wins.
 */
export function useActiveSection(ids: string[], enabled = true): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!enabled) return;
    const sectionIds = key.split(",");
    const visible = new Set<string>();
    const update = () => {
      const atBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) return setActive(sectionIds[sectionIds.length - 1]);
      setActive(sectionIds.find((id) => visible.has(id)) ?? null);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        update();
      },
      // A one-pixel band 40% from the top of the viewport.
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [key, enabled]);

  return active;
}
