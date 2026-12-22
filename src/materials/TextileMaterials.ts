import * as THREE from 'three';
import { COLOR_CHANNEL_INDEX, type ColorChannel, type ColorWaveState } from '../types';
import {
  getTiledTextureSet,
  type TextileTextureKind,
  type TextileTextureLibrary,
  type TextileTextureSet,
} from './TextileTextures';

export type ColorChannelInput = ColorChannel | number | 'multi' | 'always';

/**
 * Global shared uniforms bound into ALL textile MeshPhysicalMaterials,
 * Wool Fuzz Shells, Lacy Foliage, Grass, Rivers, Mist, and Sky Dome.
 */
export const colorWaveUniforms = {
  uTime: { value: 0 },
  uColorOrigins: {
    value: [
      new THREE.Vector3(0, 11, 98),  // 0 = red (Colorless Valley)
      new THREE.Vector3(-76, 8, 12), // 1 = green (Emerald Forest)
      new THREE.Vector3(78, 8, 18),  // 2 = blue (Azure Coast)
      new THREE.Vector3(0, 10, 12),  // 3 = yellow (Amber Village)
    ] as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3],
  },
  uColorRadii: { value: [14, 0, 0, 0] as [number, number, number, number] },
  uWindStrength: { value: 1.0 },
  uMicrofiberIntensity: { value: 1.0 },
  uPlayerPos: { value: new THREE.Vector3(0, 0, 98) },
  // Golden-hour sunset sun direction (behind-right of Great Tree)
  uSunDir: { value: new THREE.Vector3(0.32, 0.24, -0.92).normalize() },
  uSunColor: { value: new THREE.Color('#ffd08a') },
  // Height-based Valley Mist + Sun-Inscattering Aerial Perspective uniforms
  uFogColor: { value: new THREE.Color('#7a8ea8') },        // Cool misty slate-blue away from sun
  uSunFogColor: { value: new THREE.Color('#f4b87a') },     // Warm hazy peach-gold toward sun
  uMistColor: { value: new THREE.Color('#cad4e6') },       // Luminous cream-lavender canyon mist
  uMistHeight: { value: 9.8 },                             // Canyon/valley trough ceiling (y < ~10m)
  uMistDensity: { value: 0.48 },                           // Soft glowing mist fill in troughs
  uAerialDensity: { value: 0.0046 },                       // Distance aerial perspective curve
};

export interface AtmosphericFogOptions {
  fogColor?: THREE.ColorRepresentation;
  sunFogColor?: THREE.ColorRepresentation;
  mistColor?: THREE.ColorRepresentation;
  mistHeight?: number;
  mistDensity?: number;
  aerialDensity?: number;
}

/**
 * Syncs custom height-based valley mist & directional Mie sun-inscattering fog
 * across every world textile material and custom shader.
 */
export function syncAtmosphericFogUniforms(options: AtmosphericFogOptions): void {
  if (options.fogColor !== undefined) colorWaveUniforms.uFogColor.value.set(options.fogColor);
  if (options.sunFogColor !== undefined) colorWaveUniforms.uSunFogColor.value.set(options.sunFogColor);
  if (options.mistColor !== undefined) colorWaveUniforms.uMistColor.value.set(options.mistColor);
  if (options.mistHeight !== undefined) colorWaveUniforms.uMistHeight.value = options.mistHeight;
  if (options.mistDensity !== undefined) colorWaveUniforms.uMistDensity.value = options.mistDensity;
  if (options.aerialDensity !== undefined) colorWaveUniforms.uAerialDensity.value = options.aerialDensity;
}

export function resolveColorChannel(channel?: ColorChannelInput): number {
  if (channel === undefined || channel === 'always') return -1;
  if (channel === 'multi') return -2;
  if (typeof channel === 'number') return channel;
  return COLOR_CHANNEL_INDEX[channel];
}

/**
 * Reusable GLSL function for true cinema-grade Height-Based Valley Mist +
 * Directional Sun Mie Inscattering Aerial Perspective (shared across all materials).
 */
