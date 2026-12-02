import type { ReactNode } from "react";
import { getPublishedArticles } from "@/lib/articles";
import "../app/globals.css";
import { ConsoleGreeting } from "./ConsoleGreeting";
import { DotGrid } from "./DotGrid";
import { Footer } from "./Footer";
import { NavigationMarker } from "./NavigationMarker";
import { SiteHeader } from "./SiteHeader";
import { ThemeProvider } from "./ThemeProvider";

/** Everything around a page: theme, skip link, header, footer and the background dots. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const hasArticles = (await getPublishedArticles()).length > 0;
  return (
    <ThemeProvider>
      <a
        href="#main"
        className="absolute -top-25 left-4 z-(--z-menu) rounded-md bg-accent px-4 py-2 text-label text-on-accent no-underline focus:top-2 focus:text-on-accent"
      >
        Skip to content
      </a>
      <div className="relative min-h-screen overflow-x-clip">
        <DotGrid position="top" />
        <SiteHeader showArticles={hasArticles} />
        <div className="relative z-1">{children}</div>
        <div className="relative z-1">
          <Footer />
        </div>
        <DotGrid position="bottom" />
      </div>
      <ConsoleGreeting />
      <NavigationMarker />
    </ThemeProvider>
  );
}
