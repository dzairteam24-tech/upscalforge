// Anime cel shading and ink outlines.
// - toon(): hard light bands with a hue-shifted shadow colour (not grey), a light-side rim, optional
//   "angel ring" band for hair, and depth fog toward the sky colour.
// - inked(): inverted hull outline whose width stays about constant on screen.
import * as THREE from 'three';
import { col, shadeOf } from './util.js';

/** Uniforms every toon material shares: change them once per shot (light, rim, fog). */
export const SHARED = {
  uLight: { value: new THREE.Vector3(0.6, 0.75, 0.45).normalize() },
  uLightCol: { value: new THREE.Color(1, 0.97, 0.92) },
  uAmbient: { value: new THREE.Color(0.0, 0.0, 0.0) },
  uRimCol: { value: new THREE.Color(1.0, 0.85, 0.7) },
  uRim: { value: 0.55 },
  uFogCol: { value: new THREE.Color('#c9d6ef') },
  uFogNear: { value: 30 },
  uFogFar: { value: 160 },
  uInk: { value: new THREE.Color('#17121a') },
  uOutline: { value: 1 }, // global outline width multiplier
};

const SKIN_HEAD = /* glsl */`
  #include <common>
  #include <skinning_pars_vertex>`;
const SKIN_BEGIN = /* glsl */`
    #include <skinbase_vertex>
    #include <begin_vertex>
    #include <beginnormal_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>`;
const VERT_BODY = /* glsl */`
    vec4 wp = modelMatrix * vec4(transformed, 1.0);
    vWN = normalize(mat3(modelMatrix) * objectNormal);
    vN = normalize(normalMatrix * objectNormal);
    vec4 mv = viewMatrix * wp;
    vView = normalize(-mv.xyz); vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;`;
const VERT = SKIN_HEAD + `
  varying vec3 vN; varying vec3 vWN; varying vec3 vView; varying vec2 vUv; varying float vDepth;
  void main() {
    vUv = uv;` + SKIN_BEGIN + VERT_BODY + `
  }`;
/** Vertex shader for the skinned body: passes the garment fields on. */
export const SKIN_VERT_BODY = SKIN_HEAD + `
  attribute vec4 aR1; attribute vec4 aR2; attribute vec4 aR3;
  varying vec3 vN; varying vec3 vWN; varying vec3 vView; varying float vDepth;
  varying vec4 vR1; varying vec4 vR2; varying vec4 vR3;
  void main() {
    vR1 = aR1; vR2 = aR2; vR3 = aR3;` + SKIN_BEGIN + VERT_BODY + `
  }`;
export const SKIN_VERT_HEAD = SKIN_HEAD;

const FRAG = /* glsl */`
  uniform vec3 uColor, uShade, uDeep, uLight, uLightCol, uAmbient, uRimCol, uFogCol, uRing;
  uniform float uRim, uFogNear, uFogFar, uRingOn, uUnlit, uBand, uOpacity;
  uniform sampler2D uMap; uniform float uHasMap;
  varying vec3 vN; varying vec3 vWN; varying vec3 vView; varying vec2 vUv; varying float vDepth;
  void main() {
    vec3 n = normalize(vWN);
    float d = dot(n, normalize(uLight));
    float aa = max(fwidth(d), 0.002) * 1.2;
    float lit = smoothstep(uBand - aa, uBand + aa, d);          // lit / shade edge
    float deep = smoothstep(-0.55 - aa, -0.55 + aa, d);          // shade / deep shade edge
    vec4 base = vec4(uColor, uOpacity);
    if (uHasMap > 0.5) { vec4 t = texture2D(uMap, vUv); base.rgb *= t.rgb; base.a *= t.a; }
    vec3 shade = mix(uDeep, uShade, deep) * (base.rgb / max(uColor, vec3(0.001)));
    vec3 c = mix(shade, base.rgb * uLightCol, lit);
    if (uUnlit > 0.5) c = base.rgb;
    c += uAmbient * base.rgb;
    // rim light, only on the side that faces the light, as anime key light spills round the edge
    vec3 vn = normalize(vN);
    float fres = 1.0 - max(dot(vn, normalize(vView)), 0.0);
    float rim = smoothstep(0.62, 0.68, fres) * smoothstep(-0.1, 0.35, d) * uRim;
    c = mix(c, uRimCol * max(base.rgb, vec3(0.35)) * 1.6, clamp(rim, 0.0, 1.0) * 0.8);
    // angel ring: a bright band on hair where the view-space normal points slightly up
    if (uRingOn > 0.5) { float r = smoothstep(0.32, 0.38, vn.y) * (1.0 - smoothstep(0.52, 0.58, vn.y)) * step(0.0, d + 0.3);
      c = mix(c, uRing, r * 0.85); }
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    c = mix(c, uFogCol, fog);
    gl_FragColor = vec4(c, base.a);
    #include <colorspace_fragment>
  }`;

