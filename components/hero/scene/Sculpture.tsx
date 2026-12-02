"use client";

import { MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createChromeMaterial } from "./chromeMaterial";
import { heroInput } from "./input";

type Props = {
  theme: "dark" | "light";
  quality: "high" | "low";
  reducedMotion: boolean;
};

const damp = THREE.MathUtils.damp;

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
    const t = reducedMotion ? 4.2 : state.clock.elapsedTime;
    const s = heroInput.scroll;
    uniforms.uTime.value = t;
    uniforms.uAmp.value = damp(uniforms.uAmp.value, 0.2 + s * 0.18, 3, dt);

    if (!rig.current || !body.current) return;

    // Pointer: the whole rig leans toward the cursor; tiny, weighty, never twitchy.
    const px = reducedMotion ? 0 : heroInput.px;
    const py = reducedMotion ? 0 : heroInput.py;
    rig.current.rotation.y = damp(rig.current.rotation.y, px * 0.35, 2.2, dt);
    rig.current.rotation.x = damp(rig.current.rotation.x, -py * 0.22, 2.2, dt);

    // Scroll: lifts, recedes and turns as the hero hands over to the next section.
    rig.current.position.x = damp(rig.current.position.x, baseX - s * baseX * 0.6, 4, dt);
    rig.current.position.y = damp(rig.current.position.y, baseY + s * viewport.height * 0.38, 4, dt);
    rig.current.position.z = damp(rig.current.position.z, -s * 1.5, 4, dt);
    const sc = baseScale * (1 - s * 0.2);
    rig.current.scale.setScalar(damp(rig.current.scale.x, sc, 4, dt));

    // Idle: slow drift + rotation
    body.current.rotation.y = t * 0.08 + s * 1.2;
    body.current.position.y = Math.sin(t * 0.5) * 0.05;

    if (lens.current) {
      lens.current.rotation.set(0.42 + Math.sin(t * 0.21) * 0.08, t * 0.05, -0.58 + s * 0.5);
    }
  });

  return (
    <group ref={rig} position={[baseX, baseY, 0]} scale={baseScale}>
      <group ref={body}>
        <mesh
          material={chrome}
          onPointerOver={() => (heroInput.hovering = true)}
          onPointerOut={() => (heroInput.hovering = false)}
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
