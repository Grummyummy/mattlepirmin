"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { useTheme } from "@/lib/theme";
import { signalHeroReady } from "@/components/motion/loading";
import { HeroFallback } from "./HeroFallback";

// three.js is split into its own chunk and only fetched in the browser — the hero text never waits for it.
const HeroScene = dynamic(() => import("./scene/HeroScene"), { ssr: false });

type Support = "pending" | "webgl" | "none";

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Coarse device tier: lower geometry and a cheaper glass on small/touch/low-memory devices. */
function detectQuality(): "high" | "low" {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return coarse || small || memory < 4 ? "low" : "high";
}

export function HeroCanvas() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState<HTMLElement | null>(null);
  const [support, setSupport] = useState<Support>("pending");
  const [quality, setQuality] = useState<"high" | "low">("high");
  const [ready, setReady] = useState(false);
  const reducedMotion = useReducedMotion();
  const theme = useTheme();

  useEffect(() => {
    setSource(wrapper.current?.closest("section") ?? null);
    const webgl = detectWebGL();
    setSupport(webgl ? "webgl" : "none");
    if (!webgl) signalHeroReady(); // nothing heavy to wait for
    setQuality(detectQuality());
  }, []);

  // Hand-over to the next section: the object dims as the hero scrolls away (DOM write, no re-render).
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const s = Math.min(1, window.scrollY / window.innerHeight);
      el.style.opacity = String(1 - s * 0.85);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div
      ref={wrapper}
      aria-hidden
      className="pointer-events-none absolute inset-0"
    >
      {support === "none" ? (
        <div className="absolute inset-0 flex items-start justify-center pt-[14vh] md:justify-end md:pr-[12vw] md:pt-[12vh]">
          <HeroFallback className="h-[44vh] w-auto text-fg opacity-90 md:h-[62vh]" />
        </div>
      ) : null}

      {support === "webgl" && source ? (
        <div
          className={`hero-canvas absolute inset-0 transition-opacity duration-[1600ms] ease-(--ease-out-expo) ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <HeroScene
            theme={theme}
            eventSource={source}
            quality={quality}
            reducedMotion={reducedMotion}
            onReady={() => setReady(true)}
          />
        </div>
      ) : null}
    </div>
  );
}