export const TLT_ATMOSPHERIC_FOG_GLSL = /* glsl */ `
vec3 tltApplyAtmosphericFog(
  vec3 col,
  vec3 worldPos,
  vec3 camPos,
  vec3 sunDir,
  vec3 coolFogCol,
  vec3 warmFogCol,
  vec3 mistCol,
  float mistHeight,
  float mistDensity,
  float aerialDensity,
  float time
) {
  vec3 toFrag = worldPos - camPos;
  float dist = length(toFrag);
  vec3 viewDir = dist > 0.001 ? toFrag / dist : vec3(0.0, 0.0, -1.0);
  float sunAlign = clamp(dot(viewDir, normalize(sunDir)), 0.0, 1.0);
  float miePhase = pow(sunAlign, 3.2);

  // 1. Directional distance aerial perspective: cool misty slate-blue away from sun -> warm peach-gold toward sun!
  float effDist = max(0.0, dist - 14.0);
  float aerialFactor = 1.0 - exp(-effDist * aerialDensity);
  // Subtle altitude thinning so sky-kissing peaks stay regal while veiled in blue-lavender distance haze
  float heightThin = exp(-max(0.0, worldPos.y - 12.0) * 0.011);
  float distFogAmt = clamp(aerialFactor * (0.48 + 0.52 * heightThin), 0.0, 0.88);
  vec3 aerialColor = mix(coolFogCol, warmFogCol, miePhase * 0.82);

  // 2. Height-based canyon/valley trough mist (y < mistHeight fills gorges with luminous cream-lavender mist!)
  float belowMist = clamp((mistHeight - worldPos.y) / max(3.0, mistHeight * 0.85), 0.0, 1.0);
  float mistSwell = belowMist * belowMist * (3.0 - 2.0 * belowMist);
  float wispMod = 0.84 + 0.16 * sin(worldPos.x * 0.075 + time * 0.22) * cos(worldPos.z * 0.065 - time * 0.16);
  float mistDistRamp = smoothstep(5.0, 42.0, dist);
  float valleyMistAmt = clamp(mistSwell * mistDistRamp * mistDensity * wispMod, 0.0, 0.84);
  vec3 valleyMistCol = mix(mistCol, warmFogCol * 1.08, miePhase * 0.55);

  vec3 res = mix(col, valleyMistCol, valleyMistAmt);
  res = mix(res, aerialColor, distFogAmt);
  return res;
}
`;

export interface TextileMaterialOptions {
  color?: THREE.ColorRepresentation;
  sheenColor?: THREE.ColorRepresentation;
  sheen?: number;
  sheenRoughness?: number;
  roughness?: number;
  normalScale?: number;
  bumpScale?: number;
  repeat?: number | [number, number];
  colorChannel?: ColorChannelInput;
  fuzzStrength?: number;
  vertexColors?: boolean;
  side?: THREE.Side;
  flatShading?: boolean;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  alphaTest?: number;
  isEmissiveWindow?: boolean;
  windowGlowColor?: THREE.ColorRepresentation;
  /** Enables organic multi-scale world-space heather/moss tonal breakup (for Terrain) */
  macroBreakup?: boolean;
}

const CHANNEL_RING_TINTS = [
  new THREE.Color('#ff6e59'), // red
  new THREE.Color('#6ef08d'), // green
  new THREE.Color('#66d4ff'), // blue
  new THREE.Color('#ffd966'), // yellow
];

/**
 * Patches MeshPhysicalMaterial with:
 * 1. Spatial Color Restoration Wave (poetic frosted silver-blue & twilight-slate wool -> rich dyed yarn)
 * 2. Golden-hour backlit wool microfiber Fresnel rim-light
 * 3. True Height-Based Valley Mist + Directional Sun-Inscattering Aerial Perspective Fog
 * 4. Optional macro world-space velvety moss breakup on terrain (zero tiling grids or mud!)
 */
