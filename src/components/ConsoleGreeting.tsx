"use client";

import { useEffect } from "react";
import { site } from "@/content/site";

let greeted = false;

/** One short styled message for engineers who open DevTools. Nothing else is logged in production. */
export function ConsoleGreeting() {
  useEffect(() => {
    if (greeted) return;
    greeted = true;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    console.log(
      `%cHi, I'm ${site.name.split(" ")[0]}.\n%cThanks for looking under the hood. The code is on GitHub:\n${site.githubUrl}portfolio`,
      `color: ${accent}; font-weight: 600; font-size: 14px;`,
      `color: ${accent};`,
    );
  }, []);
  return null;
}
