import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Editor",
  robots: { index: false, follow: false },
};

/** The article editor has its own look, so none of the site's chrome or styles load here. */
export default function KeystaticLayout({ children }: { children: ReactNode }) {
  return children;
}
