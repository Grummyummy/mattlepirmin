"use client";

import { MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createChromeMaterial } from "./chromeMaterial";
import { CHROME_EGG_EVENT, heroInput } from "./input";

type Props = {
  theme: "dark" | "light";
  quality: "high" | "low";
  reducedMotion: boolean;
};

const damp = THREE.MathUtils.damp;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
const easeInOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

/** Easter egg timeline (seconds): melt down, hold as a puddle, spring back with a jelly overshoot. */
const EGG_DURATION = 3.8;
function meltAt(u: number) {
  if (u < 0.9) return easeOut(u / 0.9);
  if (u < 1.5) return 1;
  const r = u - 1.5;
  return Math.exp(-r * 2.6) * Math.cos(r * 7);
}
const EGG_CLICKS = 5;
const EGG_GAP = 650; // ms allowed between clicks

const LIME = { dark: new THREE.Color("#b8f34a"), light: new THREE.Color("#7fb81f") };

/**
 * The signature object: a liquid chrome core, sliced by a refracting glass lens.
 * Two materials, one silhouette — metal that flows, glass that bends what is behind it.
 */
export function Sculpture({ theme, quality, reducedMotion }: Props) {
  // What the glass "sees" behind itself — the page colour, so it never refracts a black void on a light page.
  const pageColor = useMemo(() => new THREE.Color(theme === "light" ? "#f0efea" : "#101010"), [theme]);
  const rig = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const lens = useRef<THREE.Mesh>(null);
  const { viewport, size } = useThree();

  const { material: chrome, uniforms } = useMemo(createChromeMaterial, []);
  useEffect(() => () => chrome.dispose(), [chrome]);

  const detail = quality === "high" ? 72 : 36;

  // Interaction state — refs, never React state (it changes every frame).
  const tmp = useMemo(
    () => ({
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      hit: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      lensTilt: new THREE.Vector2(),
    }),
    [],
  );
  const flow = useRef(0); // own clock: runs faster while hovered
  const hover = useRef(0);
  const clicks = useRef<number[]>([]);
  const eggStart = useRef(-1);
  const rippleQueued = useRef<THREE.Vector3 | null>(null);

  const onClick = (e: { point: THREE.Vector3; stopPropagation: () => void }) => {
    if (reducedMotion || !body.current) return;
    e.stopPropagation();
    // Ripple from where it was poked
    rippleQueued.current = body.current.worldToLocal(e.point.clone()).normalize();
    // Five quick pokes → the secret
    const now = performance.now();
    const recent = clicks.current.filter((c) => now - c < EGG_GAP * EGG_CLICKS);
    const last = recent[recent.length - 1];
    clicks.current = last !== undefined && now - last > EGG_GAP ? [now] : [...recent, now];
    if (clicks.current.length >= EGG_CLICKS && eggStart.current < 0) {
      clicks.current = [];
      eggStart.current = -2; // armed; picked up on the next frame with the scene clock
      window.dispatchEvent(new CustomEvent(CHROME_EGG_EVENT));
    }
  };

  // Composition: right of the headline on wide screens, above it on portrait screens.
  const portrait = size.width / size.height < 0.9;
  // Short phones (e.g. iPhone SE) have less room above the headline → smaller and higher.
  // Portrait tablets: the width cap would make it huge and push it into the header → cap by height too.
  const short = portrait && window.innerHeight < 720;
  const tablet = portrait && size.width >= 600;
  const flat = !portrait && window.innerHeight < 520; // landscape phones: move out from under the name
  const baseX = portrait ? 0 : viewport.width * (flat ? 0.3 : 0.2);
  const baseY = portrait ? viewport.height * (short ? 0.3 : tablet ? 0.2 : 0.23) : viewport.height * (flat ? 0.16 : 0.06);
  const baseScale = portrait
    ? Math.min(0.72, viewport.width / 3.9, viewport.height / 6.8) * (short ? 0.7 : 1)
    : Math.min(1.08, viewport.height / 4.4) * (flat ? 0.72 : 1);

  useFrame((state, dt) => {
    const live = !reducedMotion;
    const now = state.clock.elapsedTime;

    // Hover makes the liquid restless: faster flow, more turbulence.
    hover.current = damp(hover.current, live && heroInput.hovering ? 1 : 0, 3, dt);
    flow.current += dt * (1 + hover.current * 0.9);
    const t = live ? flow.current : 4.2;
    const s = heroInput.scroll;
    uniforms.uTime.value = t;
    uniforms.uAmp.value = damp(uniforms.uAmp.value, 0.2 + s * 0.18 + hover.current * 0.07, 3, dt);

    if (!rig.current || !body.current) return;

    // Pointer: the whole rig leans toward the cursor; tiny, weighty, never twitchy.
    const px = live ? heroInput.px : 0;
    const py = live ? heroInput.py : 0;
    rig.current.rotation.y = damp(rig.current.rotation.y, px * 0.35, 2.2, dt);
    rig.current.rotation.x = damp(rig.current.rotation.x, -py * 0.22, 2.2, dt);

    // Scroll: lifts, recedes and turns as the hero hands over to the next section.
    rig.current.position.x = damp(rig.current.position.x, baseX - s * baseX * 0.6, 4, dt);
    rig.current.position.y = damp(rig.current.position.y, baseY + s * viewport.height * 0.38, 4, dt);
    rig.current.position.z = damp(rig.current.position.z, -s * 1.5, 4, dt);
    const sc = baseScale * (1 - s * 0.2);
    rig.current.scale.setScalar(damp(rig.current.scale.x, sc, 4, dt));

    // Easter egg clock
    if (eggStart.current === -2) eggStart.current = now;
    const egg = eggStart.current >= 0 ? now - eggStart.current : -1;
    if (egg > EGG_DURATION) eggStart.current = -1;
    const eggOn = egg >= 0 && egg <= EGG_DURATION;

    // Idle: slow drift + rotation (+ one full pirouette during the egg)
    const spin = eggOn ? easeInOut(clamp01(egg / 3.2)) * Math.PI * 2 : 0;
    body.current.rotation.y = t * 0.08 + s * 1.2 + spin;
    body.current.position.y = Math.sin(t * 0.5) * 0.05;

    // Cursor attraction: where does the pointer ray cross the sculpture's plane, in object space?
    let pullTarget = 0;
    if (live && heroInput.mouse && !eggOn) {
      tmp.plane.constant = -rig.current.position.z;
      state.raycaster.setFromCamera(state.pointer, state.camera);
      if (state.raycaster.ray.intersectPlane(tmp.plane, tmp.hit)) {
        body.current.updateWorldMatrix(true, false);
        body.current.worldToLocal(tmp.hit);
        const dist = tmp.hit.length();
        tmp.dir.copy(tmp.hit).normalize();
        // Lagging direction → the bulge flows after the cursor instead of snapping to it.
        uniforms.uPointer.value.lerp(tmp.dir, 1 - Math.exp(-dt * 5)).normalize();
        pullTarget = Math.max(clamp01((3.2 - dist) / 2), hover.current);
      }
    }
    uniforms.uPull.value = damp(uniforms.uPull.value, pullTarget, 3.5, dt);

    // Ripple
    if (rippleQueued.current) {
      uniforms.uRippleDir.value.copy(rippleQueued.current);
      uniforms.uRippleAge.value = 0;
      rippleQueued.current = null;
    } else if (uniforms.uRippleAge.value < 99) {
      uniforms.uRippleAge.value += dt;
    }

    // Melt + a lime glow as it pulls itself back together
    uniforms.uMelt.value = eggOn ? meltAt(egg) : 0;
    const glow = eggOn ? Math.sin(Math.PI * clamp01((egg - 1.2) / 1.4)) : 0;
    chrome.emissive.copy(LIME[theme]);
    chrome.emissiveIntensity = glow * (theme === "light" ? 0.35 : 0.5);
    if (eggOn && egg > 1.5 && egg - dt <= 1.5) {
      uniforms.uRippleDir.value.set(0, 1, 0);
      uniforms.uRippleAge.value = 0;
    }

    if (lens.current) {
      // The lens trails the cursor a beat behind the chrome — two materials, two tempos.
      tmp.lensTilt.x = damp(tmp.lensTilt.x, -py * 0.35, 1.6, dt);
      tmp.lensTilt.y = damp(tmp.lensTilt.y, px * 0.45, 1.6, dt);
      lens.current.rotation.set(
        0.42 + Math.sin(t * 0.21) * 0.08 + tmp.lensTilt.x,
        t * 0.05 + tmp.lensTilt.y,
        -0.58 + s * 0.5 + spin * 0.25,
      );
      lens.current.position.x = damp(lens.current.position.x, px * 0.12, 1.6, dt);
      lens.current.position.y = damp(lens.current.position.y, py * 0.08, 1.6, dt);
    }
  });

  return (
    <group ref={rig} position={[baseX, baseY, 0]} scale={baseScale}>
      <group ref={body}>
        <mesh
          material={chrome}
          onPointerOver={() => (heroInput.hovering = true)}
          onPointerOut={() => (heroInput.hovering = false)}
          onClick={onClick}
        >
          <icosahedronGeometry args={[1, detail]} />
        </mesh>

        {/* Glass lens slicing the chrome */}
        <mesh ref={lens} scale={[1.42, 1.42, 0.1]}>
          <sphereGeometry args={[1, quality === "high" ? 96 : 48, quality === "high" ? 64 : 32]} />
          {quality === "high" ? (
            <MeshTransmissionMaterial
              transmission={1}
              thickness={0.3}
              roughness={0.04}
              ior={1.32}
              chromaticAberration={0.08}
              anisotropicBlur={0.08}
              distortion={0.25}
              distortionScale={0.4}
              temporalDistortion={reducedMotion ? 0 : 0.06}
              samples={6}
              resolution={768}
              backside={false}
              background={pageColor}
              color="#f3f4ee"
              attenuationColor="#eef7dd"
              attenuationDistance={2.4}
            />
          ) : (
            // Cheap glass: no transmission pass — a clear, reflective sheet that still catches the studio lights.
            // On light pages it would read as a grey disc, so it becomes a fainter, brighter sheet there.
            <meshPhysicalMaterial
              color={theme === "light" ? "#ffffff" : "#f3f4ee"}
              metalness={0}
              roughness={0.02}
              clearcoat={1}
              envMapIntensity={theme === "light" ? 0.9 : 1.6}
              transparent
              opacity={theme === "light" ? 0.07 : 0.16}
              depthWrite={false}
            />
          )}
        </mesh>
      </group>
    </group>
  );
}