/**
 * A toon material.
 * opts: shade (colour), deep (colour), ring (hair highlight colour), unlit, band (light edge, -1..1),
 *       map (texture with alpha), transparent, side, opacity
 */
export const STYLE = { soft: false }; // soft: smooth lit 3D (physical materials, shadows), no ink

export function toon(color, opts = {}) {
  const c = col(color);
  if (STYLE.soft) {
    const M = opts.unlit ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
    const m = new M({ color: c, map: opts.map || null, transparent: !!opts.transparent, side: opts.side ?? THREE.FrontSide, opacity: opts.opacity ?? 1, depthWrite: opts.depthWrite ?? true });
    if (!opts.unlit) { m.roughness = opts.roughness ?? 0.92; m.metalness = 0; }
    if (opts.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
    return m;
  }
  const m = new THREE.ShaderMaterial({
    uniforms: {
      ...SHARED,
      uColor: { value: c },
      uShade: { value: opts.shade ? col(opts.shade) : shadeOf(c, 1) },
      uDeep: { value: opts.deep ? col(opts.deep) : shadeOf(c, 1.7) },
      uRing: { value: opts.ring ? col(opts.ring) : c.clone().lerp(new THREE.Color(1, 1, 1), 0.55) },
      uRingOn: { value: opts.ring ? 1 : 0 },
      uUnlit: { value: opts.unlit ? 1 : 0 },
      uBand: { value: opts.band ?? 0.08 },
      uMap: { value: opts.map || null },
      uHasMap: { value: opts.map ? 1 : 0 },
      uOpacity: { value: opts.opacity ?? 1 },
    },
    vertexShader: VERT, fragmentShader: FRAG,
    transparent: !!opts.transparent, side: opts.side ?? THREE.FrontSide,
    depthWrite: opts.depthWrite ?? true,
  });
  if (opts.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
  return m;
}

const OUT_VERT = SKIN_HEAD + `
  uniform float uW, uOutline;
  void main() {` + SKIN_BEGIN + `
    vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
    vec3 n = normalize(normalMatrix * objectNormal);
    // push along the view-space normal, scaled by depth so the line is about uW pixels wide at any distance
    float k = uW * uOutline * clamp(-mv.z, 0.4, 60.0) * 0.0011;
    mv.xyz += n * k;
    gl_Position = projectionMatrix * mv;
  }`;
const OUT_FRAG = /* glsl */`
  uniform vec3 uInk;
  void main() {
    gl_FragColor = vec4(uInk, 1.0);
    #include <colorspace_fragment>
  }`;

const outlineCache = new Map();
export function outlineMat(width = 1) {
  if (!outlineCache.has(width)) outlineCache.set(width, new THREE.ShaderMaterial({
    uniforms: { uInk: SHARED.uInk, uOutline: SHARED.uOutline, uW: { value: width } },
    vertexShader: OUT_VERT, fragmentShader: OUT_FRAG, side: THREE.BackSide,
  }));
  return outlineCache.get(width);
}

/**
 * A mesh with an ink outline. width is in rough pixels at 1080p (1 = fine line, 3 = bold).
 * Returns a Group; group.userData.mesh is the coloured mesh.
 */
export function inked(geo, mat, width = 2.2) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat);
  g.add(m);
  if (STYLE.soft) { m.castShadow = true; m.receiveShadow = true; }
  else if (width > 0) { const o = new THREE.Mesh(geo, outlineMat(width)); o.renderOrder = -1; g.add(o); }
  g.userData.mesh = m;
  return g;
}
