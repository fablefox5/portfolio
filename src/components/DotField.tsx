"use client";

import { useEffect, useRef } from "react";

/**
 * The page background: a dot grid behind the whole site, fixed to the viewport.
 * A mask fades it so the dots show strongly in the top right and bottom left
 * and only faintly everywhere else.
 *
 * With JavaScript and WebGL, a small shader draws the grid and its mask, plus a
 * few lava-lamp orbs that drift and bounce around the screen, swell and shrink,
 * and merge where they meet. Dots inside an orb grow and turn the accent colour
 * over a faint glow of the orb itself, strongest where the mask is strong.
 * Reduced motion, no WebGL or no JavaScript keep the plain masked CSS dots.
 */

/**
 * The mask, as fractions of the viewport. Each area fades linearly from its
 * centre to `fade` of its radii (the same as the CSS radial-gradients in
 * globals.css); `floor` is how visible the grid is everywhere else.
 */
const MASK = {
  areas: [
    { cx: 0.82, cy: 0.28, rx: 0.55, ry: 0.65 },
    { cx: 0.12, cy: 0.85, rx: 0.5, ry: 0.6 },
  ],
  fade: 0.72,
  floor: 0.14,
};

/** Orb sizes relative to the base radius; small screens use the first three. */
const ORB_SIZES = [1.15, 0.8, 1.0, 0.7, 0.9];
const MAX_ORBS = ORB_SIZES.length;
const FRAME_MS = 1000 / 30;

const VERTEX = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 uSize;      // viewport size in CSS px
uniform float uDpr;
uniform float uGrid;     // grid spacing in CSS px
uniform vec3 uDot;       // --pattern
uniform vec3 uGlow;      // --accent
uniform float uFill;     // opacity of the orb bodies
uniform vec4 uAreas[2];  // mask areas: centre and radii, as fractions of the viewport
uniform float uFade;
uniform float uFloor;
uniform vec3 uOrbs[${MAX_ORBS}]; // xy in CSS px, z = radius (0 = off)

// Metaball field: 1.0 on a lone orb's edge, higher inside and where orbs merge.
float field(vec2 q) {
  float f = 0.0;
  for (int i = 0; i < ${MAX_ORBS}; i++) {
    vec3 o = uOrbs[i];
    if (o.z > 0.0) {
      vec2 v = q - o.xy;
      f += (o.z * o.z) / (dot(v, v) + 1.0);
    }
  }
  return f;
}

