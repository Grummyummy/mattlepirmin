"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Sculpture } from "./Sculpture";
import { bindHeroInput, heroInput } from "./input";
import { signalHeroReady } from "@/components/motion/loading";

type Props = {
  theme: "dark" | "light";
  /** Element that receives pointer events (the hero section) so text above the canvas stays selectable. */
  eventSource: HTMLElement;
  quality: "high" | "low";
  reducedMotion: boolean;
  onReady: () => void;
};

type Card = { position: [number, number, number]; scale: [number, number]; color: string; intensity: number };

/**
 * Studio lighting built from emissive "light cards". Chrome is a mirror — these shapes ARE its look.
 * Cards are rendered once into a PMREM environment map (no HDRI download, no drei <Environment>,
 * which would also pull in HDR/EXR loaders we never use).
 */
type StudioSetup = { background: string; cards: Card[]; exposure: number };

const DARK_CARDS: Card[] = [
  // Key: big soft card overhead
  { position: [0, 6, 0], scale: [12, 6], color: "#f0efea", intensity: 5 },
  // Strip lights — the crisp highlight lines along the creases
  { position: [-6, 1.5, 1], scale: [0.5, 14], color: "#f0efea", intensity: 10 },
  { position: [6, -0.5, 2], scale: [0.35, 14], color: "#f0efea", intensity: 7 },
  // Back wall: low mid-grey so the silhouette never collapses into the black
  { position: [0, 0, -8], scale: [20, 12], color: "#8a8c8e", intensity: 0.8 },
  // The single lime accent — a thin back-left rim
  { position: [-5, -3, -4], scale: [0.25, 9], color: "#b8f34a", intensity: 3 },
  // Floor bounce
  { position: [0, -6, 1], scale: [12, 5], color: "#c9ccc6", intensity: 1.2 },
];

/**
 * Light theme: a bright, bone-coloured room. The chrome becomes polished silver on paper instead of
 * a dark mirror — the strips flip to dark "negative" cards so the creases still read as lines.
 */
const LIGHT_CARDS: Card[] = [
  { position: [0, 6, 0], scale: [12, 5], color: "#ffffff", intensity: 3 },
  { position: [-6, 1.5, 1], scale: [0.9, 14], color: "#0c0c0c", intensity: 1 },
  { position: [6, -0.5, 2], scale: [0.6, 14], color: "#141414", intensity: 1 },
  { position: [0, 0, -8], scale: [20, 12], color: "#d6d5cf", intensity: 1 },
  { position: [-5, -3, -4], scale: [0.3, 9], color: "#7fb81f", intensity: 1.8 },
  { position: [4, 3, 5], scale: [3, 3], color: "#ffffff", intensity: 2.5 },
  { position: [0, -6, 1], scale: [12, 5], color: "#3c3c3a", intensity: 1 },
];

const STUDIO: Record<"dark" | "light", StudioSetup> = {
  dark: { background: "#070707", cards: DARK_CARDS, exposure: 1.05 },
  light: { background: "#7d7c77", cards: LIGHT_CARDS, exposure: 1 },
};

function Studio({ animate, theme }: { animate: boolean; theme: "dark" | "light" }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);

  // Rebuilt when the theme changes — one PMREM render, a few ms.
  useEffect(() => {
    const setup = STUDIO[theme];
    gl.toneMappingExposure = setup.exposure;
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(setup.background);
    const plane = new THREE.PlaneGeometry(1, 1);
    const materials: THREE.Material[] = [];
    for (const card of setup.cards) {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(card.color).multiplyScalar(card.intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      materials.push(material);
      const mesh = new THREE.Mesh(plane, material);
      mesh.position.set(...card.position);
      mesh.lookAt(0, 0, 0);
      mesh.scale.set(card.scale[0], card.scale[1], 1);
      studio.add(mesh);
    }
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(studio, 0, 0.1, 100);
    scene.environment = target.texture;
    pmrem.dispose();
    plane.dispose();
    materials.forEach((m) => m.dispose());
    invalidate();
    return () => {
      if (scene.environment === target.texture) scene.environment = null;
      target.dispose();
    };
  }, [gl, scene, theme, invalidate]);

  // The env map is rendered once; rotating it (not re-rendering it) makes reflections glide for free.
  useFrame(({ scene }, dt) => {
    if (animate) scene.environmentRotation.y += dt * 0.035;
  });
  return null;
}

/** Fires onReady after the first frames are on screen (shader compiled, env rendered). */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current > 2) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

/**
 * The loading screen waits for this chunk (three.js) to arrive — a real asset — but not for the
 * shader compile / first frame: that can take seconds on slow phones, and the canvas fades in by itself.
 */
if (typeof window !== "undefined") signalHeroReady();

export default function HeroScene({ theme, eventSource, quality, reducedMotion, onReady }: Props) {
  const [dpr, setDpr] = useState<number>(quality === "high" ? 1.75 : 1.5);
  const [visible, setVisible] = useState(true);

  useEffect(() => bindHeroInput(), []);

  // Stop rendering entirely while the hero is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(eventSource);
    return () => io.disconnect();
  }, [eventSource]);

  useEffect(() => () => void (heroInput.hovering = false), []);

  return (
    <Canvas
      eventSource={eventSource}
      eventPrefix="client"
      dpr={dpr}
      frameloop={visible ? (reducedMotion ? "demand" : "always") : "never"}
      camera={{ position: [0, 0, 7], fov: 32, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <PerformanceMonitor
        bounds={() => [45, 60]}
        onDecline={() => setDpr((d) => Math.max(1, d - 0.35))}
        onIncline={() => setDpr((d) => Math.min(quality === "high" ? 1.75 : 1.5, d + 0.25))}
      />
      <Studio animate={!reducedMotion} theme={theme} />
      <Sculpture quality={quality} reducedMotion={reducedMotion} theme={theme} />
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
