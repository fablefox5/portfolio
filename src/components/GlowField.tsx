"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient background: a few soft accent-coloured orbs drift slowly behind the
 * page and light up the background dots they pass over, which fade back as the
 * orb moves on. Sits behind all content and never takes pointer events.
 *
 * - Lit dots line up with the CSS dot grid (DotGrid), so the static grid stays
 *   the base layer and still shows without JavaScript.
 * - Reduced motion: one still frame, redrawn only on scroll, resize or theme change.
 * - Pauses while the tab is hidden, caps devicePixelRatio and the frame rate,
 *   and uses fewer orbs on small screens.
 */

type Orb = {
  /** Centre of travel, as a fraction of the viewport. */
  cx: number;
  cy: number;
  /** Travel range, as a fraction of the viewport. */
  ax: number;
  ay: number;
  /** Angular speeds (radians per second) and phases of the two sine terms per axis. */
  sx: [number, number];
  sy: [number, number];
  px: [number, number];
  py: [number, number];
  /** Radius scale. */
  size: number;
};

const ORBS: Orb[] = [
  {
    cx: 0.72,
    cy: 0.3,
    ax: 0.26,
    ay: 0.22,
    sx: [0.051, 0.023],
    sy: [0.043, 0.017],
    px: [0.3, 2.1],
    py: [1.2, 4.0],
    size: 1,
  },
  {
    cx: 0.25,
    cy: 0.7,
    ax: 0.22,
    ay: 0.24,
    sx: [0.037, 0.019],
    sy: [0.047, 0.029],
    px: [2.4, 0.7],
    py: [5.1, 1.9],
    size: 0.85,
  },
  {
    cx: 0.5,
    cy: 0.45,
    ax: 0.38,
    ay: 0.3,
    sx: [0.029, 0.041],
    sy: [0.033, 0.021],
    px: [4.2, 3.3],
    py: [0.4, 2.8],
    size: 0.7,
  },
];

const MAX_DPR = 1.5;
const FRAME_MS = 1000 / 30;
/** Seconds into the motion used for the reduced-motion still frame. */
const STILL_T = 40;
/** Number of alpha steps lit dots are bucketed into, so each step is one fill. */
const ALPHA_STEPS = 10;

type Palette = { accent: string; dark: boolean; grid: number };

function readPalette(): Palette {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const grid = parseFloat(style.getPropertyValue("--space-6")) || 24;
  const accent = style.getPropertyValue("--accent").trim() || "#eb9a5e";
  const theme = root.dataset.theme;
  const dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  return { accent, dark, grid };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return Number.isNaN(n) ? [235, 154, 94] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function GlowField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
    let palette = readPalette();
    let rgb = hexToRgb(palette.accent);
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let t = STILL_T;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** Vertical phase of each CSS dot grid, so lit dots sit exactly on the static ones. */
    const gridRows = () => {
      const half = palette.grid / 2;
      const rows: { top: number; bottom: number; phase: number }[] = [];
      document.querySelectorAll<HTMLElement>(".dot-grid").forEach((el) => {
        const r = el.getBoundingClientRect();
        rows.push({ top: r.top, bottom: r.bottom, phase: r.top + half });
      });
      return rows;
    };

    const draw = (time: number) => {
      const { grid, dark } = palette;
      const [r, g, b] = rgb;
      const small = width < 720;
      const orbs = small ? ORBS.slice(0, 2) : ORBS;
      const base = Math.max(170, Math.min(width, height) * (small ? 0.42 : 0.36));

      ctx.clearRect(0, 0, width, height);

      // Orb positions in viewport pixels.
      const pos = orbs.map((o) => {
        const x =
          o.cx + o.ax * (0.7 * Math.sin(time * o.sx[0] + o.px[0]) + 0.3 * Math.sin(time * o.sx[1] + o.px[1]));
        const y =
          o.cy + o.ay * (0.7 * Math.sin(time * o.sy[0] + o.py[0]) + 0.3 * Math.sin(time * o.sy[1] + o.py[1]));
        return { x: x * width, y: y * height, r: base * o.size };
      });

      // Soft orbs.
      const orbAlpha = dark ? 0.075 : 0.06;
      for (const p of pos) {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, `rgba(${r},${g},${b},${orbAlpha})`);
        grad.addColorStop(0.45, `rgba(${r},${g},${b},${orbAlpha * 0.45})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }

      // Lit dots: brightness falls off smoothly with distance to the nearest orbs.
      const rows = gridRows();
      const topPhase = rows[0]?.phase ?? grid / 2;
      const maxDot = dark ? 0.6 : 0.5;
      const buckets: number[][] = Array.from({ length: ALPHA_STEPS }, () => []);
      const reach = pos.map((p) => p.r * 0.85);

      const x0 = Math.max(0, Math.min(...pos.map((p, i) => p.x - reach[i])));
      const x1 = Math.min(width, Math.max(...pos.map((p, i) => p.x + reach[i])));
      const y0 = Math.max(0, Math.min(...pos.map((p, i) => p.y - reach[i])));
      const y1 = Math.min(height, Math.max(...pos.map((p, i) => p.y + reach[i])));
      const half = grid / 2;
      const firstCol = Math.floor((x0 - half) / grid);

      for (let gy = y0 - grid; gy <= y1 + grid; gy += grid) {
        const region = rows.find((row) => gy >= row.top && gy < row.bottom);
        const phase = region?.phase ?? topPhase;
        const y = phase + Math.round((gy - phase) / grid) * grid;
        if (y < y0 - half || y > y1 + half) continue;
        for (let x = firstCol * grid + half; x <= x1 + half; x += grid) {
          let glow = 0;
          for (let i = 0; i < pos.length; i++) {
            const dx = x - pos[i].x;
            const dy = y - pos[i].y;
            const k = 1 - (dx * dx + dy * dy) / (reach[i] * reach[i]);
            if (k > 0) glow += k * k;
          }
          if (glow < 0.04) continue;
          const step = Math.min(ALPHA_STEPS - 1, Math.floor(Math.min(glow, 1) * ALPHA_STEPS));
          buckets[step].push(x, y);
        }
      }

      for (let s = 0; s < ALPHA_STEPS; s++) {
        const pts = buckets[s];
        if (!pts.length) continue;
        const level = (s + 1) / ALPHA_STEPS;
        const radius = 1 + 0.5 * level;
        ctx.fillStyle = `rgba(${r},${g},${b},${(maxDot * level).toFixed(3)})`;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) {
          ctx.moveTo(pts[i] + radius, pts[i + 1]);
          ctx.arc(pts[i], pts[i + 1], radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      // Clamp the step so a long frame (or a return from a background tab) never jumps.
      t += Math.min(now - last, 100) / 1000;
      last = now;
      draw(t);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduceQuery.matches) {
        draw(STILL_T);
        return;
      }
      if (document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const redrawIfStill = () => {
      if (reduceQuery.matches) draw(STILL_T);
    };

    const onResize = () => {
      resize();
      draw(reduceQuery.matches ? STILL_T : t);
    };

    const onThemeChange = () => {
      palette = readPalette();
      rgb = hexToRgb(palette.accent);
      draw(reduceQuery.matches ? STILL_T : t);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else start();
    };

    resize();
    start();

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    const schemeQuery = matchMedia("(prefers-color-scheme: dark)");
    schemeQuery.addEventListener("change", onThemeChange);
    reduceQuery.addEventListener("change", start);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", redrawIfStill, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      schemeQuery.removeEventListener("change", onThemeChange);
      reduceQuery.removeEventListener("change", start);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", redrawIfStill);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
  );
}
