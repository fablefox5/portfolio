"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { iconButtonClass } from "./button-styles";

const subscribe = () => () => {};

/** Icon-only theme switch. Crossfades the page with the View Transitions API where supported. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known on the client; render the dark state on the server.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const mode = mounted && resolvedTheme === "light" ? "light" : "dark";
  const next = mode === "dark" ? "light" : "dark";

  function toggle() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      setTheme(next);
      return;
    }
    // Marks this transition as a theme switch, so CSS crossfades the whole page for it only.
    const root = document.documentElement;
    root.dataset.themeSwitching = "";
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)));
    transition.finished.finally(() => delete root.dataset.themeSwitching);
  }

  const icon = "col-start-1 row-start-1 transition-[opacity,rotate,scale] duration-base ease-out";
  return (
    <button
      type="button"
      className={iconButtonClass}
      onClick={toggle}
      aria-label={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span className="grid">
        <Sun
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`${icon} ${mode === "dark" ? "" : "scale-80 -rotate-45 opacity-0"}`}
        />
        <Moon
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`${icon} ${mode === "light" ? "" : "scale-80 rotate-45 opacity-0"}`}
        />
      </span>
    </button>
  );
}