function attachTextileShaderHook(
  material: THREE.MeshPhysicalMaterial,
  channelNum: number,
  fuzzStrength: number,
  isEmissiveWindow: boolean,
  windowGlowColor: THREE.Color,
  macroBreakup: boolean
): void {
  const ringTint =
    channelNum >= 0 && channelNum <= 3
      ? CHANNEL_RING_TINTS[channelNum].clone()
      : new THREE.Color('#ffe08c');

  const cacheKey = `tlt_textile_v3_ch${channelNum}_win${isEmissiveWindow ? 1 : 0}_mb${macroBreakup ? 1 : 0}`;
  material.customProgramCacheKey = () => cacheKey;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = colorWaveUniforms.uTime;
    shader.uniforms.uColorOrigins = colorWaveUniforms.uColorOrigins;
    shader.uniforms.uColorRadii = colorWaveUniforms.uColorRadii;
    shader.uniforms.uMicrofiberIntensity = colorWaveUniforms.uMicrofiberIntensity;
    shader.uniforms.uSunDir = colorWaveUniforms.uSunDir;
    shader.uniforms.uSunColor = colorWaveUniforms.uSunColor;
    shader.uniforms.uTltFogColor = colorWaveUniforms.uFogColor;
    shader.uniforms.uTltSunFogColor = colorWaveUniforms.uSunFogColor;
    shader.uniforms.uTltMistColor = colorWaveUniforms.uMistColor;
    shader.uniforms.uTltMistHeight = colorWaveUniforms.uMistHeight;
    shader.uniforms.uTltMistDensity = colorWaveUniforms.uMistDensity;
    shader.uniforms.uTltAerialDensity = colorWaveUniforms.uAerialDensity;
    shader.uniforms.uColorChannel = { value: channelNum };
    shader.uniforms.uFuzzStrength = { value: fuzzStrength };
    shader.uniforms.uEmissiveWindow = { value: isEmissiveWindow ? 1.0 : 0.0 };
    shader.uniforms.uWindowGlowColor = { value: windowGlowColor };
    shader.uniforms.uWaveRingTint = { value: ringTint };
    shader.uniforms.uMacroBreakup = { value: macroBreakup ? 1.0 : 0.0 };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vTltWorldPos;
varying vec3 vTltWorldNormal;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
vec4 tltWorldPos = vec4( transformed, 1.0 );
mat3 tltNMat = mat3( modelMatrix );
#ifdef USE_BATCHING
  tltWorldPos = batchingMatrix * tltWorldPos;
#endif
#ifdef USE_INSTANCING
  tltWorldPos = instanceMatrix * tltWorldPos;
  tltNMat = tltNMat * mat3( instanceMatrix );
#endif
tltWorldPos = modelMatrix * tltWorldPos;
vTltWorldPos = tltWorldPos.xyz;
vTltWorldNormal = normalize( tltNMat * objectNormal );`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vTltWorldPos;
varying vec3 vTltWorldNormal;
uniform float uTime;
uniform vec3 uColorOrigins[4];
uniform float uColorRadii[4];
uniform float uMicrofiberIntensity;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uTltFogColor;
uniform vec3 uTltSunFogColor;
uniform vec3 uTltMistColor;
uniform float uTltMistHeight;
uniform float uTltMistDensity;
uniform float uTltAerialDensity;
uniform float uColorChannel;
uniform float uFuzzStrength;
uniform float uEmissiveWindow;
uniform vec3 uWindowGlowColor;
uniform vec3 uWaveRingTint;
uniform float uMacroBreakup;

float tltHash21( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}

float tltNoise2D( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  vec2 u = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( tltHash21( i ), tltHash21( i + vec2( 1.0, 0.0 ) ), u.x ),
    mix( tltHash21( i + vec2( 0.0, 1.0 ) ), tltHash21( i + vec2( 1.0, 1.0 ) ), u.x ),
    u.y
  );
}

${TLT_ATMOSPHERIC_FOG_GLSL}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float tltWaveMask = 1.0;
float tltWaveRing = 0.0;
vec3 tltRingColor = uWaveRingTint;
{
  float edgeNoise = ( tltNoise2D( vTltWorldPos.xz * 0.21 + vec2( uTime * 0.14, -uTime * 0.11 ) ) - 0.5 ) * 3.6;
  vec3 chColors[4];
  chColors[0] = vec3( 1.0, 0.36, 0.26 );
  chColors[1] = vec3( 0.44, 0.94, 0.48 );
  chColors[2] = vec3( 0.36, 0.84, 1.0 );
  chColors[3] = vec3( 1.0, 0.80, 0.30 );

  if ( uColorChannel >= -0.5 ) {
    int ch = int( clamp( floor( uColorChannel + 0.5 ), 0.0, 3.0 ) );
    vec3 origin = uColorOrigins[0];
    float radius = uColorRadii[0];
    vec3 cTint = chColors[0];
    if ( ch == 1 ) { origin = uColorOrigins[1]; radius = uColorRadii[1]; cTint = chColors[1]; }
    else if ( ch == 2 ) { origin = uColorOrigins[2]; radius = uColorRadii[2]; cTint = chColors[2]; }
    else if ( ch == 3 ) { origin = uColorOrigins[3]; radius = uColorRadii[3]; cTint = chColors[3]; }

    vec3 d = vTltWorldPos - origin;
    float dist = length( vec3( d.x, d.y * 0.42, d.z ) ) + edgeNoise;
    if ( radius <= 0.05 ) {
      tltWaveMask = 0.0;
    } else {
      tltWaveMask = 1.0 - smoothstep( radius - 3.2, radius + 2.4, dist );
      float ringFade = smoothstep( 0.5, 4.5, radius ) * ( 1.0 - smoothstep( 228.0, 256.0, radius ) );
      float ringBand = 1.0 - smoothstep( 0.0, 4.5, abs( dist - radius ) );
      float sparkle = 0.55 + 0.45 * sin( vTltWorldPos.x * 4.5 + vTltWorldPos.z * 4.5 - uTime * 5.2 );
      tltWaveRing = ringBand * ringBand * ringFade * ( 0.72 + 0.58 * sparkle );
      tltRingColor = mix( vec3( 1.0, 0.88, 0.52 ), cTint, 0.55 );
    }
  } else if ( uColorChannel < -1.5 ) {
    tltWaveMask = 0.0;
    for ( int i = 0; i < 4; i++ ) {
      float radius = uColorRadii[i];
      if ( radius > 0.05 ) {
        vec3 d = vTltWorldPos - uColorOrigins[i];
        float dist = length( vec3( d.x, d.y * 0.42, d.z ) ) + edgeNoise;
        float m = 1.0 - smoothstep( radius - 3.6, radius + 2.6, dist );
        tltWaveMask = max( tltWaveMask, m );
        float ringFade = smoothstep( 0.5, 4.5, radius ) * ( 1.0 - smoothstep( 228.0, 256.0, radius ) );
        float ringBand = 1.0 - smoothstep( 0.0, 4.5, abs( dist - radius ) );
        float sparkle = 0.55 + 0.45 * sin( vTltWorldPos.x * 4.2 - vTltWorldPos.z * 4.2 + uTime * 5.2 );
        float rVal = ringBand * ringBand * ringFade * ( 0.72 + 0.58 * sparkle );
        if ( rVal > tltWaveRing ) {
          tltWaveRing = rVal;
          tltRingColor = mix( vec3( 1.0, 0.88, 0.52 ), chColors[i], 0.55 );
        }
      }
    }
  }

  // Soft organic dual-scale rotated world-space heather/moss breakup on terrain (zero tiling grids!)
  if ( uMacroBreakup > 0.5 ) {
    float macro1 = tltNoise2D( vTltWorldPos.xz * 0.038 );
    // Rotated secondary noise breaks up any UV axis alignment completely
    vec2 rotXZ = mat2( 0.80, -0.60, 0.60, 0.80 ) * vTltWorldPos.xz;
    float macro2 = tltNoise2D( rotXZ * 0.14 + vec2( 7.3, -4.1 ) );
    float microWool = tltNoise2D( rotXZ * 0.85 - vec2( 2.1, 5.7 ) );
    float dapple = 0.88 + 0.18 * macro1 + 0.09 * ( macro2 - 0.5 ) + 0.05 * ( microWool - 0.5 );
    vec3 mossShift = mix( vec3( 0.86, 1.03, 0.92 ), vec3( 1.02, 1.10, 0.80 ), macro1 );
    diffuseColor.rgb *= dapple * mossShift;

    // Enhance mossy-olive greens softly while keeping tan paths, cliff stone, and snow pure
    float greenOverRed = smoothstep( 0.003, 0.030, diffuseColor.g - diffuseColor.r * 1.02 );
    float greenOverBlue = smoothstep( 0.002, 0.025, diffuseColor.g - diffuseColor.b * 1.04 );
    float notSnow = 1.0 - smoothstep( 0.32, 0.50, dot( diffuseColor.rgb, vec3( 0.333 ) ) );
    float mossAmt = clamp( greenOverRed * greenOverBlue * notSnow, 0.0, 1.0 );
    vec3 oliveMoss = mix( vec3( 0.078, 0.162, 0.038 ), vec3( 0.185, 0.295, 0.068 ), macro1 );
    diffuseColor.rgb = mix( diffuseColor.rgb, max( diffuseColor.rgb * vec3( 0.94, 1.32, 0.88 ), oliveMoss ), mossAmt * 0.72 );
  }

  // Poetic cool frosted silver-blue & twilight-slate wool when unrestored (GRIS/Journey aesthetic — NEVER muddy brown!)
  float luma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  float percLuma = pow( clamp( luma, 0.0, 1.0 ), 0.58 );
  vec3 twilightSlate = vec3( 0.075, 0.105, 0.148 );
  vec3 frostedSilver = vec3( 0.42, 0.47, 0.54 );
  vec3 snowHint = vec3( 0.78, 0.83, 0.90 );
  vec3 coolFrostWool = mix( twilightSlate, frostedSilver, clamp( percLuma * 0.95 + 0.05, 0.0, 1.0 ) );
  coolFrostWool = mix( coolFrostWool, snowHint, smoothstep( 0.52, 0.82, percLuma ) );

  vec3 richRestored = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( uMacroBreakup > 0.5 ? 1.02 : 1.06 ) );
  diffuseColor.rgb = mix( coolFrostWool, richRestored, tltWaveMask );
}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
if ( uMacroBreakup > 0.5 ) {
  vec2 rRot = mat2( 0.80, -0.60, 0.60, 0.80 ) * vTltWorldPos.xz;
  float rNoise = tltNoise2D( rRot * 0.18 ) * 0.6 + tltNoise2D( rRot * 0.72 ) * 0.4;
  roughnessFactor = clamp( roughnessFactor + ( rNoise - 0.5 ) * 0.12, 0.84, 0.99 );
}`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if ( tltWaveRing > 0.001 ) {
  float wovenSparkle = 0.65 + 0.35 * sin( vTltWorldPos.x * 8.5 ) * sin( vTltWorldPos.z * 8.5 );
  totalEmissiveRadiance += tltRingColor * tltWaveRing * 1.45 * wovenSparkle;
}
if ( uEmissiveWindow > 0.5 ) {
  float flicker = 0.93 + 0.07 * sin( uTime * 2.9 + vTltWorldPos.x * 1.6 + vTltWorldPos.z * 1.4 );
  totalEmissiveRadiance += uWindowGlowColor * ( 0.08 + 1.65 * tltWaveMask * flicker );
}`
      )
      .replace(
        '#include <opaque_fragment>',
        `{
  // Golden-hour sunset backlit wool microfiber rim!
  vec3 tltViewDir = normalize( vViewPosition );
  float tltNdotV = clamp( dot( normalize( normal ), tltViewDir ), 0.0, 1.0 );
  float tltFresnel = pow( 1.0 - tltNdotV, 3.0 );
  float tltCamDist = length( vViewPosition );
  float tltDistFade = smoothstep( 165.0, 5.0, tltCamDist );

  vec3 tltWorldV = normalize( cameraPosition - vTltWorldPos );
  float tltSunBack = pow( clamp( dot( -tltWorldV, uSunDir ) * 0.5 + 0.5, 0.0, 1.0 ), 2.0 );
  float tltUpCatch = clamp( normalize( vTltWorldNormal ).y * 0.45 + 0.55, 0.15, 1.0 );
  float tltMicro = 0.78 + 0.22 * tltNoise2D( vTltWorldPos.xz * 10.5 + vTltWorldPos.y * 8.0 );

  vec3 tltWarmRim = mix( diffuseColor.rgb * 1.15 + vec3( 0.22, 0.15, 0.07 ), uSunColor * 1.32, 0.62 );
  vec3 tltCoolRim = vec3( 0.26, 0.36, 0.50 );
  vec3 tltFuzzTint = mix( tltCoolRim, tltWarmRim, 0.40 + 0.60 * tltSunBack );

  float tltFuzz = tltFresnel * tltDistFade * uFuzzStrength * uMicrofiberIntensity * tltMicro * tltUpCatch;
  outgoingLight += tltFuzzTint * tltFuzz * ( 0.14 + 0.38 * tltSunBack );

  // Height-based valley/canyon mist + directional sun Mie inscattering aerial perspective!
  outgoingLight = tltApplyAtmosphericFog(
    outgoingLight,
    vTltWorldPos,
    cameraPosition,
    uSunDir,
    uTltFogColor,
    uTltSunFogColor,
    uTltMistColor,
    uTltMistHeight,
    uTltMistDensity,
    uTltAerialDensity,
    uTime
  );
}
#include <opaque_fragment>`
      );
  };
}

