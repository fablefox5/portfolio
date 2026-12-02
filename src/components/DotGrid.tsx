"use client";

import { useEffect, useRef } from "react";

/**
 * The faded background dot grid: behind the top right of the page and, faintly,
 * the bottom left. The CSS mask (globals.css) fades it out at the edges.
 *
 * With JavaScript and WebGL, a small shader redraws the same grid inside the
 * same mask and adds slow lava-lamp blobs that rise, fall and merge: dots inside
 * a blob grow and turn the accent colour, over a faint glow of the blob itself.
 * Because the canvas sits inside the masked element, everything fades out exactly
 * where the dots do. Reduced motion, no WebGL or no JavaScript keep the plain
 * CSS dots.
 */

type Position = "top" | "bottom";

/** Where each grid's mask is centred (fractions of the element), matching globals.css. */
const MASK_CENTRE: Record<Position, [number, number]> = { top: [0.82, 0.28], bottom: [0.12, 0.85] };

/**
 * Lava-lamp blobs. Each one bobs up and down through the dotted area with a slow
 * sideways sway and gently swells and shrinks; where two meet they merge into
 * one shape (metaballs). Ranges are fractions of the element, speeds in rad/s.
 */
type Blob = {
  ax: number;
  ay: number;
  sx: number;
  sy: number;
  px: number;
  py: number;
  /** Size relative to the base radius. */
  size: number;
  /** Swell speed (rad/s) and phase. */
  ss: number;
  ps: number;
};

const BLOBS: Record<Position, Blob[]> = {
  top: [
    { ax: 0.16, ay: 0.38, sx: 0.09, sy: 0.13, px: 0.3, py: 1.2, size: 1.15, ss: 0.21, ps: 0.0 },
    { ax: 0.22, ay: 0.34, sx: 0.07, sy: 0.17, px: 2.6, py: 4.1, size: 0.85, ss: 0.17, ps: 1.7 },
    { ax: 0.2, ay: 0.4, sx: 0.11, sy: 0.11, px: 4.4, py: 2.6, size: 1.0, ss: 0.23, ps: 3.1 },
    { ax: 0.25, ay: 0.32, sx: 0.05, sy: 0.15, px: 1.4, py: 5.3, size: 0.7, ss: 0.19, ps: 4.6 },
  ],
  bottom: [
    { ax: 0.18, ay: 0.32, sx: 0.08, sy: 0.14, px: 4.2, py: 0.4, size: 1.05, ss: 0.2, ps: 0.8 },
    { ax: 0.22, ay: 0.3, sx: 0.06, sy: 0.12, px: 1.1, py: 3.3, size: 0.85, ss: 0.18, ps: 2.4 },
    { ax: 0.2, ay: 0.32, sx: 0.1, sy: 0.16, px: 2.9, py: 5.0, size: 0.7, ss: 0.22, ps: 4.0 },
  ],
};

const MAX_BLOBS = 4;
const FRAME_MS = 1000 / 30;

const VERTEX = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 uSize;      // element size in CSS px
uniform float uDpr;
uniform float uGrid;     // grid spacing in CSS px
uniform vec3 uDot;       // --pattern
uniform vec3 uGlow;      // --accent
uniform float uFill;     // opacity of the blob bodies
uniform vec3 uBlobs[${MAX_BLOBS}]; // xy in CSS px, z = radius (0 = off)

