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
 * Global shared uniforms updated every frame and bound into all textile
 * MeshPhysicalMaterials, Wool Fuzz Shells, and custom YarnShaders.
 */
export const colorWaveUniforms = {
  uTime: { value: 0 },
  uColorOrigins: {
    value: [
      new THREE.Vector3(0, 6, 98),   // 0 = red (Colorless Valley)
      new THREE.Vector3(-76, 8, 12), // 1 = green (Emerald Forest)
      new THREE.Vector3(78, 8, 18),  // 2 = blue (Azure Coast)
      new THREE.Vector3(0, 10, 12),  // 3 = yellow (Amber Village)
    ] as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3],
  },
  uColorRadii: { value: [14, 0, 0, 0] as [number, number, number, number] },
  uWindStrength: { value: 1.0 },
  uMicrofiberIntensity: { value: 1.0 },
  uPlayerPos: { value: new THREE.Vector3(0, 0, 98) },
  // Golden-hour sunset sun direction (behind-right of Great Tree) synced from Lighting.ts
  uSunDir: { value: new THREE.Vector3(0.32, 0.24, -0.92).normalize() },
  uSunColor: { value: new THREE.Color('#ffbe66') },
};

export function resolveColorChannel(channel?: ColorChannelInput): number {
  if (channel === undefined || channel === 'always') return -1;
  if (channel === 'multi') return -2;
  if (typeof channel === 'number') return channel;
  return COLOR_CHANNEL_INDEX[channel];
}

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
 * 1. Spatial Color Restoration Wave (moody slate-oatmeal wool -> lush dyed yarn + glowing woven ring)
 * 2. Golden-hour sunset directional backlit wool microfiber Fresnel rim
 * 3. Optional macro world-space moss/heather tonal modulation (zero terrain tiling repetition)
 * 4. Optional warm amber embroidered cottage window glow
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

  const cacheKey = `tlt_textile_v2_ch${channelNum}_win${isEmissiveWindow ? 1 : 0}_mb${macroBreakup ? 1 : 0}`;
  material.customProgramCacheKey = () => cacheKey;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = colorWaveUniforms.uTime;
    shader.uniforms.uColorOrigins = colorWaveUniforms.uColorOrigins;
    shader.uniforms.uColorRadii = colorWaveUniforms.uColorRadii;
    shader.uniforms.uMicrofiberIntensity = colorWaveUniforms.uMicrofiberIntensity;
    shader.uniforms.uSunDir = colorWaveUniforms.uSunDir;
    shader.uniforms.uSunColor = colorWaveUniforms.uSunColor;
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
}`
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

  // Organic multi-scale world-space heather/moss breakup on terrain (zero tiling grids!)
  float tltGreenMask = 0.0;
  if ( uMacroBreakup > 0.5 ) {
    float macro1 = tltNoise2D( vTltWorldPos.xz * 0.045 );
    float macro2 = tltNoise2D( vTltWorldPos.xz * 0.14 + vec2( 7.3, -4.1 ) );
    float patchShade = 0.90 + 0.22 * macro1 + 0.10 * ( macro2 - 0.5 );
    // Cool spruce-moss shadows in hollows -> sunlit golden-olive moss on crests
    vec3 mossShift = mix( vec3( 0.84, 1.05, 0.88 ), vec3( 1.00, 1.14, 0.78 ), macro1 );
    diffuseColor.rgb *= patchShade * mossShift;

    // Evaluate Green channel wave specifically so restored Emerald Forest & meadows glow lush velvety moss-green
    float gRad = uColorRadii[1];
    if ( gRad > 0.05 ) {
      vec3 gd = vTltWorldPos - uColorOrigins[1];
      float gDist = length( vec3( gd.x, gd.y * 0.42, gd.z ) ) + edgeNoise;
      tltGreenMask = 1.0 - smoothstep( gRad - 3.6, gRad + 2.6, gDist );
    }
    // Isolate grassy/mossy wool ground (g > r and g > b) while preserving tan paths, grey cliff stone, & alpine snow
    float greenOverRed = smoothstep( 0.003, 0.032, diffuseColor.g - diffuseColor.r * 1.02 );
    float greenOverBlue = smoothstep( 0.002, 0.025, diffuseColor.g - diffuseColor.b * 1.04 );
    float notSnow = 1.0 - smoothstep( 0.30, 0.48, dot( diffuseColor.rgb, vec3( 0.333 ) ) );
    float mossLiftAmt = clamp( ( 0.65 + 0.35 * tltGreenMask ) * greenOverRed * greenOverBlue * notSnow, 0.0, 1.0 );
    // Linear-space velvety mossy-olive wool (#4d6b2d -> #74943e highlights)
    vec3 oliveMossWool = mix( vec3( 0.082, 0.175, 0.036 ), vec3( 0.195, 0.315, 0.068 ), macro1 );
    diffuseColor.rgb = mix( diffuseColor.rgb, max( diffuseColor.rgb * vec3( 0.95, 1.45, 0.86 ), oliveMossWool ), mossLiftAmt * 0.85 );
  }

  // Moody cool slate-oatmeal heather wool (linear space) before color restoration
  float luma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  float percLuma = pow( clamp( luma, 0.0, 1.0 ), 0.60 );
  vec3 slateOatmeal = mix( vec3( 0.085, 0.098, 0.112 ), vec3( 0.38, 0.37, 0.35 ), clamp( percLuma * 0.92 + 0.06, 0.0, 1.0 ) );
  // Deeply dyed wool richness when restored (keep terrain luminous olive-moss, never dark mud brown)
  float gammaRich = uMacroBreakup > 0.5 ? 1.02 : 1.10;
  vec3 richRestored = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( gammaRich ) );
  diffuseColor.rgb = mix( slateOatmeal, richRestored, tltWaveMask );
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
  totalEmissiveRadiance += uWindowGlowColor * ( 0.06 + 1.60 * tltWaveMask * flicker );
}`
      )
      .replace(
        '#include <opaque_fragment>',
        `{
  // Golden-hour sunset backlit wool microfiber rim!
  vec3 tltViewDir = normalize( vViewPosition );
  float tltNdotV = clamp( dot( normalize( normal ), tltViewDir ), 0.0, 1.0 );
  float tltFresnel = pow( 1.0 - tltNdotV, 3.2 );
  float tltCamDist = length( vViewPosition );
  float tltDistFade = smoothstep( 155.0, 6.0, tltCamDist );

  // Directional sunset backlight: silhouettes facing the low sun ignite with warm golden wool fuzz!
  vec3 tltWorldV = normalize( cameraPosition - vTltWorldPos );
  float tltSunBack = pow( clamp( dot( -tltWorldV, uSunDir ) * 0.5 + 0.5, 0.0, 1.0 ), 2.2 );
  float tltUpCatch = clamp( normalize( vTltWorldNormal ).y * 0.45 + 0.55, 0.15, 1.0 );
  float tltMicro = 0.72 + 0.28 * tltNoise2D( vTltWorldPos.xz * 9.5 + vTltWorldPos.y * 7.0 );

  vec3 tltWarmRim = mix( diffuseColor.rgb * 1.1 + vec3( 0.18, 0.12, 0.06 ), uSunColor * 1.25, 0.58 );
  vec3 tltCoolRim = vec3( 0.20, 0.28, 0.36 );
  vec3 tltFuzzTint = mix( tltCoolRim, tltWarmRim, 0.35 + 0.65 * tltSunBack );

  float tltFuzz = tltFresnel * tltDistFade * uFuzzStrength * uMicrofiberIntensity * tltMicro * tltUpCatch;
  outgoingLight += tltFuzzTint * tltFuzz * ( 0.16 + 0.34 * tltSunBack );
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

/**
 * Core wool/textile MeshPhysicalMaterial factory.
 */
export function createTextileMaterial(
  textures: TextileTextureLibrary | TextileTextureSet,
  kind: TextileTextureKind,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  const set = getSetForOptions(textures, kind, options.repeat);
  const normalAmp = options.normalScale ?? 1.35;
  const baseColor = new THREE.Color(options.color ?? '#d8cfc0');

  const sheenCol = options.sheenColor
    ? new THREE.Color(options.sheenColor)
    : baseColor.clone().lerp(new THREE.Color('#f0c888'), 0.32);

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    map: set.albedo,
    normalMap: set.normalMap,
    normalScale: new THREE.Vector2(normalAmp, normalAmp),
    bumpMap: set.bumpMap,
    bumpScale: options.bumpScale ?? 0.05,
    roughnessMap: set.roughnessMap,
    roughness: options.roughness ?? 0.92,
    metalness: 0.0,
    sheen: options.sheen ?? 0.78,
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
 * Open-world organic knitted moss & wool-stitch earth terrain material.
 * Zero checkerboard/waffle tiling + multi-scale macro heather breakup + multi-wave restoration!
 */
export function createTerrainMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  let repeat: [number, number] = [92, 92];
  if (options.repeat !== undefined) {
    const rx = Array.isArray(options.repeat) ? options.repeat[0] : options.repeat;
    const ry = Array.isArray(options.repeat) ? options.repeat[1] : options.repeat;
    repeat = [Math.max(rx, 84), Math.max(ry, 84)];
  }
  return createTextileMaterial(textures, 'woven', {
    color: '#dcd8ca',
    sheenColor: '#c9d494',
    sheen: 0.68,
    sheenRoughness: 0.84,
    roughness: 0.95,
    normalScale: 1.48,
    bumpScale: 0.056,
    vertexColors: true,
    colorChannel: 'multi',
    fuzzStrength: 0.6,
    macroBreakup: true,
    ...options,
    repeat,
  });
}

/**
 * Deep horizontal amigurumi crochet wool (bridges, mushrooms, cottages, scarves, moss cushions, hero props).
 */
export function createKnitMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'knit', {
    color: '#d4cab9',
    sheen: 0.86,
    sheenRoughness: 0.74,
    roughness: 0.91,
    normalScale: 1.55,
    bumpScale: 0.06,
    repeat: [2, 2],
    fuzzStrength: 1.1,
    ...options,
  });
}

/**
 * Sculptural braided cable-knit wool (mountains, cliffs, boulders, columns).
 */
export function createCableMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'cable', {
    color: '#9c968d',
    sheen: 0.82,
    sheenRoughness: 0.78,
    roughness: 0.93,
    normalScale: 1.6,
    bumpScale: 0.068,
    repeat: [3, 3],
    fuzzStrength: 0.95,
    ...options,
  });
}

/**
 * Plush mottled needle-felted wool (pine canopies, autumn crowns, clouds, boulders, villagers).
 */
export function createFeltMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'felt', {
    color: '#d9d0c0',
    sheen: 0.92,
    sheenRoughness: 0.7,
    roughness: 0.93,
    normalScale: 1.2,
    bumpScale: 0.045,
    repeat: [2, 2],
    fuzzStrength: 1.25,
    ...options,
  });
}

/**
 * Quilted patchwork fabric with visible cross-stitch seams (cottages, roofs, banners).
 */
export function createStitchFabricMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'stitched', {
    color: '#cfbda2',
    sheen: 0.82,
    sheenRoughness: 0.78,
    roughness: 0.92,
    normalScale: 1.3,
    bumpScale: 0.05,
    repeat: [2, 2],
    fuzzStrength: 0.9,
    ...options,
  });
}

/**
 * Twisted multi-strand yarn cordage (tree trunks, gnarled roots, ropes, bridge cables).
 */
export function createBarkYarnMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'barkYarn', {
    color: '#6b4c36',
    sheenColor: '#c9a67e',
    sheen: 0.78,
    sheenRoughness: 0.84,
    roughness: 0.95,
    normalScale: 1.55,
    bumpScale: 0.064,
    repeat: [2, 4],
    fuzzStrength: 0.85,
    ...options,
  });
}

/**
 * Embroidered satin-stitch flower petals & crocheted fern fronds.
 */
export function createPetalMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'petal', {
    color: '#e8b948',
    sheen: 0.92,
    sheenRoughness: 0.66,
    roughness: 0.85,
    normalScale: 1.15,
    bumpScale: 0.036,
    repeat: [1, 1],
    side: THREE.DoubleSide,
    colorChannel: 'green',
    fuzzStrength: 1.15,
    ...options,
  });
}

/**
 * Hero deep amigurumi crimson-yarn material for Stitch (always vibrant ruby-red with deep crochet relief).
 */
export function createYarnHeroMaterial(
  textures: TextileTextureLibrary,
  options: TextileMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return createTextileMaterial(textures, 'knit', {
    color: '#b4201c',
    sheenColor: '#ff965a',
    sheen: 0.88,
    sheenRoughness: 0.7,
    roughness: 0.89,
    normalScale: 1.65,
    bumpScale: 0.065,
    repeat: [3, 3],
    colorChannel: -1, // Always deep ruby crimson!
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

/**
 * Glossy dark glass-bead / lacquered wood button material (Stitch eyes, doorknobs, grapple buttons).
 */
export function createButtonMaterial(
  options: ButtonMaterialOptions = {}
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: options.color ?? '#161110',
    roughness: options.roughness ?? 0.18,
    metalness: options.metalness ?? 0.05,
    clearcoat: options.clearcoat ?? 0.92,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.1,
    reflectivity: 0.82,
    emissive: options.emissive ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 1.0,
  });
}

/**
 * Embroidered cottage window material igniting warm cozy amber when Yellow returns.
 */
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
    normalScale: 1.0,
    bumpScale: 0.035,
    repeat: [1, 1],
    colorChannel: 'yellow',
    isEmissiveWindow: true,
    windowGlowColor: '#ffad38',
    fuzzStrength: 0.75,
    ...options,
  });
}

// ============================================================================
// REAL 3D MULTI-LAYER SHELL WOOL FUZZ SYSTEM (Backlit Stop-Motion Stray Hairs!)
// ============================================================================

export interface WoolFuzzOptions {
  /** Base wool hair tint (should roughly match underlying yarn/moss hue) */
  color?: THREE.ColorRepresentation;
  /** Sun-backlit golden silhouette halo color */
  rimColor?: THREE.ColorRepresentation;
  /** Maximum stray-fiber extrusion length in world/local units (default 0.055) */
  length?: number;
  /** Number of concentric extruded fuzz shells (4..5 recommended, default 4) */
  layers?: number;
  /** Fiber density / frequency scale (higher = finer wool hairs, default 1.0) */
  density?: number;
  /** Master alpha multiplier for fuzz wisps (default 0.72) */
  opacity?: number;
  /** Spatial Color Restoration Wave channel (default 'always' for hero Stitch) */
  colorChannel?: ColorChannelInput;
  /** Subtle breeze flutter amplitude for outer tips (default 0.008) */
  windAmplitude?: number;
}

export interface WoolFuzzLayerOptions extends WoolFuzzOptions {
  /** Normalized layer height 0..1 (1 = outermost stray hair tips) */
  layerT?: number;
  /** Explicit vertex-normal offset distance for this shell */
  shellOffset?: number;
}

/**
 * Creates a single extruded wool stray-fiber shell ShaderMaterial with:
 * - Organic 3D curling wool-hair wisp cutouts that taper sparser toward outer tips
 * - Radiant golden-hour sunset rim backlighting (glowing silhouette fuzz like Unravel!)
 * - Spatial Color Restoration Wave awareness & microfiber density scaling
 */
export function createWoolFuzzMaterial(
  options: WoolFuzzLayerOptions = {}
): THREE.ShaderMaterial {
  const layerT = options.layerT ?? 0.55;
  const maxLen = options.length ?? 0.055;
  const shellOffset = options.shellOffset ?? maxLen * layerT;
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
      uColorChannel: { value: channelNum },
      uBaseColor: { value: new THREE.Color(options.color ?? '#c82b24') },
      uRimColor: { value: new THREE.Color(options.rimColor ?? '#ffcb74') },
      uShellOffset: { value: shellOffset },
      uLayerT: { value: layerT },
      uDensity: { value: options.density ?? 1.0 },
      uOpacity: { value: options.opacity ?? 0.74 },
      uWindAmp: { value: options.windAmplitude ?? 0.008 },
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
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vLocalPos = position;

        // Extrude smoothly along vertex normal scaled by microfiber density setting
        float densityScale = clamp(uMicrofiberIntensity, 0.35, 1.35);
        vec3 n = normalize(normal);
        vec3 displaced = position + n * (uShellOffset * densityScale);

        vec4 worldPos = vec4(displaced, 1.0);
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
          nMat = nMat * mat3(instanceMatrix);
        #endif
        worldPos = modelMatrix * worldPos;

        // Gentle curling wool-hair droop & breeze shimmer on outer shells
        float tipFlex = uLayerT * uLayerT;
        float sway = sin(worldPos.x * 5.5 + worldPos.z * 4.5 + uTime * 2.4) * uWindAmp * uWindStrength * tipFlex;
        worldPos.x += sway;
        worldPos.z += sway * 0.65;
        worldPos.y -= uShellOffset * 0.14 * tipFlex;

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
      uniform float uColorChannel;
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform float uLayerT;
      uniform float uDensity;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec2 vUv;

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
        // Distance LOD fade so far objects stay crisp and cheap
        float camDist = length(cameraPosition - vWorldPos);
        float distFade = smoothstep(85.0, 12.0, camDist);
        if (distFade < 0.02) discard;

        // Curling 3D stray-wool hair strands (independent of UVs so Lathe/Tube/Sphere all work seamlessly!)
        vec3 p = vLocalPos * (26.0 * uDensity);
        // Domain-curl the fiber column slightly as uLayerT rises so hairs curve organically!
        vec3 curl = vec3(
          noise3D(p * 0.35 + vec3(1.7, 0.0, 3.1)) - 0.5,
          noise3D(p * 0.35 + vec3(4.2, 2.9, 0.4)) - 0.5,
          noise3D(p * 0.35 + vec3(0.5, 5.1, 2.3)) - 0.5
        ) * (uLayerT * 2.4);
        float strandA = noise3D(p + curl);
        float strandB = noise3D(p * 1.95 - curl * 0.7 + vec3(7.1, 3.3, 9.4));
        float hairField = strandA * 0.62 + strandB * 0.38;

        // Hair tips grow progressively sparser & wispier on outer shells!
        float threshold = mix(0.46, 0.74, pow(uLayerT, 0.9));
        float hairMask = smoothstep(threshold, threshold + 0.14, hairField);
        if (hairMask < 0.03) discard;

        // View & sun backlighting (silhouette stray hairs glow bright golden-amber!)
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = abs(dot(N, V));
        float silhouette = pow(1.0 - ndv, 1.55);
        float sunBack = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 1.9);
        float sunDirect = clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0);

        // Color restoration wave awareness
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

        vec3 ivoryHair = vec3(0.46, 0.44, 0.41);
        vec3 dyedBase = mix(ivoryHair, uBaseColor, waveMask);
        // Subtle ambient occlusion near the yarn root, glowing golden sunset light at stray tips!
        float tipLift = mix(0.55, 1.25, uLayerT);
        vec3 baseLit = dyedBase * (0.35 + 0.65 * sunDirect) * tipLift;
        vec3 backlitGold = mix(uRimColor, uSunColor * 1.45, 0.55) * (0.45 + 1.15 * sunBack) * (0.35 + 0.65 * uLayerT);
        vec3 finalCol = mix(baseLit, backlitGold, clamp(silhouette * (0.55 + 0.45 * uLayerT), 0.0, 0.92));

        // Emphasize fuzz along silhouettes while keeping center surface crisp & crochet-readable
        float angleAlpha = mix(0.24, 1.0, smoothstep(0.05, 0.72, silhouette));
        float layerAlpha = mix(0.95, 0.48, uLayerT);
        float alpha = hairMask * angleAlpha * layerAlpha * distFade * uOpacity * clamp(uMicrofiberIntensity, 0.3, 1.3);

        if (alpha < 0.02) discard;

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * Wraps any THREE.Mesh with 4–5 concentric stray-wool fuzz shells that share the exact
 * same BufferGeometry (so even dynamically animated Verlet scarves & trailing yarn cords
 * inherit real-time backlit 3D wool fuzz automatically!).
 */
export function addWoolFuzzShells(
  mesh: THREE.Mesh,
  options: WoolFuzzOptions = {}
): THREE.Mesh[] {
  const layers = Math.max(2, Math.min(6, Math.round(options.layers ?? 4)));
  const maxLength = options.length ?? 0.055;
  const shells: THREE.Mesh[] = [];

  for (let i = 1; i <= layers; i++) {
    const layerT = i / layers;
    const shellMat = createWoolFuzzMaterial({
      ...options,
      layerT,
      shellOffset: maxLength * Math.pow(layerT, 1.12),
    });
    const shellMesh = new THREE.Mesh(mesh.geometry, shellMat);
    shellMesh.name = `${mesh.name || 'WoolMesh'}_FuzzShell_${i}`;
    shellMesh.castShadow = false;
    shellMesh.receiveShadow = false;
    shellMesh.renderOrder = 2 + i;
    shellMesh.frustumCulled = mesh.frustumCulled;
    // Prevent raycasting or physics bounds confusion
    shellMesh.raycast = () => {};
    mesh.add(shellMesh);
    shells.push(shellMesh);
  }

  return shells;
}

/**
 * Synchronizes global time, color restoration wave origins/radii, microfiber density,
 * and optional player position across every textile material, fuzz shell, and yarn shader.
 */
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