function getSetForOptions(
  textures: TextileTextureLibrary | TextileTextureSet,
  kind: TextileTextureKind,
  repeat?: number | [number, number]
): TextileTextureSet {
  const baseSet: TextileTextureSet = 'albedo' in textures ? textures : textures[kind];

  if (!repeat) return baseSet;
  const rx = Array.isArray(repeat) ? repeat[0] : repeat;
  const ry = Array.isArray(repeat) ? repeat[1] : repeat;
  return getTiledTextureSet(baseSet, rx, ry);
}

export function createTextileMaterial(
  textures: TextileTextureLibrary | TextileTextureSet,
  kind: TextileTextureKind,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  const set = getSetForOptions(textures, kind, options.repeat);
  const normalAmp = options.normalScale ?? 1.25;
  const baseColor = new THREE.Color(options.color ?? '#d8d4cc');

  const sheenCol = options.sheenColor
    ? new THREE.Color(options.sheenColor)
    : baseColor.clone().lerp(new THREE.Color('#f4d29b'), 0.34);

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    map: set.albedo,
    normalMap: set.normalMap,
    normalScale: new THREE.Vector2(normalAmp, normalAmp),
    bumpMap: set.bumpMap,
    bumpScale: options.bumpScale ?? 0.042,
    roughnessMap: set.roughnessMap,
    roughness: options.roughness ?? 0.92,
    metalness: 0.0,
    sheen: options.sheen ?? 0.80,
    sheenRoughness: options.sheenRoughness ?? 0.78,
    sheenColor: sheenCol,
    vertexColors: options.vertexColors ?? false,
    side: options.side ?? THREE.FrontSide,
    flatShading: options.flatShading ?? false,
    emissive: options.emissive ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 1.0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1.0,
    alphaTest: options.alphaTest ?? 0,
  });

  const channelNum = resolveColorChannel(options.colorChannel);
  const windowGlow = new THREE.Color(options.windowGlowColor ?? '#ffad38');
  attachTextileShaderHook(
    mat,
    channelNum,
    options.fuzzStrength ?? 1.0,
    options.isEmissiveWindow ?? false,
    windowGlow,
    options.macroBreakup ?? false
  );

  return mat;
}