// Metaball field: 1.0 on a lone blob's edge, higher inside and where blobs merge.
float field(vec2 q) {
  float f = 0.0;
  for (int i = 0; i < ${MAX_BLOBS}; i++) {
    vec3 b = uBlobs[i];
    if (b.z > 0.0) {
      vec2 v = q - b.xy;
      f += (b.z * b.z) / (dot(v, v) + 1.0);
    }
  }
  return f;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uDpr * uSize.y - gl_FragCoord.y) / uDpr;

  // Same dot as the CSS grid: solid to 1px, fading out by 1.6px, centred in each cell.
  vec2 cell = mod(p, uGrid) - 0.5 * uGrid;
  vec2 centre = p - cell;
  float d = length(cell);

  // Dots inside a blob light up; a soft rim lets them fade in and out as blobs pass.
  float g = smoothstep(0.7, 1.15, field(centre));

  float r = 1.0 + 0.9 * g;
  float dotA = clamp((r + 0.6 - d) / 0.6, 0.0, 1.0);
  float halo = g * 0.5 * exp(-d * d / 14.0);
  float a = clamp(dotA + halo, 0.0, 1.0);
  vec3 col = mix(uDot, uGlow, g);

  // Faint body: brightest in the middle of each blob, like light through wax.
  float f = field(p);
  float body = uFill * smoothstep(0.7, 1.1, f) * (0.55 + 0.45 * smoothstep(1.0, 3.0, f));

  vec3 outCol = col * a + uGlow * body * (1.0 - a);
  float outA = a + body * (1.0 - a);
  gl_FragColor = vec4(outCol, outA);
}
`;

function cssColor(name: string, fallback: [number, number, number]): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace("#", "");
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return fallback;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function DotGrid({ position }: { position: Position }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanup = () => {};

    import("ogl").then(({ Renderer, Program, Mesh, Triangle }) => {
      if (disposed) return;
      let renderer: InstanceType<typeof Renderer>;
      try {
        renderer = new Renderer({
          canvas,
          alpha: true,
          premultipliedAlpha: true,
          depth: false,
          antialias: false,
        });
      } catch {
        return; // No WebGL: keep the CSS dots.
      }
      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);

      // Blob bodies: a touch stronger on the light theme, where the accent is darker.
      const fillFor = () => (document.documentElement.dataset.theme === "light" ? 0.09 : 0.08);
      const grid = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--space-6")) || 24;
      const program = new Program(gl, {
        vertex: VERTEX,
        fragment: FRAGMENT,
        transparent: true,
        uniforms: {
          uSize: { value: [1, 1] },
          uDpr: { value: 1 },
          uGrid: { value: grid },
          uDot: { value: cssColor("--pattern", [0.35, 0.31, 0.27]) },
          uGlow: { value: cssColor("--accent", [0.92, 0.6, 0.37]) },
          uFill: { value: 0.06 },
          uBlobs: { value: new Array(MAX_BLOBS * 3).fill(0) },
        },
      });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      let width = 0;
      let height = 0;
      const resize = () => {
        width = host.clientWidth;
        height = host.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, width < 720 ? 1.5 : 2);
        renderer.dpr = dpr;
        renderer.setSize(width, height);
        program.uniforms.uSize.value = [width, height];
        program.uniforms.uDpr.value = dpr;
      };

      const [mx, my] = MASK_CENTRE[position];
      const blobs = BLOBS[position];
      let t = 0;
      const draw = () => {
        const base = Math.max(40, Math.min(85, Math.min(width, height) * 0.095));
        const values = new Array(MAX_BLOBS * 3).fill(0);
        blobs.forEach((b, i) => {
          const x = mx + b.ax * Math.sin(t * b.sx + b.px);
          const y = my + b.ay * Math.sin(t * b.sy + b.py);
          const radius = base * b.size * (1 + 0.15 * Math.sin(t * b.ss + b.ps));
          values.splice(i * 3, 3, x * width, y * height, radius);
        });
        program.uniforms.uBlobs.value = values;
        renderer.render({ scene: mesh });
      };

      let raf = 0;
      let last = 0;
      let visible = true;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (now - last < FRAME_MS) return;
        t += Math.min(now - last, 100) / 1000;
        last = now;
        draw();
      };
      const run = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        if (!visible || document.hidden) return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      };

      const onTheme = () => {
        program.uniforms.uDot.value = cssColor("--pattern", [0.35, 0.31, 0.27]);
        program.uniforms.uGlow.value = cssColor("--accent", [0.92, 0.6, 0.37]);
        program.uniforms.uFill.value = fillFor();
        draw();
      };

      resize();
      program.uniforms.uFill.value = fillFor();
      t = 20 + Math.random() * 60;
      draw();
      host.dataset.glow = "";
      run();

      const ro = new ResizeObserver(() => {
        resize();
        draw();
      });
      ro.observe(host);
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        run();
      });
      io.observe(host);
      const mo = new MutationObserver(onTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
      document.addEventListener("visibilitychange", run);

      const lost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(raf);
        delete host.dataset.glow;
      };
      canvas.addEventListener("webglcontextlost", lost);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        mo.disconnect();
        document.removeEventListener("visibilitychange", run);
        canvas.removeEventListener("webglcontextlost", lost);
        delete host.dataset.glow;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [position]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`dot-grid pointer-events-none absolute inset-x-0 z-0 ${
        position === "top" ? "dot-grid-top top-0 h-[880px]" : "dot-grid-bottom bottom-0 h-[640px]"
      }`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
