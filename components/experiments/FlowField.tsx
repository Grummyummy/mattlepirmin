"use client";

import { useCanvasLoop } from "./useCanvasLoop";

/** Tiny 3D value-noise — enough for a smooth, slowly evolving vector field. */
function makeNoise() {
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const fade = (t: number) => t * t * (3 - 2 * t);
  const h = (x: number, y: number, z: number) => perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 255;
  return (x: number, y: number, z: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(
      l(l(h(xi, yi, zi), h(xi + 1, yi, zi), xf), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf), yf),
      l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf), yf),
      zf,
    );
  };
}

/** Experiment 01 — particles riding a noise field; the pointer is a vortex. */
export function FlowField({ className = "" }: { className?: string }) {
  const ref = useCanvasLoop((api) => {
    const noise = makeNoise();
    type P = { x: number; y: number; px: number; py: number; life: number; lime: boolean };
    let particles: P[] = [];
    const spawn = (): P => {
      const x = Math.random() * api.width;
      const y = Math.random() * api.height;
      return { x, y, px: x, py: y, life: 60 + Math.random() * 180, lime: Math.random() < 0.04 };
    };
    const populate = () => {
      const count = Math.round(Math.min(1800, (api.width * api.height) / 260));
      particles = Array.from({ length: count }, spawn);
      api.ctx.fillStyle = "#101010";
      api.ctx.fillRect(0, 0, api.width, api.height);
    };
    populate();

    return {
      resize: populate,
      frame: ({ ctx, width, height, pointer }, t) => {
        // Trails: fade the previous frame instead of clearing it
        ctx.fillStyle = "rgba(16,16,16,0.08)";
        ctx.fillRect(0, 0, width, height);
        ctx.lineWidth = 1;
        const z = t * 0.06;
        for (const p of particles) {
          let a = noise(p.x * 0.0026, p.y * 0.0026, z) * Math.PI * 4;
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 22000) {
              // swirl around the pointer
              a = Math.atan2(dy, dx) + Math.PI / 2 + (1 - d2 / 22000) * 0.9;
            }
          }
          p.px = p.x;
          p.py = p.y;
          p.x += Math.cos(a) * 1.3;
          p.y += Math.sin(a) * 1.3;
          p.life -= 1;
          if (p.life < 0 || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
            Object.assign(p, spawn());
            continue;
          }
          ctx.strokeStyle = p.lime ? "rgba(184,243,74,0.9)" : "rgba(240,239,234,0.42)";
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      },
    };
  });

  return <canvas ref={ref} aria-hidden className={`block size-full touch-pan-y ${className}`} />;
}