/**
 * Velvety micro-scale mossy-wool terrain material (zero snail-shells, zero tiles!).
 */
export function createTerrainMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  let repeat: [number, number] = [96, 96];
  if (options.repeat !== undefined) {
    const rx = Array.isArray(options.repeat) ? options.repeat[0] : options.repeat;
    const ry = Array.isArray(options.repeat) ? options.repeat[1] : options.repeat;
    repeat = [Math.max(rx, 88), Math.max(ry, 88)];
  }
  return createTextileMaterial(textures, 'woven', {
    color: '#e2dfd6',
    sheenColor: '#d0d9a2',
    sheen: 0.68,
    sheenRoughness: 0.86,
    roughness: 0.96,
    vertexColors: true,
    colorChannel: 'multi',
    fuzzStrength: 0.50,
    macroBreakup: true,
    ...options,
    // Enforce subtle velvety wool relief (zero grazing-angle polka-dot grid even if caller passes higher defaults!)
    normalScale: Math.min(options.normalScale ?? 0.30, 0.34),
    bumpScale: Math.min(options.bumpScale ?? 0.014, 0.022),
    repeat,
  });
}

export function createKnitMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'knit', {
    color: '#d8d1c4',
    sheen: 0.86,
    sheenRoughness: 0.74,
    roughness: 0.91,
    normalScale: 1.35,
    bumpScale: 0.048,
    repeat: [2, 2],
    fuzzStrength: 1.05,
    ...options,
  });
}

