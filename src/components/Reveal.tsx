"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ElementType } from "react";

/** Longest reveal: the slowest duration (280ms) plus the last stagger delay (240ms), with margin. */
const REVEAL_MS = 700;

type Props<T extends ElementType> = { as?: T } & ComponentPropsWithoutRef<T>;

/**
 * Fades each child in and up 8px the first time the element enters view, once.
 * Put data-stagger on a child list to stagger its items 60ms apart.
 * Content stays visible without JavaScript and with reduced motion (see globals.css).
 */
export function Reveal<T extends ElementType = "div">({ as, ...rest }: Props<T>) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pages stay mounted (hidden) between navigations, and CSS animations restart when an
  // element is shown again. Once the reveal has finished, mark it played so it doesn't.
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setPlayed(true), REVEAL_MS);
    return () => clearTimeout(t);
  }, [inView]);

  return (
    <Tag
      ref={ref}
      data-reveal=""
      data-in={inView ? "" : undefined}
      data-played={played ? "" : undefined}
      {...rest}
    />
  );
}
