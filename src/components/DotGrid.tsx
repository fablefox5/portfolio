"use client";

import { useEffect, useRef } from "react";

/**
 * The faded background dot grid: behind the top right of the page and, faintly,
 * the bottom left. The CSS mask (globals.css) fades it out at the edges.
 *
 * With JavaScript and WebGL, a small shader redraws the same grid inside the
 * same mask and adds a few invisible lights that drift slowly through it: dots
 * near a light brighten towards the accent colour and fade back as it passes.
 * Because the canvas sits inside the masked element, the glow fades out exactly
 * where the dots do. Reduced motion, no WebGL or no JavaScript keep the plain
 * CSS dots.
 */

type Position = "top" | "bottom";

/** Where each grid's mask is centred (fractions of the element), matching globals.css. */
const MASK_CENTRE: Record<Position, [number, number]> = { top: [0.82, 0.28], bottom: [0.12, 0.85] };

/** Light paths: travel range (fractions of the element), angular speeds (rad/s) and phases. */
type Light = {
  ax: number;
  ay: number;
  sx: [number, number];
  sy: [number, number];
  px: [number, number];
  py: [number, number];
};

const LIGHTS: Record<Position, Light[]> = {
  top: [
    { ax: 0.2, ay: 0.3, sx: [0.071, 0.031], sy: [0.057, 0.023], px: [0.3, 2.1], py: [1.2, 4.0] },
    { ax: 0.24, ay: 0.32, sx: [0.049, 0.027], sy: [0.063, 0.037], px: [2.6, 0.7], py: [4.1, 1.9] },
  ],
  bottom: [
    { ax: 0.22, ay: 0.22, sx: [0.053, 0.029], sy: [0.061, 0.019], px: [4.2, 3.3], py: [0.4, 2.8] },
    { ax: 0.26, ay: 0.2, sx: [0.043, 0.033], sy: [0.051, 0.027], px: [1.1, 5.0], py: [3.3, 0.9] },
  ],
};

const FRAME_MS = 1000 / 30;
/** Multiplier on the light paths' speeds: each light crosses its area in roughly 20-30s. */
const SPEED = 2.6;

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
uniform vec3 uLights[2]; // xy in CSS px, z = radius (0 = off)

void main() {
  vec2 p = vec2(gl_FragCoord.x, uDpr * uSize.y - gl_FragCoord.y) / uDpr;

  // Same dot as the CSS grid: solid to 1px, fading out by 1.6px, centred in each cell.
  vec2 cell = mod(p, uGrid) - 0.5 * uGrid;
  vec2 centre = p - cell;
  float d = length(cell);

  float g = 0.0;
  for (int i = 0; i < 2; i++) {
    vec3 l = uLights[i];
    if (l.z > 0.0) {
      vec2 v = (centre - l.xy) / l.z;
      g += exp(-dot(v, v) * 1.6);
    }
  }
  g = clamp(g, 0.0, 1.0);

  float r = 1.0 + 0.9 * g;
  float dotA = clamp((r + 0.6 - d) / 0.6, 0.0, 1.0);
  float halo = g * 0.5 * exp(-d * d / 14.0);
  float a = clamp(dotA + halo, 0.0, 1.0);
  vec3 col = mix(uDot, uGlow, smoothstep(0.0, 0.85, g));
  gl_FragColor = vec4(col * a, a);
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
          uLights: { value: [0, 0, 0, 0, 0, 0] },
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
      const lights = LIGHTS[position];
      let t = 0;
      const draw = () => {
        const radius = Math.max(150, Math.min(280, Math.min(width, height) * 0.36));
        const values = [0, 0, 0, 0, 0, 0];
        lights.forEach((l, i) => {
          const x =
            mx + l.ax * (0.7 * Math.sin(t * l.sx[0] + l.px[0]) + 0.3 * Math.sin(t * l.sx[1] + l.px[1]));
          const y =
            my + l.ay * (0.7 * Math.sin(t * l.sy[0] + l.py[0]) + 0.3 * Math.sin(t * l.sy[1] + l.py[1]));
          values.splice(i * 3, 3, x * width, y * height, radius);
        });
        program.uniforms.uLights.value = values;
        renderer.render({ scene: mesh });
      };

      let raf = 0;
      let last = 0;
      let visible = true;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (now - last < FRAME_MS) return;
        t += (SPEED * Math.min(now - last, 100)) / 1000;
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
        draw();
      };

      resize();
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