export function createCableMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'cable', {
    color: '#a4a6ad',
    sheen: 0.82,
    sheenRoughness: 0.78,
    roughness: 0.93,
    normalScale: 1.35,
    bumpScale: 0.052,
    repeat: [3, 3],
    fuzzStrength: 0.9,
    ...options,
  });
}

export function createFeltMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'felt', {
    color: '#ddd7ca',
    sheen: 0.92,
    sheenRoughness: 0.7,
    roughness: 0.93,
    normalScale: 1.05,
    bumpScale: 0.036,
    repeat: [2, 2],
    fuzzStrength: 1.15,
    ...options,
  });
}

export function createStitchFabricMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'stitched', {
    color: '#d4c4ab',
    sheen: 0.82,
    sheenRoughness: 0.78,
    roughness: 0.92,
    normalScale: 1.2,
    bumpScale: 0.042,
    repeat: [2, 2],
    fuzzStrength: 0.88,
    ...options,
  });
}

export function createBarkYarnMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'barkYarn', {
    color: '#6b4d38',
    sheenColor: '#cfa97f',
    sheen: 0.78,
    sheenRoughness: 0.84,
    roughness: 0.95,
    normalScale: 1.4,
    bumpScale: 0.055,
    repeat: [2, 4],
    fuzzStrength: 0.82,
    ...options,
  });
}

export function createPetalMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'petal', {
    color: '#e8b948',
    sheen: 0.92,
    sheenRoughness: 0.66,
    roughness: 0.85,
    normalScale: 1.05,
    bumpScale: 0.032,
    repeat: [1, 1],
    side: THREE.DoubleSide,
    colorChannel: 'green',
    fuzzStrength: 1.1,
    ...options,
  });
}

export function createYarnHeroMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'knit', {
    color: '#c2241d',
    sheenColor: '#ffad69',
    sheen: 0.90,
    sheenRoughness: 0.68,
    roughness: 0.89,
    normalScale: 1.4,
    bumpScale: 0.052,
    repeat: [3, 3],
    colorChannel: -1, // Always rich amigurumi crimson!
    fuzzStrength: 1.25,
    ...options,
  });
}

export interface ButtonMaterialOptions {
  color?: THREE.ColorRepresentation;
  roughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  metalness?: number;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
}

export function createButtonMaterial(
  options: ButtonMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: options.color ?? '#141010',
    roughness: options.roughness ?? 0.16,
    metalness: options.metalness ?? 0.05,
    clearcoat: options.clearcoat ?? 0.95,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.08,
    reflectivity: 0.86,
    emissive: options.emissive ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 1.0,
  });
}

export function createEmbroideredWindowMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'stitched', {
    color: '#5f5248',
    sheenColor: '#ffd98e',
    sheen: 0.82,
    sheenRoughness: 0.74,
    roughness: 0.88,
    normalScale: 0.95,
    bumpScale: 0.032,
    repeat: [1, 1],
    colorChannel: 'yellow',
    isEmissiveWindow: true,
    windowGlowColor: '#ffb344',
    fuzzStrength: 0.72,
    ...options,
  });
}

// ============================================================================
// ULTRA-DELICATE TIGHT BACKLIT WOOL FUZZ SHELLS (Zero blocky spikes!)
// ============================================================================

export interface WoolFuzzOptions {
  /** Base wool hair tint */
  color?: THREE.ColorRepresentation;
  /** Sun-backlit golden silhouette halo color */
  rimColor?: THREE.ColorRepresentation;
  /** Maximum stray-fiber extrusion length — strictly clamped to ultra-fine 0.004..0.022m! */
  length?: number;
  /** Number of concentric soft velvet shells (3..4 recommended, default 4) */
  layers?: number;
  /** High-frequency stray fiber density scale (default 1.2) */
  density?: number;
  /** Master alpha multiplier for silky fuzz wisps (default 0.56) */
  opacity?: number;
  /** Spatial Color Restoration Wave channel (default 'always') */
  colorChannel?: ColorChannelInput;
  /** Subtle breeze shimmer amplitude (default 0.003) */
  windAmplitude?: number;
}

export interface WoolFuzzLayerOptions extends WoolFuzzOptions {
  layerT?: number;
  shellOffset?: number;
}

/**
 * Ultra-fine backlit velvet wool fuzz shell material:
 * - Tight extrusion (clamped 0.004m..0.020m) so thin scarves/ribbons NEVER spike or blow apart!
 * - High-frequency silky stray wool wisps with warm golden Fresnel rim glow.
 */