float mask(vec2 q) {
  vec2 uv = q / uSize;
  float keep = 1.0 - uFloor;
  for (int i = 0; i < 2; i++) {
    vec4 a = uAreas[i];
    float t = length((uv - a.xy) / a.zw);
    keep *= 1.0 - clamp(1.0 - t / uFade, 0.0, 1.0);
  }
  return 1.0 - keep;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uDpr * uSize.y - gl_FragCoord.y) / uDpr;

  // Same dot as the CSS grid: solid to 1px, fading out by 1.6px, centred in each cell.
  vec2 cell = mod(p, uGrid) - 0.5 * uGrid;
  vec2 centre = p - cell;
  float d = length(cell);

  float m = mask(centre);
  float g = smoothstep(0.7, 1.15, field(centre));
  // Orbs light dots everywhere, but most where the grid is already strong.
  float lit = g * (0.35 + 0.65 * m);

  float r = 1.0 + 0.9 * lit;
  float dotA = clamp((r + 0.6 - d) / 0.6, 0.0, 1.0);
  float halo = lit * 0.5 * exp(-d * d / 14.0);
  float a = clamp(dotA * clamp(m + lit, 0.0, 1.0) + halo, 0.0, 1.0);
  vec3 col = mix(uDot, uGlow, g);

  // Faint body: brightest in the middle of each orb, like light through wax.
  float f = field(p);
  float body = uFill * (0.5 + 0.5 * mask(p)) * smoothstep(0.7, 1.1, f) * (0.55 + 0.45 * smoothstep(1.0, 3.0, f));

  gl_FragColor = vec4(col * a + uGlow * body * (1.0 - a), a + body * (1.0 - a));
}
`;

function cssColor(name: string, fallback: [number, number, number]): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace("#", "");
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return fallback;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

type Orb = { x: number; y: number; vx: number; vy: number; size: number; phase: number };

export function DotField() {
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

      const root = document.documentElement;
      const grid = parseFloat(getComputedStyle(root).getPropertyValue("--space-6")) || 24;
      // Orb bodies: a touch stronger on the light theme, where the accent is darker.
      const fillFor = () => (root.dataset.theme === "light" ? 0.09 : 0.08);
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
          uFill: { value: fillFor() },
          uAreas: { value: MASK.areas.flatMap((a) => [a.cx, a.cy, a.rx, a.ry]) },
          uFade: { value: MASK.fade },
          uFloor: { value: MASK.floor },
          uOrbs: { value: new Array(MAX_ORBS * 3).fill(0) },
        },
      });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      let width = 0;
      let height = 0;
      let base = 80;
      let orbs: Orb[] = [];

      const seedOrbs = () => {
        const count = width < 720 ? 3 : MAX_ORBS;
        orbs = ORB_SIZES.slice(0, count).map((size, i) => {
          const angle = Math.random() * Math.PI * 2;
          const speed = 32 + Math.random() * 16; // CSS px per second
          return {
            x: width * (0.15 + 0.7 * Math.random()),
            y: height * (0.15 + 0.7 * Math.random()),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size,
            phase: i * 1.7,
          };
        });
      };

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        base = Math.max(55, Math.min(110, Math.min(width, height) * 0.11));
        const dpr = Math.min(window.devicePixelRatio || 1, width < 720 ? 1.5 : 2);
        renderer.dpr = dpr;
        renderer.setSize(width, height);
        program.uniforms.uSize.value = [width, height];
        program.uniforms.uDpr.value = dpr;
        if (orbs.length !== (width < 720 ? 3 : MAX_ORBS)) seedOrbs();
      };

      let t = 0;
      /** Move the orbs: drift with a slow wobble, bounce softly off the screen edges. */
      const step = (dt: number) => {
        for (const o of orbs) {
          const r = base * o.size;
          o.vx += Math.sin(t * 0.3 + o.phase) * 4 * dt;
          o.vy += Math.cos(t * 0.23 + o.phase * 1.3) * 4 * dt;
          const speed = Math.hypot(o.vx, o.vy);
          const target = 40;
          o.vx *= 1 + (target / Math.max(speed, 1) - 1) * 0.02;
          o.vy *= 1 + (target / Math.max(speed, 1) - 1) * 0.02;
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          const pad = r * 0.3;
          if (o.x < pad || o.x > width - pad) {
            o.x = Math.min(Math.max(o.x, pad), width - pad);
            o.vx = o.x <= pad ? Math.abs(o.vx) : -Math.abs(o.vx);
          }
          if (o.y < pad || o.y > height - pad) {
            o.y = Math.min(Math.max(o.y, pad), height - pad);
            o.vy = o.y <= pad ? Math.abs(o.vy) : -Math.abs(o.vy);
          }
        }
      };

      const draw = () => {
        const values = new Array(MAX_ORBS * 3).fill(0);
        orbs.forEach((o, i) => {
          const swell = 1 + 0.15 * Math.sin(t * 0.2 + o.phase);
          values.splice(i * 3, 3, o.x, o.y, base * o.size * swell);
        });
        program.uniforms.uOrbs.value = values;
        renderer.render({ scene: mesh });
      };

      let raf = 0;
      let last = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (now - last < FRAME_MS) return;
        const dt = Math.min(now - last, 100) / 1000;
        last = now;
        t += dt;
        step(dt);
        draw();
      };
      const run = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        if (document.hidden) return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      };

      const onTheme = () => {
        program.uniforms.uDot.value = cssColor("--pattern", [0.35, 0.31, 0.27]);
        program.uniforms.uGlow.value = cssColor("--accent", [0.92, 0.6, 0.37]);
        program.uniforms.uFill.value = fillFor();
        draw();
      };
      const onResize = () => {
        resize();
        draw();
      };

      resize();
      seedOrbs();
      draw();
      host.dataset.glow = "";
      run();

      window.addEventListener("resize", onResize);
      const mo = new MutationObserver(onTheme);
      mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "class"] });
      document.addEventListener("visibilitychange", run);
      const lost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(raf);
        delete host.dataset.glow;
      };
      canvas.addEventListener("webglcontextlost", lost);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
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
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="dot-field pointer-events-none fixed inset-0 z-0">
      <div className="dot-field-css absolute inset-0" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
