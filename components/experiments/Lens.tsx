"use client";

import { useCanvasLoop } from "./useCanvasLoop";

/** Experiment 03 — a dot grid bent by a moving lens. Idles in a slow orbit when untouched. */
export function Lens({ className = "" }: { className?: string }) {
  const ref = useCanvasLoop(() => {
    const lens = { x: 0, y: 0 };
    return {
      frame: ({ ctx, width, height, pointer }, t) => {
        ctx.clearRect(0, 0, width, height);
        // Target: pointer, or a slow lissajous when idle
        const tx = pointer.active ? pointer.x : width / 2 + Math.cos(t * 0.5) * width * 0.28;
        const ty = pointer.active ? pointer.y : height / 2 + Math.sin(t * 0.7) * height * 0.24;
        lens.x += (tx - lens.x) * 0.12;
        lens.y += (ty - lens.y) * 0.12;

        const gap = Math.max(14, Math.min(22, width / 28));
        const radius = Math.min(width, height) * 0.34;
        for (let y = gap / 2; y < height; y += gap) {
          for (let x = gap / 2; x < width; x += gap) {
            const dx = x - lens.x;
            const dy = y - lens.y;
            const d = Math.hypot(dx, dy);
            let ox = x;
            let oy = y;
            let s = 1.1;
            if (d < radius) {
              // Barrel distortion: magnify toward the edge of the lens
              const k = 1 - d / radius;
              const push = Math.sin(k * Math.PI) * 0.55;
              ox = x + dx * push;
              oy = y + dy * push;
              s = 1.1 + k * 2.4;
            }
            ctx.fillStyle = d < radius * 0.18 ? "#b8f34a" : `rgba(240,239,234,${d < radius ? 0.9 : 0.32})`;
            ctx.beginPath();
            ctx.arc(ox, oy, s, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
    };
  });

  return <canvas ref={ref} aria-hidden className={`block size-full touch-pan-y ${className}`} />;
}