export function createWoolFuzzMaterial(
  options: WoolFuzzLayerOptions = {}
): THREE.ShaderMaterial {
  const layerT = options.layerT ?? 0.55;
  // Strictly clamp extrusion so even callers passing legacy 0.05..0.09 get delicate stop-motion fuzz!
  const rawMax = options.length ?? 0.016;
  const maxLen = Math.min(0.020, Math.max(0.004, rawMax));
  const shellOffset = Math.min(0.020, options.shellOffset ?? maxLen * layerT);
  const channelNum = resolveColorChannel(options.colorChannel ?? 'always');

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorOrigins: colorWaveUniforms.uColorOrigins,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uWindStrength: colorWaveUniforms.uWindStrength,
      uMicrofiberIntensity: colorWaveUniforms.uMicrofiberIntensity,
      uSunDir: colorWaveUniforms.uSunDir,
      uSunColor: colorWaveUniforms.uSunColor,
      uTltFogColor: colorWaveUniforms.uFogColor,
      uTltSunFogColor: colorWaveUniforms.uSunFogColor,
      uTltMistColor: colorWaveUniforms.uMistColor,
      uTltMistHeight: colorWaveUniforms.uMistHeight,
      uTltMistDensity: colorWaveUniforms.uMistDensity,
      uTltAerialDensity: colorWaveUniforms.uAerialDensity,
      uColorChannel: { value: channelNum },
      uBaseColor: { value: new THREE.Color(options.color ?? '#c82b24') },
      uRimColor: { value: new THREE.Color(options.rimColor ?? '#ffd584') },
      uShellOffset: { value: shellOffset },
      uLayerT: { value: layerT },
      uDensity: { value: options.density ?? 1.25 },
      uOpacity: { value: Math.min(0.68, options.opacity ?? 0.56) },
      uWindAmp: { value: Math.min(0.004, options.windAmplitude ?? 0.0025) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      uniform float uMicrofiberIntensity;
      uniform float uShellOffset;
      uniform float uLayerT;
      uniform float uWindAmp;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      void main() {
        vLocalPos = position;

        // Safe normalized normal extrusion (guards against zero normals on degenerate edges)
        float nLen = length(normal);
        vec3 n = nLen > 0.0001 ? (normal / nLen) : vec3(0.0, 1.0, 0.0);
        float densityScale = clamp(uMicrofiberIntensity, 0.4, 1.2);
        vec3 displaced = position + n * (uShellOffset * densityScale);

        vec4 worldPos = vec4(displaced, 1.0);
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
          nMat = nMat * mat3(instanceMatrix);
        #endif
        worldPos = modelMatrix * worldPos;

        float tipFlex = uLayerT * uLayerT;
        float sway = sin(worldPos.x * 6.0 + worldPos.z * 5.0 + uTime * 2.2) * uWindAmp * uWindStrength * tipFlex;
        worldPos.x += sway;
        worldPos.z += sway * 0.6;

        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(nMat * n);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uTltMistColor;
      uniform float uTltMistHeight;
      uniform float uTltMistDensity;
      uniform float uTltAerialDensity;
      uniform float uColorChannel;
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform float uLayerT;
      uniform float uDensity;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      ${TLT_ATMOSPHERIC_FOG_GLSL}

      float hash31(vec3 p) {
        p = fract(p * vec3(443.8975, 397.2973, 491.1871));
        p += dot(p.zxy, p.yxz + 19.19);
        return fract(p.x * p.y * p.z);
      }

      float noise3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        return mix(
          mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
          mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
          u.z
        );
      }

      void main() {
        float camDist = length(cameraPosition - vWorldPos);
        float distFade = smoothstep(55.0, 7.0, camDist);
        if (distFade < 0.02) discard;

        // Strictly silhouette-hugging delicate velvet rim (never blurs the crochet face!)
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = abs(dot(N, V));
        float silhouette = pow(1.0 - ndv, 2.2);
        if (silhouette < 0.06) discard;

        // High-frequency fine wool-hair wisp texture (silky strands, never coarse blobs!)
        vec3 p = vLocalPos * (52.0 * uDensity);
        vec3 curl = vec3(
          noise3D(p * 0.25 + vec3(1.7, 0.0, 3.1)) - 0.5,
          noise3D(p * 0.25 + vec3(4.2, 2.9, 0.4)) - 0.5,
          noise3D(p * 0.25 + vec3(0.5, 5.1, 2.3)) - 0.5
        ) * (uLayerT * 1.4);
        float strandA = noise3D(p + curl);
        float strandB = noise3D(p * 2.1 - curl * 0.6 + vec3(7.1, 3.3, 9.4));
        float hairField = strandA * 0.6 + strandB * 0.4;

        float threshold = mix(0.42, 0.68, uLayerT);
        float hairMask = smoothstep(threshold, threshold + 0.22, hairField);
        if (hairMask < 0.02) discard;

        float sunBack = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 1.8);
        float sunDirect = clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0);

        float waveMask = 1.0;
        if (uColorChannel >= -0.5) {
          int ch = int(clamp(floor(uColorChannel + 0.5), 0.0, 3.0));
          vec3 origin = uColorOrigins[0];
          float radius = uColorRadii[0];
          if (ch == 1) { origin = uColorOrigins[1]; radius = uColorRadii[1]; }
          else if (ch == 2) { origin = uColorOrigins[2]; radius = uColorRadii[2]; }
          else if (ch == 3) { origin = uColorOrigins[3]; radius = uColorRadii[3]; }
          vec3 d = vWorldPos - origin;
          float dist = length(vec3(d.x, d.y * 0.42, d.z));
          waveMask = radius > 0.05 ? (1.0 - smoothstep(radius - 3.0, radius + 2.5, dist)) : 0.0;
        } else if (uColorChannel < -1.5) {
          waveMask = 0.0;
          for (int i = 0; i < 4; i++) {
            float radius = uColorRadii[i];
            if (radius > 0.05) {
              vec3 d = vWorldPos - uColorOrigins[i];
              float dist = length(vec3(d.x, d.y * 0.42, d.z));
              waveMask = max(waveMask, 1.0 - smoothstep(radius - 3.2, radius + 2.5, dist));
            }
          }
        }

        vec3 frostHair = vec3(0.45, 0.52, 0.62);
        vec3 dyedBase = mix(frostHair, uBaseColor, waveMask);
        vec3 baseLit = dyedBase * (0.45 + 0.55 * sunDirect);
        vec3 backlitGold = mix(uRimColor, uSunColor * 1.45, 0.60) * (0.55 + 1.15 * sunBack);
        vec3 finalCol = mix(baseLit, backlitGold, clamp(0.45 + 0.55 * silhouette * (0.5 + 0.5 * uLayerT), 0.0, 0.95));

        finalCol = tltApplyAtmosphericFog(
          finalCol,
          vWorldPos,
          cameraPosition,
          uSunDir,
          uTltFogColor,
          uTltSunFogColor,
          uTltMistColor,
          uTltMistHeight,
          uTltMistDensity,
          uTltAerialDensity,
          uTime
        );

        float layerAlpha = mix(0.85, 0.34, uLayerT);
        float alpha = hairMask * smoothstep(0.06, 0.65, silhouette) * layerAlpha * distFade * uOpacity * clamp(uMicrofiberIntensity, 0.35, 1.2);
        if (alpha < 0.015) discard;

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

/**
 * Wraps a THREE.Mesh with 3–4 tight, delicate backlit wool fuzz shells (0.004m..0.020m max).
 */
export function addWoolFuzzShells(
  mesh: THREE.Mesh,
  options: WoolFuzzOptions = {}
): THREE.Mesh[] {
  const layers = Math.max(2, Math.min(5, Math.round(options.layers ?? 4)));
  const maxLength = Math.min(0.020, Math.max(0.004, options.length ?? 0.016));
  const shells: THREE.Mesh[] = [];

  for (let i = 1; i <= layers; i++) {
    const layerT = i / layers;
    const shellMat = createWoolFuzzMaterial({
      ...options,
      length: maxLength,
      layerT,
      shellOffset: maxLength * Math.pow(layerT, 1.05),
    });
    const shellMesh = new THREE.Mesh(mesh.geometry, shellMat);
    shellMesh.name = `${mesh.name || 'WoolMesh'}_FuzzShell_${i}`;
    shellMesh.castShadow = false;
    shellMesh.receiveShadow = false;
    shellMesh.renderOrder = 2 + i;
    shellMesh.frustumCulled = mesh.frustumCulled;
    shellMesh.raycast = () => {};
    mesh.add(shellMesh);
    shells.push(shellMesh);
  }

  return shells;
}

export function updateTextileUniforms(
  dt: number,
  colorWaveState: ColorWaveState,
  microfiberDensity?: number,
  playerPos?: THREE.Vector3
): void {
  colorWaveUniforms.uTime.value += dt;

  const origins = colorWaveUniforms.uColorOrigins.value;
  origins[0].copy(colorWaveState.origins.red);
  origins[1].copy(colorWaveState.origins.green);
  origins[2].copy(colorWaveState.origins.blue);
  origins[3].copy(colorWaveState.origins.yellow);

  const radii = colorWaveUniforms.uColorRadii.value;
  radii[0] = colorWaveState.radii.red;
  radii[1] = colorWaveState.radii.green;
  radii[2] = colorWaveState.radii.blue;
  radii[3] = colorWaveState.radii.yellow;

  if (microfiberDensity !== undefined) {
    colorWaveUniforms.uMicrofiberIntensity.value = microfiberDensity;
  }
  if (playerPos) {
    colorWaveUniforms.uPlayerPos.value.copy(playerPos);
  }
}

export function updateWoolSunDirection(sunDir: THREE.Vector3, sunColor?: THREE.Color): void {
  colorWaveUniforms.uSunDir.value.copy(sunDir).normalize();
  if (sunColor) {
    colorWaveUniforms.uSunColor.value.copy(sunColor);
  }
}

export function setPlayerPositionUniform(pos: THREE.Vector3): void {
  colorWaveUniforms.uPlayerPos.value.copy(pos);
}

export function setWindStrengthUniform(strength: number): void {
  colorWaveUniforms.uWindStrength.value = strength;
}
