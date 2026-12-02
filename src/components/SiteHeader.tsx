"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";
import { buttonClass, iconButtonClass } from "./button-styles";
import { ThemeToggle } from "./ThemeToggle";
import { useActiveSection } from "./useActiveSection";

const navLink =
  "relative inline-flex min-h-11 items-center rounded-md px-3 text-label text-ink-muted no-underline transition-colors duration-fast ease-out hover:text-ink aria-[current]:text-accent " +
  "after:absolute after:inset-x-3 after:bottom-2 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform after:duration-base after:ease-out after:content-[''] aria-[current]:after:scale-x-100";

const sheetLink =
  "flex min-h-11 items-center rounded-md px-4 text-label text-ink no-underline hover:bg-surface hover:text-ink aria-[current]:bg-accent-soft aria-[current]:text-accent";

/** The sticky top bar: wordmark, section links (plus Articles once published), Resume, theme toggle and (below md) a menu. */
export function SiteHeader({ showArticles }: { showArticles: boolean }) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const items = nav.filter((n) => n.id !== "articles" || showArticles);
  const active = useActiveSection(
    items.filter((n) => !n.page).map((n) => n.id),
    onHome,
  );
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu when the route changes (routes stay mounted between navigations).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  const links = items.map((n) => {
    if (n.page) {
      const current = pathname === `/${n.id}` || pathname.startsWith(`/${n.id}/`);
      return { ...n, href: `/${n.id}`, current: current ? ("page" as const) : undefined };
    }
    const current = onHome ? active === n.id : pathname.startsWith(`/${n.id}`);
    return {
      ...n,
      href: onHome ? `#${n.id}` : `/#${n.id}`,
      current: current ? ((onHome ? "location" : "page") as "location" | "page") : undefined,
    };
  });

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={`sticky top-0 z-(--z-header) border-b bg-bg transition-[border-color,box-shadow] duration-base ease-out ${
        scrolled ? "border-line shadow-sm" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-(--nav-height) max-w-page items-center justify-between gap-4 px-4 md:px-8">
        <Link
          href={onHome ? "#top" : "/"}
          className="text-body font-wordmark tracking-[-0.01em] text-ink no-underline hover:text-ink"
        >
          {site.name}
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="m-0 flex list-none gap-1 p-0">
            {links.map((l) => (
              <li key={l.id}>
                <Link href={l.href} aria-current={l.current} className={navLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          {site.resumeHref && (
            <Link href={site.resumeHref} className={buttonClass("secondary", "hidden px-4 sm:inline-flex")}>
              Resume
            </Link>
          )}
          <ThemeToggle />
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              className={`${iconButtonClass} md:hidden`}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? (
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={1.75} aria-hidden="true" />
              )}
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 top-(--nav-height) z-(--z-menu) bg-overlay data-[state=closed]:animate-[fade_var(--duration-fast)_var(--ease-in-out)_reverse_both] data-[state=open]:animate-[fade_var(--duration-base)_var(--ease-out)] md:hidden" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-x-4 top-[calc(var(--nav-height)+var(--space-2))] z-(--z-menu) rounded-lg border border-line bg-surface-raised p-2 shadow-md data-[state=closed]:animate-[enter_var(--duration-fast)_var(--ease-in-out)_reverse_both] data-[state=open]:animate-[enter_var(--duration-base)_var(--ease-out)] md:hidden"
              >
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <nav aria-label="Main">
                  <ul className="m-0 list-none p-0">
                    {links.map((l) => (
                      <li key={l.id}>
                        <Link
                          href={l.href}
                          aria-current={l.current}
                          className={sheetLink}
                          onClick={() => setOpen(false)}
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                    {site.resumeHref && (
                      <li>
                        <Link href={site.resumeHref} className={sheetLink} onClick={() => setOpen(false)}>
                          Resume
                        </Link>
                      </li>
                    )}
                  </ul>
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
