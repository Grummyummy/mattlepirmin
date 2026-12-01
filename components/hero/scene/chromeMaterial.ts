import * as THREE from "three";
import { simplexNoise3D } from "./noise";

export type ChromeUniforms = {
  uTime: { value: number };
  /** Overall displacement strength — rises slightly on scroll so the form "melts" away. */
  uAmp: { value: number };
  /** Twist along the vertical axis (radians per unit height). */
  uTwist: { value: number };
};

/**
 * Liquid chrome: MeshPhysicalMaterial with a GPU vertex deformation.
 *
 * Shape recipe (all in the vertex shader, evaluated per vertex of a unit sphere):
 *   1. domain-warped simplex noise → slow, viscous flow
 *   2. ridged noise → sharp folds/creases that catch highlights (sculptural, not "blob")
 *   3. anisotropic stretch → a standing, pebble-like silhouette
 *   4. twist around Y → a frozen-motion spiral
 * Normals are rebuilt from two neighbouring samples so reflections follow the deformed surface.
 */
export function createChromeMaterial(): { material: THREE.MeshPhysicalMaterial; uniforms: ChromeUniforms } {
  const uniforms: ChromeUniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.2 },
    uTwist: { value: 0.55 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#d9d9d4"),
    metalness: 1,
    roughness: 0.07,
    clearcoat: 0.6,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform float uTime;
        uniform float uAmp;
        uniform float uTwist;
        ${simplexNoise3D}

        mat2 rot2(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

        vec3 sculpt(vec3 p) {
          vec3 dir = normalize(p);
          float t = uTime;

          // 1 · viscous flow (domain warped)
          vec3 q = dir * 0.85 + vec3(0.0, t * 0.09, t * 0.04);
          vec3 warp = vec3(snoise(q + 3.1), snoise(q + 7.4), snoise(q + 1.3));
          float flow = snoise(q + warp * 0.45);

          // 2 · ridged creases
          float ridge = 1.0 - abs(snoise(dir * 1.05 + vec3(t * 0.05, 0.0, -t * 0.03)));
          ridge = smoothstep(0.55, 1.0, ridge);

          float d = flow * uAmp + ridge * 0.1;
          vec3 pos = dir * (1.0 + d);

          // 3 · standing pebble silhouette
          pos *= vec3(0.92, 1.22, 0.86);

          // 4 · frozen spiral, breathing very slowly
          float tw = pos.y * uTwist + sin(t * 0.18) * 0.25;
          pos.xz = rot2(tw) * pos.xz;
          return pos;
        }`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec3 sp0 = sculpt(position);
        vec3 nrm = normalize(position);
        vec3 tng = normalize(abs(nrm.y) > 0.99 ? cross(nrm, vec3(1.0, 0.0, 0.0)) : cross(nrm, vec3(0.0, 1.0, 0.0)));
        vec3 btg = normalize(cross(nrm, tng));
        float eps = 0.02;
        vec3 sp1 = sculpt(normalize(nrm + tng * eps));
        vec3 sp2 = sculpt(normalize(nrm + btg * eps));
        vec3 objectNormal = normalize(cross(sp1 - sp0, sp2 - sp0));
        if (dot(objectNormal, sp0) < 0.0) objectNormal = -objectNormal;
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = sp0;");
  };

  // Distinct cache key so three never reuses an unmodified program for this material.
  material.customProgramCacheKey = () => "liquid-chrome-v1";

  return { material, uniforms };
}
