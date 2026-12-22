import * as THREE from 'three';
import {
  addWoolFuzzShells,
  colorWaveUniforms,
  createWoolFuzzMaterial,
  resolveColorChannel,
  syncAtmosphericFogUniforms,
  TLT_ATMOSPHERIC_FOG_GLSL,
  type AtmosphericFogOptions,
  type ColorChannelInput,
  type WoolFuzzOptions,
} from './TextileMaterials';
import type { TextileTextureLibrary } from './TextileTextures';

export {
  addWoolFuzzShells,
  createWoolFuzzMaterial,
  syncAtmosphericFogUniforms,
  type AtmosphericFogOptions,
  type WoolFuzzOptions,
};

/**
 * Shared atmospheric uniforms synced with Lighting.ts (shares exact references
 * with colorWaveUniforms so every world material & custom shader breathes as one!).
 */
export const yarnAtmosphereUniforms = {
  uSunDir: colorWaveUniforms.uSunDir,
  uSunColor: colorWaveUniforms.uSunColor,
  uFogColor: colorWaveUniforms.uFogColor,
  uSunFogColor: colorWaveUniforms.uSunFogColor,
  uMistColor: colorWaveUniforms.uMistColor,
  uMistHeight: colorWaveUniforms.uMistHeight,
  uMistDensity: colorWaveUniforms.uMistDensity,
  uAerialDensity: colorWaveUniforms.uAerialDensity,
  uFogDensity: { value: 0.0018 },
};

export function syncYarnShaderFog(fog: THREE.FogExp2 | null): void {
  if (!fog) {
    yarnAtmosphereUniforms.uFogDensity.value = 0.0;
    return;
  }
  yarnAtmosphereUniforms.uFogDensity.value = fog.density;
}

export function syncYarnShaderSun(sunDir: THREE.Vector3, sunColor?: THREE.Color): void {
  yarnAtmosphereUniforms.uSunDir.value.copy(sunDir).normalize();
  if (sunColor) {
    yarnAtmosphereUniforms.uSunColor.value.copy(sunColor);
  }
}

const SHARED_WAVE_GLSL = /* glsl */ `
float tltHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tltNoise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(tltHash21(i), tltHash21(i + vec2(1.0, 0.0)), u.x),
    mix(tltHash21(i + vec2(0.0, 1.0)), tltHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float tltFbm2D(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * tltNoise2D(p);
    p = rot * p * 2.04 + vec2(13.1, 7.7);
    a *= 0.5;
  }
  return v;
}

vec2 evalColorWave(vec3 worldPos, float channel, float time, vec3 origins[4], float radii[4]) {
  float edgeNoise = (tltNoise2D(worldPos.xz * 0.20 + vec2(time * 0.14, -time * 0.11)) - 0.5) * 3.4;
  float mask = 1.0;
  float ring = 0.0;

  if (channel >= -0.5) {
    int ch = int(clamp(floor(channel + 0.5), 0.0, 3.0));
    vec3 origin = origins[0];
    float radius = radii[0];
    if (ch == 1) { origin = origins[1]; radius = radii[1]; }
    else if (ch == 2) { origin = origins[2]; radius = radii[2]; }
    else if (ch == 3) { origin = origins[3]; radius = radii[3]; }

    vec3 d = worldPos - origin;
    float dist = length(vec3(d.x, d.y * 0.42, d.z)) + edgeNoise;
    if (radius <= 0.05) {
      mask = 0.0;
    } else {
      mask = 1.0 - smoothstep(radius - 3.2, radius + 2.4, dist);
      float ringFade = smoothstep(0.5, 4.0, radius) * (1.0 - smoothstep(228.0, 256.0, radius));
      float rBand = 1.0 - smoothstep(0.0, 4.5, abs(dist - radius));
      ring = rBand * rBand * ringFade;
    }
  } else if (channel < -1.5) {
    mask = 0.0;
    for (int i = 0; i < 4; i++) {
      float radius = radii[i];
      if (radius > 0.05) {
        vec3 d = worldPos - origins[i];
        float dist = length(vec3(d.x, d.y * 0.42, d.z)) + edgeNoise;
        float m = 1.0 - smoothstep(radius - 3.5, radius + 2.5, dist);
        mask = max(mask, m);
        float ringFade = smoothstep(0.5, 4.0, radius) * (1.0 - smoothstep(228.0, 256.0, radius));
        float rBand = 1.0 - smoothstep(0.0, 4.5, abs(dist - radius));
        ring = max(ring, rBand * rBand * ringFade);
      }
    }
  }
  return vec2(mask, ring);
}

${TLT_ATMOSPHERIC_FOG_GLSL}
`;

// ============================================================================
// 1. CINEMA GOLDEN-HOUR SUNSET SKY DOME (Blue-Periwinkle -> Rose-Peach -> Apricot Gold + Layered Clouds!)
// ============================================================================

export interface SunsetSkyOptions {
  zenithColor?: THREE.ColorRepresentation;
  midSkyColor?: THREE.ColorRepresentation;
  horizonColor?: THREE.ColorRepresentation;
  sunGlowColor?: THREE.ColorRepresentation;
}

export function createSunsetSkyDomeMaterial(
  options: SunsetSkyOptions = {}
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uSunDir: yarnAtmosphereUniforms.uSunDir,
      uSunColor: yarnAtmosphereUniforms.uSunColor,
      uZenithColor: { value: new THREE.Color(options.zenithColor ?? '#2e4f82') },
      uMidSkyColor: { value: new THREE.Color(options.midSkyColor ?? '#d4877e') },
      uHorizonColor: { value: new THREE.Color(options.horizonColor ?? '#ffbe70') },
      uSunGlowColor: { value: new THREE.Color(options.sunGlowColor ?? '#fff4cc') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uColorRadii[4];
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uZenithColor;
      uniform vec3 uMidSkyColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunGlowColor;

      varying vec3 vWorldDir;

      ${SHARED_WAVE_GLSL}

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunD = normalize(uSunDir);
        float elev = clamp(dir.y, -0.2, 1.0);
        float sunDot = clamp(dot(dir, sunD), 0.0, 1.0);

        // Rich atmospheric sunset right from the start; deepens & warms gently as world restores
        float restore = clamp(
          (uColorRadii[0] + uColorRadii[1] + uColorRadii[2] + uColorRadii[3]) / 720.0,
          0.0,
          1.0
        );

        // Away from sun = cool blue-periwinkle dusk; toward sun = rose-peach -> radiant apricot-gold!
        vec3 coolHorizon = vec3(0.46, 0.56, 0.72);
        vec3 warmHorizon = mix(uHorizonColor * 0.94, uHorizonColor * 1.08, restore);
        vec3 horizon = mix(coolHorizon, warmHorizon, smoothstep(-0.15, 0.85, dot(dir, sunD)));

        vec3 coolMid = vec3(0.32, 0.44, 0.68);
        vec3 warmMid = mix(uMidSkyColor * 0.92, uMidSkyColor * 1.08, restore);
        vec3 midSky = mix(coolMid, warmMid, pow(sunDot, 1.35));

        vec3 zenith = mix(uZenithColor * 0.90, uZenithColor * 1.08, restore);

        vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.22, max(elev, 0.0)));
        sky = mix(sky, zenith, smoothstep(0.18, 0.68, max(elev, 0.0)));

        // Below horizon blends softly into misty lavender-peach haze
        vec3 lowerMist = mix(vec3(0.45, 0.53, 0.66), warmHorizon * 0.78, pow(sunDot, 2.0));
        sky = mix(lowerMist, sky, smoothstep(-0.14, 0.04, elev));

        // Layered Mie sun glow + crisp golden sun disc (gentle, never giant blinding white blob!)
        float sunHalo = pow(sunDot, 6.0);
        float sunTight = pow(sunDot, 42.0);
        float sunDisc = smoothstep(0.9980, 0.9994, sunDot);
        sky += warmHorizon * sunHalo * 0.36;
        sky += uSunColor * sunTight * 0.58;
        sky = mix(sky, uSunGlowColor * 1.75, sunDisc);

        // Soft crepuscular golden light rays fanning behind the Great Tree
        float rayAngle = atan(dir.y - sunD.y, dir.x - sunD.x);
        float rays = pow(0.5 + 0.5 * sin(rayAngle * 13.0 + uTime * 0.05), 3.0)
          * pow(sunDot, 4.5) * smoothstep(-0.04, 0.10, elev) * (1.0 - smoothstep(0.26, 0.56, elev));
        sky += uSunGlowColor * rays * 0.14;

        // Multi-layered painterly sunset wool-cloud banks across the entire sky!
        if (elev > 0.015) {
          float drift = uTime * 0.010;
          // Layer A: High wispy backlit cirrus streaks
          vec2 uvHigh = dir.xz / (elev + 0.28);
          float h1 = tltFbm2D(uvHigh * vec2(0.42, 0.85) + vec2(drift * 0.7, drift * 0.2));
          float h2 = tltFbm2D(uvHigh * vec2(1.15, 1.75) - vec2(drift * 0.4, -drift * 0.15));
          float highMask = smoothstep(0.44, 0.78, h1 * 0.68 + h2 * 0.32)
            * smoothstep(0.04, 0.20, elev) * (1.0 - smoothstep(0.66, 0.96, elev));

          vec3 highCol = mix(vec3(0.68, 0.52, 0.62), vec3(1.05, 0.78, 0.52), smoothstep(0.2, 0.85, sunDot));
          sky = mix(sky, highCol, highMask * 0.48);

          // Layer B: Billowing sculpted sunset cumulus banks with glowing golden rims & rose-slate bellies
          vec2 uvLow = dir.xz / (elev + 0.16);
          float c1 = tltFbm2D(uvLow * vec2(0.55, 0.68) + vec2(drift, drift * 0.35));
          float c2 = tltFbm2D(uvLow * vec2(1.45, 1.55) - vec2(drift * 0.55, -drift * 0.22));
          // Directional offset sample toward sun for fake 3D self-shadowed cloud lighting!
          vec2 sunStep = normalize(sunD.xz + vec2(0.001)) * 0.14;
          float cSun = tltFbm2D((uvLow + sunStep) * vec2(0.55, 0.68) + vec2(drift, drift * 0.35));

          float cloudRaw = c1 * 0.72 + c2 * 0.28;
          float cloudAlpha = smoothstep(0.47, 0.72, cloudRaw)
            * smoothstep(0.02, 0.13, elev) * (1.0 - smoothstep(0.52, 0.86, elev));

          // Bright gold edge where cloud thins toward the sun, warm dusty plum/slate in dense belly
          float sunEdge = clamp((cloudRaw - cSun) * 2.4 + 0.5, 0.0, 1.0);
          float silverLining = pow(1.0 - smoothstep(0.46, 0.74, cloudRaw), 1.6) * pow(sunDot, 2.2);
          vec3 belly = mix(vec3(0.32, 0.36, 0.50), vec3(0.66, 0.38, 0.38), pow(sunDot, 1.5));
          vec3 litTop = mix(vec3(0.92, 0.66, 0.54), uSunGlowColor * 1.25, pow(sunDot, 2.4));
          vec3 cloudCol = mix(belly, litTop, smoothstep(0.28, 0.82, sunEdge * 0.65 + c2 * 0.35 + sunHalo * 0.35));
          cloudCol += uSunGlowColor * silverLining * 0.75;

          sky = mix(sky, cloudCol, cloudAlpha * 0.82);
        }

        gl_FragColor = vec4(sky, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
}

// ============================================================================
// 2. NEW: LACY BACKLIT KNITTED FOLIAGE SHADER (Great Tree 1,500+ tufts & Pines!)
// ============================================================================

export interface LacyFoliageOptions {
  /** Base leaf cluster tint (multiplied with per-instance color!) */
  color?: THREE.ColorRepresentation;
  /** Warm golden subsurface backlight tint when sunlight filters through the foliage */
  subsurfaceColor?: THREE.ColorRepresentation;
  /** Color Restoration Wave channel (default 'green' or 'multi') */
  colorChannel?: ColorChannelInput;
  /** Gentle leaf flutter amplitude in breeze (default 0.14) */
  windAmplitude?: number;
  /** Alpha cutoff for crisp feathered wool-leaf silhouette (default 0.36) */
  alphaCutoff?: number;
  /** Strength of golden backlit subsurface glow (default 0.85) */
  subsurfaceStrength?: number;
  /** Keep vibrant autumn colors subtly glowing even before full unlock (0..1, default 0.35 for Great Tree) */
  unrestoredWarmth?: number;
}

/**
 * Custom InstancedMesh shader for the Great Tree's 1,500+ lacy knitted foliage clusters
 * and dense evergreen pine bough tufts:
 * - Soft organic scalloped wool-leaf cluster silhouette (alpha-clipped lacy edges)
 * - Per-instance color gradient (crimson core -> burnt orange -> glowing sunset gold or pine spruce)
 * - Warm golden backlit subsurface translucency when facing the low sun
 * - Wind rustle + Spatial Color Wave + Height/Aerial atmospheric fog!
 */
export function createLacyFoliageMaterial(
  _textures?: TextileTextureLibrary,
  options: LacyFoliageOptions = {}
): THREE.ShaderMaterial {
  const channelNum = resolveColorChannel(options.colorChannel ?? 'multi');

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorOrigins: colorWaveUniforms.uColorOrigins,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uWindStrength: colorWaveUniforms.uWindStrength,
      uMicrofiberIntensity: colorWaveUniforms.uMicrofiberIntensity,
      uSunDir: yarnAtmosphereUniforms.uSunDir,
      uSunColor: yarnAtmosphereUniforms.uSunColor,
      uTltFogColor: yarnAtmosphereUniforms.uFogColor,
      uTltSunFogColor: yarnAtmosphereUniforms.uSunFogColor,
      uTltMistColor: yarnAtmosphereUniforms.uMistColor,
      uTltMistHeight: yarnAtmosphereUniforms.uMistHeight,
      uTltMistDensity: yarnAtmosphereUniforms.uMistDensity,
      uTltAerialDensity: yarnAtmosphereUniforms.uAerialDensity,
      uColorChannel: { value: channelNum },
      uBaseColor: { value: new THREE.Color(options.color ?? '#ffffff') },
      uSubsurfaceColor: { value: new THREE.Color(options.subsurfaceColor ?? '#ffb845') },
      uWindAmp: { value: options.windAmplitude ?? 0.14 },
      uAlphaCutoff: { value: options.alphaCutoff ?? 0.36 },
      uSubsurfaceStrength: { value: options.subsurfaceStrength ?? 0.90 },
      uUnrestoredWarmth: { value: options.unrestoredWarmth ?? 0.32 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      uniform float uWindAmp;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstColor;
      varying float vLocalSeed;

      void main() {
        vUv = uv;

        #ifdef USE_INSTANCING_COLOR
          vInstColor = instanceColor;
        #else
          vInstColor = vec3(1.0);
        #endif

        vec4 worldPos = vec4(position, 1.0);
        mat3 nMat = mat3(modelMatrix);
        vec3 instOrigin = vec3(0.0);

        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
          nMat = nMat * mat3(instanceMatrix);
          instOrigin = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #else
          instOrigin = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #endif
        worldPos = modelMatrix * worldPos;

        float seed = fract(sin(dot(instOrigin, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vLocalSeed = seed;

        // Soft breezy wool-foliage flutter around each cluster's attachment point
        float phase = instOrigin.x * 0.22 + instOrigin.z * 0.18 + uTime * (1.35 + seed * 0.5);
        float edgeFlex = length(uv - 0.5) * 2.0;
        worldPos.x += sin(phase) * uWindAmp * uWindStrength * edgeFlex;
        worldPos.y += cos(phase * 1.3 + seed * 6.28) * uWindAmp * 0.55 * uWindStrength * edgeFlex;
        worldPos.z += cos(phase * 0.85) * uWindAmp * 0.7 * uWindStrength * edgeFlex;

        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(nMat * normal);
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
      uniform vec3 uSubsurfaceColor;
      uniform float uAlphaCutoff;
      uniform float uSubsurfaceStrength;
      uniform float uUnrestoredWarmth;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstColor;
      varying float vLocalSeed;

      ${SHARED_WAVE_GLSL}

      void main() {
        // Organic scalloped lacy knitted leaf-cluster mask (5-7 clustered wool leaves, soft lacy gaps!)
        vec2 c = vUv * 2.0 - 1.0;
        float r = length(c);
        float angle = atan(c.y, c.x) + vLocalSeed * 6.2831;
        float petals = 0.78 + 0.18 * sin(angle * 5.0 + vLocalSeed * 4.0) + 0.10 * cos(angle * 8.0 - 1.2);
        float laceNoise = tltNoise2D(vUv * 8.5 + vec2(vLocalSeed * 17.3, vLocalSeed * 9.1));
        float shape = (petals - r) + (laceNoise - 0.48) * 0.28;
        // Tactile knitted-stitch herringbone micro-pattern across every foliage cluster (zero flat paper look!)
        float stitchV = sin(vUv.x * 38.0 + abs(vUv.y - 0.5) * 18.0);
        float stitchRow = sin(vUv.y * 42.0 + vLocalSeed * 6.28);
        float stitchMicro = stitchV * 0.55 + stitchRow * 0.45;
        float stitchGrid = sin(vUv.x * 34.0 + vUv.y * 12.0) * sin(vUv.y * 34.0 - vUv.x * 10.0);
        float alpha = smoothstep(-0.08, 0.16, shape + stitchGrid * 0.045);

        if (alpha < uAlphaCutoff) discard;

        // Distinct knitted yarn loop relief + center-to-tip & bottom-to-top AO shading!
        float radialAO = mix(0.62, 1.12, smoothstep(0.08, 0.88, r));
        float yarnPly = (0.78 + 0.22 * (0.5 + 0.5 * stitchMicro) + (laceNoise - 0.5) * 0.18) * radialAO;

        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = max(wave.x, uUnrestoredWarmth);
        float waveRing = wave.y;

        vec3 trueCol = uBaseColor * vInstColor * yarnPly;
        float luma = dot(trueCol, vec3(0.2126, 0.7152, 0.0722));
        // Deep moody twilight-spruce frosted wool (richer contrast, never washed-out pastel mint!)
        vec3 frostedCol = mix(vec3(0.045, 0.075, 0.115), vec3(0.30, 0.37, 0.44), clamp(pow(luma, 0.65) * 1.05, 0.0, 1.0));
        vec3 albedo = mix(frostedCol, trueCol, waveMask);

        // Two-sided painterly wool foliage lighting with strong crown-bottom-to-tip AO contrast!
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        float ndl = dot(N, L) * 0.52 + 0.48;
        float upLight = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float crownAO = mix(0.46, 1.08, smoothstep(0.05, 0.92, upLight * 0.72 + vUv.y * 0.28));
        vec3 coolShadow = mix(vec3(0.08, 0.13, 0.20), vec3(0.24, 0.30, 0.38), upLight);

        // Radiant golden sunset subsurface translucency glowing through lacy outer edges!
        float edgeThin = smoothstep(0.75, 0.15, shape);
        float backSun = pow(clamp(dot(-V, L) * 0.5 + 0.5, 0.0, 1.0), 2.1);
        float sssMask = (0.28 + 0.72 * edgeThin) * (0.28 + 0.72 * backSun);
        vec3 sssTint = mix(uSunColor * 0.85, uSubsurfaceColor * 1.25, waveMask);
        vec3 sssGlow = sssTint * albedo * 1.28 * sssMask * uSubsurfaceStrength;

        // Delicate backlit wool rim glow
        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.6);
        vec3 woolRim = mix(uSunColor * 0.65, uSubsurfaceColor * 1.2, waveMask) * rim * backSun * 0.28 * uMicrofiberIntensity;

        vec3 lit = albedo * crownAO * (coolShadow + 0.92 * ndl * uSunColor) + sssGlow + woolRim;

        if (waveRing > 0.001) {
          lit += vec3(1.0, 0.82, 0.38) * waveRing * 1.35;
        }

        lit = tltApplyAtmosphericFog(
          lit,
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

        gl_FragColor = vec4(lit, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });
}

// ============================================================================
// 3. DRIFTING LOW-LYING WOOL-COTTON CANYON MIST RIBBONS
// ============================================================================

export interface ValleyMistOptions {
  color?: THREE.ColorRepresentation;
  shadowColor?: THREE.ColorRepresentation;
  opacity?: number;
  speed?: number;
}

export function createValleyMistMaterial(
  options: ValleyMistOptions = {}
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uSunDir: yarnAtmosphereUniforms.uSunDir,
      uSunColor: yarnAtmosphereUniforms.uSunColor,
      uTltFogColor: yarnAtmosphereUniforms.uFogColor,
      uTltSunFogColor: yarnAtmosphereUniforms.uSunFogColor,
      uColor: { value: new THREE.Color(options.color ?? '#f7e4cd') },
      uShadowColor: { value: new THREE.Color(options.shadowColor ?? '#8da1be') },
      uOpacity: { value: options.opacity ?? 0.44 },
      uSpeed: { value: options.speed ?? 0.16 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSpeed;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        worldPos.y += sin(worldPos.x * 0.07 + uTime * uSpeed * 2.0) * 0.38;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTltSunFogColor;
      uniform vec3 uColor;
      uniform vec3 uShadowColor;
      uniform float uOpacity;
      uniform float uSpeed;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      ${SHARED_WAVE_GLSL}

      void main() {
        vec2 p1 = vWorldPos.xz * 0.044 + vec2(uTime * uSpeed * 0.14, uTime * uSpeed * 0.05);
        vec2 p2 = vWorldPos.xz * 0.092 - vec2(uTime * uSpeed * 0.09, -uTime * uSpeed * 0.06);
        float n1 = tltFbm2D(p1);
        float n2 = tltFbm2D(p2);
        float wisp = smoothstep(0.26, 0.78, n1 * 0.62 + n2 * 0.38);

        vec2 c = vUv * 2.0 - 1.0;
        float edgeFade = 1.0 - smoothstep(0.20, 1.0, length(c));

        float camDist = length(cameraPosition - vWorldPos);
        float nearFade = smoothstep(4.0, 16.0, camDist);

        vec3 V = normalize(cameraPosition - vWorldPos);
        float sunForward = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.2);
        vec3 col = mix(uShadowColor, uColor, smoothstep(0.30, 0.80, n2 + sunForward * 0.42));
        col += uSunColor * sunForward * 0.30;

        float alpha = wisp * edgeFade * nearFade * uOpacity;
        if (alpha < 0.01) discard;

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

// ============================================================================
// 4. FINE TAPERED EARTHY OLIVE-TO-GOLDEN WOOL GRASS SYSTEM (45k+ carpet!)
// ============================================================================

export interface WoolGrassOptions {
  baseColor?: THREE.ColorRepresentation;
  tipColor?: THREE.ColorRepresentation;
  ivoryBaseColor?: THREE.ColorRepresentation;
  ivoryTipColor?: THREE.ColorRepresentation;
  colorChannel?: ColorChannelInput;
  swayAmplitude?: number;
  playerPushRadius?: number;
}

export function createWoolGrassMaterial(
  _textures?: TextileTextureLibrary,
  options: WoolGrassOptions = {}
): THREE.ShaderMaterial {
  const channelNum = resolveColorChannel(options.colorChannel ?? 'green');

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorOrigins: colorWaveUniforms.uColorOrigins,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uWindStrength: colorWaveUniforms.uWindStrength,
      uMicrofiberIntensity: colorWaveUniforms.uMicrofiberIntensity,
      uPlayerPos: colorWaveUniforms.uPlayerPos,
      uSunDir: yarnAtmosphereUniforms.uSunDir,
      uSunColor: yarnAtmosphereUniforms.uSunColor,
      uTltFogColor: yarnAtmosphereUniforms.uFogColor,
      uTltSunFogColor: yarnAtmosphereUniforms.uSunFogColor,
      uTltMistColor: yarnAtmosphereUniforms.uMistColor,
      uTltMistHeight: yarnAtmosphereUniforms.uMistHeight,
      uTltMistDensity: yarnAtmosphereUniforms.uMistDensity,
      uTltAerialDensity: yarnAtmosphereUniforms.uAerialDensity,
      uColorChannel: { value: channelNum },
      // Rich earthy dark-olive moss base -> warm golden-green sunlit tips (ZERO neon lime!)
      uBaseColor: { value: new THREE.Color(options.baseColor ?? '#1b3419') },
      uTipColor: { value: new THREE.Color(options.tipColor ?? '#8b993a') },
      // Frosted silver-sage-blue wool tufts when unrestored (matches cool twilight palette!)
      uIvoryBase: { value: new THREE.Color(options.ivoryBaseColor ?? '#344452') },
      uIvoryTip: { value: new THREE.Color(options.ivoryTipColor ?? '#8c9aa6') },
      uSwayAmp: { value: options.swayAmplitude ?? 0.14 },
      uPushRadius: { value: options.playerPushRadius ?? 1.85 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      uniform vec3 uPlayerPos;
      uniform float uSwayAmp;
      uniform float uPushRadius;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstTint;
      varying float vTipMask;

      void main() {
        vUv = uv;
        vTipMask = clamp(uv.y, 0.0, 1.0);

        #ifdef USE_INSTANCING_COLOR
          vInstTint = instanceColor;
        #else
          vInstTint = vec3(1.0);
        #endif

        vec4 baseWorld = vec4(0.0, 0.0, 0.0, 1.0);
        #ifdef USE_INSTANCING
          baseWorld = modelMatrix * instanceMatrix * baseWorld;
        #else
          baseWorld = modelMatrix * baseWorld;
        #endif

        vec3 pos = position;
        float bendFactor = vTipMask * vTipMask;

        // Rolling natural breeze ripples across the mossy hills
        float gustPhase = baseWorld.x * 0.11 + baseWorld.z * 0.08 + uTime * 1.4;
        float gust = sin(gustPhase) * 0.65 + cos(baseWorld.z * 0.16 - uTime * 1.05) * 0.35;
        float flutter = sin(baseWorld.x * 0.75 + baseWorld.z * 0.65 + uTime * 3.2) * 0.15;
        float windDisp = (gust + flutter) * uSwayAmp * uWindStrength * bendFactor;

        vec4 worldPos = vec4(pos, 1.0);
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
        #endif
        worldPos = modelMatrix * worldPos;

        worldPos.x += windDisp;
        worldPos.z += windDisp * 0.55;
        worldPos.y -= abs(windDisp) * 0.18;

        // Gentle player parting as Stitch walks through moss/grass carpet
        vec2 toBlade = worldPos.xz - uPlayerPos.xz;
        float distP = length(toBlade);
        float heightDiff = abs(baseWorld.y - uPlayerPos.y);
        if (distP < uPushRadius && heightDiff < 2.2) {
          float push = (1.0 - smoothstep(0.15, uPushRadius, distP)) * bendFactor;
          vec2 pushDir = distP > 0.001 ? toBlade / distP : vec2(1.0, 0.0);
          worldPos.xz += pushDir * push * 0.40;
          worldPos.y -= push * 0.20;
        }

        vWorldPos = worldPos.xyz;

        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          nMat = nMat * mat3(instanceMatrix);
        #endif
        vWorldNormal = normalize(nMat * normal);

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
      uniform vec3 uTipColor;
      uniform vec3 uIvoryBase;
      uniform vec3 uIvoryTip;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vInstTint;
      varying float vTipMask;

      ${SHARED_WAVE_GLSL}

      void main() {
        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = wave.x;
        float waveRing = wave.y;

        // Subtle spun-wool blade texture
        float plyTwist = 0.88 + 0.12 * sin(vUv.y * 28.0 + vUv.x * 8.0);
        float strandEdge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);

        // Cool frosted sage-silver when unrestored -> earthy olive moss to warm sunlit gold-green tips!
        vec3 frostCol = mix(uIvoryBase, uIvoryTip, pow(vTipMask, 0.78));
        vec3 midOlive = mix(uBaseColor, vec3(0.09, 0.20, 0.045), 0.55);
        vec3 lushBase = mix(uBaseColor, midOlive, smoothstep(0.0, 0.55, vTipMask));
        vec3 lushCol = mix(lushBase, uTipColor, smoothstep(0.40, 1.0, vTipMask)) * mix(vec3(1.0), vInstTint, 0.45);
        vec3 albedo = mix(frostCol, lushCol, waveMask) * plyTwist;

        // Soft AO near roots, cool blue-slate ambient, warm golden sunset tips!
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, uSunDir) * 0.45 + 0.55;
        float rootAO = 0.42 + 0.58 * pow(vTipMask, 0.75);
        vec3 coolAmbient = mix(vec3(0.14, 0.20, 0.28), vec3(0.36, 0.40, 0.44), vTipMask);

        // Gentle warm golden sunset translucency through grass tips (controlled so cliff edges never blow out white!)
        float backLight = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 3.0);
        vec3 translucency = mix(vec3(0.30, 0.32, 0.30), vec3(0.42, 0.44, 0.14), waveMask)
          * uSunColor * backLight * pow(vTipMask, 1.6) * 0.38;

        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8);
        vec3 fuzzHalo = mix(vec3(0.32, 0.36, 0.38), uTipColor * 0.85 + uSunColor * 0.20, waveMask)
          * rim * (0.06 + 0.10 * vTipMask) * uMicrofiberIntensity;

        vec3 lit = albedo * rootAO * (coolAmbient + 0.76 * ndl * uSunColor) + translucency + fuzzHalo;
        lit *= (0.88 + 0.12 * strandEdge);

        if (waveRing > 0.001) {
          lit += vec3(0.45, 0.95, 0.42) * waveRing * 1.25;
        }

        lit = tltApplyAtmosphericFog(
          lit,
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

        gl_FragColor = vec4(lit, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });
}

// ============================================================================
// 5. SILKY MULTI-STRAND BRAIDED YARN RIVER & SPARKLING WATERFALL
// ============================================================================

export interface YarnWaterOptions {
  flowSpeed?: number;
  braidCount?: number;
  isWaterfall?: boolean;
  colorChannel?: ColorChannelInput;
  opacity?: number;
}

export function createYarnWaterMaterial(
  _textures?: TextileTextureLibrary,
  options: YarnWaterOptions = {}
): THREE.ShaderMaterial {
  const channelNum = resolveColorChannel(options.colorChannel ?? 'blue');

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorOrigins: colorWaveUniforms.uColorOrigins,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uMicrofiberIntensity: colorWaveUniforms.uMicrofiberIntensity,
      uSunDir: yarnAtmosphereUniforms.uSunDir,
      uSunColor: yarnAtmosphereUniforms.uSunColor,
      uTltFogColor: yarnAtmosphereUniforms.uFogColor,
      uTltSunFogColor: yarnAtmosphereUniforms.uSunFogColor,
      uTltMistColor: yarnAtmosphereUniforms.uMistColor,
      uTltMistHeight: yarnAtmosphereUniforms.uMistHeight,
      uTltMistDensity: yarnAtmosphereUniforms.uMistDensity,
      uTltAerialDensity: yarnAtmosphereUniforms.uAerialDensity,
      uColorChannel: { value: channelNum },
      uFlowSpeed: { value: options.flowSpeed ?? (options.isWaterfall ? 1.8 : 0.8) },
      uBraidCount: { value: options.braidCount ?? (options.isWaterfall ? 6.0 : 6.0) },
      uIsWaterfall: { value: options.isWaterfall ? 1.0 : 0.0 },
      uOpacity: { value: options.opacity ?? 0.95 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uColorChannel;
      uniform float uIsWaterfall;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);

        float blueRadius = uColorRadii[2];
        vec3 d = worldPos.xyz - uColorOrigins[2];
        float dist = length(vec3(d.x, d.y * 0.42, d.z));
        float flowActive = (uColorChannel < -0.5)
          ? 1.0
          : (blueRadius > 0.05 ? (1.0 - smoothstep(blueRadius - 3.0, blueRadius + 2.5, dist)) : 0.0);

        float ripple = sin(uv.y * 14.0 - uTime * 3.4 + uv.x * 6.0) * 0.05 * (0.3 + 0.7 * flowActive);
        if (uIsWaterfall > 0.5) {
          worldPos.xyz += normalize(mat3(modelMatrix) * normal) * ripple * 1.4;
        } else {
          worldPos.y += ripple;
        }

        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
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
      uniform float uFlowSpeed;
      uniform float uBraidCount;
      uniform float uIsWaterfall;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${SHARED_WAVE_GLSL}

      void main() {
        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = wave.x;
        float waveRing = wave.y;

        float flowActive = smoothstep(0.05, 0.9, waveMask);
        float flowOffset = uTime * uFlowSpeed * flowActive;

        vec2 ribbonCoord = uIsWaterfall > 0.5
          ? vec2(vUv.x * (uBraidCount * 2.1), vUv.y * 10.5 - flowOffset * 1.85)
          : vec2(
              vUv.x * (uBraidCount * 2.2) + sin(vWorldPos.z * 0.15 + vWorldPos.x * 0.11) * 0.32,
              vUv.y * 12.0 - flowOffset * 1.5
            );

        float meander = sin(ribbonCoord.y * 0.42 + vWorldPos.x * 0.12) * 0.16;
        float bx = fract(ribbonCoord.x + meander);
        float by = ribbonCoord.y;

        float bestH = 0.08;
        float bestStrand = 0.0;
        float bestPly = 0.0;
        float bestSlope = 0.0;

        for (int s = 0; s < 3; s++) {
          float fs = float(s);
          float phase = by * 2.9 + fs * 2.0943951;
          float center = 0.5 + sin(phase) * 0.25;
          float zOrder = cos(phase);
          float dx = bx - center;
          float dist = abs(dx);
          float width = 0.165;
          if (dist < width) {
            float normD = dist / width;
            float profile = sqrt(max(0.0, 1.0 - normD * normD));
            float plyAngle = by * 36.0 + dx * 28.0 * (fs == 1.0 ? -1.0 : 1.0);
            float ply = sin(plyAngle) * 0.14;
            float microFibers = sin(by * 82.0 - dx * 48.0) * 0.045;
            float h = profile * (0.52 + 0.34 * zOrder) + (ply + microFibers) * profile;
            if (h > bestH) {
              bestH = h;
              bestStrand = fs;
              bestPly = ply + microFibers;
              bestSlope = dx / width;
            }
          }
        }

        float worldRipple = sin(vWorldPos.x * 2.4 + vWorldPos.z * 2.0 - flowOffset * 3.2) * 0.04;

        // Luminous frosted glacier-blue yarn when frozen -> vibrant azure/turquoise silk yarn when flowing
        vec3 frozenDeep = vec3(0.24, 0.34, 0.46);
        vec3 frozenMid  = vec3(0.42, 0.54, 0.66);
        vec3 frozenFoam = vec3(0.72, 0.80, 0.88);

        vec3 azureIndigo   = vec3(0.015, 0.10, 0.30);
        vec3 azureCerulean = vec3(0.035, 0.28, 0.52);
        vec3 azureTeal     = vec3(0.10, 0.56, 0.72);

        vec3 strandFrozen = bestStrand < 0.5 ? frozenDeep : (bestStrand < 1.5 ? frozenMid : frozenFoam);
        vec3 strandAlive  = bestStrand < 0.5 ? azureIndigo : (bestStrand < 1.5 ? azureCerulean : azureTeal);

        float bankDist = min(vUv.x, 1.0 - vUv.x);
        float edgeStitch = (1.0 - smoothstep(0.02, 0.15, bankDist))
          * (0.55 + 0.45 * sin(by * 14.0)) * (0.55 + 0.45 * waveMask);
        float foamNoise = tltNoise2D(vec2(ribbonCoord.x * 2.4, by * 1.9));
        float plungeFoam = uIsWaterfall * smoothstep(1.2, 2.2, vUv.y) * (0.7 + 0.3 * foamNoise);
        float crestFoam = smoothstep(0.60, 0.86, foamNoise + uIsWaterfall * 0.28) * (0.45 + 0.55 * waveMask);
        float totalFoam = clamp(edgeStitch * 0.85 + crestFoam * 0.75 + plungeFoam * 0.92, 0.0, 1.0);

        strandAlive = mix(strandAlive, vec3(0.84, 0.93, 0.98), totalFoam * 0.84);
        strandFrozen = mix(strandFrozen, vec3(0.78, 0.86, 0.94), clamp(edgeStitch * 0.65 + plungeFoam * 0.75 + uIsWaterfall * 0.25, 0.0, 1.0));

        vec3 yarnCol = mix(strandFrozen, strandAlive, waveMask);
        float ao = 0.42 + 0.66 * clamp(bestH + worldRipple, 0.0, 1.0);
        yarnCol *= ao * (0.94 + bestPly * 0.6);

        vec3 N = normalize(vWorldNormal + vec3(bestSlope * 0.35, 0.0, bestPly * 0.4));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, uSunDir) * 0.48 + 0.52;
        vec3 H = normalize(uSunDir + V);
        float silkSheen = pow(max(dot(N, H), 0.0), 26.0) * (0.35 + 0.65 * bestH) * (0.35 + 0.65 * waveMask);
        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8);

        vec3 lit = yarnCol * (vec3(0.28, 0.36, 0.48) + 0.78 * ndl * uSunColor)
          + uSunColor * silkSheen * 0.60
          + mix(vec3(0.55, 0.66, 0.78), vec3(0.28, 0.76, 0.96), waveMask) * rim * 0.24 * uMicrofiberIntensity;

        if (waveRing > 0.001) {
          lit += vec3(0.24, 0.82, 1.0) * waveRing * 1.45;
        }

        lit = tltApplyAtmosphericFog(
          lit,
          vWorldPos,
          cameraPosition,
          uSunDir,
          uTltFogColor,
          uTltSunFogColor,
          uTltMistColor,
          uTltMistHeight,
          uTltMistDensity * 0.75,
          uTltAerialDensity,
          uTime
        );

        float bankFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
        gl_FragColor = vec4(lit, uOpacity * mix(0.72, 1.0, bankFade));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
  });
}

// ============================================================================
// 6. SOFT BACKLIT WOOL CLOUDS (kept for backward compatibility if referenced)
// ============================================================================

export interface WoolCloudOptions {
  topColor?: THREE.ColorRepresentation;
  bottomColor?: THREE.ColorRepresentation;
  opacity?: number;
}

export function createWoolCloudMaterial(
  options: WoolCloudOptions = {}
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uMicrofiberIntensity: colorWaveUniforms.uMicrofiberIntensity,
      uSunDir: yarnAtmosphereUniforms.uSunDir,
      uSunColor: yarnAtmosphereUniforms.uSunColor,
      uTltFogColor: yarnAtmosphereUniforms.uFogColor,
      uTopColor: { value: new THREE.Color(options.topColor ?? '#ffe4bd') },
      uBottomColor: { value: new THREE.Color(options.bottomColor ?? '#7d7f9c') },
      uOpacity: { value: options.opacity ?? 0.78 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uColorRadii[4];
      uniform float uMicrofiberIntensity;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTltFogColor;
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      ${SHARED_WAVE_GLSL}

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float n1 = tltNoise2D(vLocalPos.xz * 1.4 + vLocalPos.y * 1.1);
        float n2 = tltNoise2D(vLocalPos.xy * 3.8 - vLocalPos.z * 2.7);
        float feltMottle = 0.88 + 0.12 * (n1 * 0.6 + n2 * 0.4);

        float upMix = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float ndl = clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uBottomColor, uTopColor, smoothstep(0.15, 0.85, upMix * 0.65 + ndl * 0.35));
        col *= feltMottle;

        float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);
        float sunBack = 0.35 + 0.65 * pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.0);
        col += uSunColor * rim * sunBack * 0.55;

        gl_FragColor = vec4(col, uOpacity * smoothstep(0.05, 0.45, abs(dot(N, V))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

// ============================================================================
// 7. GOLDEN YARN SUN ORB & SUBTLE VOLUMETRIC GOD RAYS
// ============================================================================

export interface SunOrbOptions {
  coreColor?: THREE.ColorRepresentation;
  threadColor?: THREE.ColorRepresentation;
}

export function createSunOrbMaterial(options: SunOrbOptions = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uCoreColor: { value: new THREE.Color(options.coreColor ?? '#fff7d6') },
      uThreadColor: { value: new THREE.Color(options.threadColor ?? '#f5aa42') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vLocalDir;
      varying vec3 vWorldPos;

      void main() {
        vLocalDir = normalize(position);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uCoreColor;
      uniform vec3 uThreadColor;

      varying vec3 vNormal;
      varying vec3 vLocalDir;
      varying vec3 vWorldPos;

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(dot(normalize(vNormal), V), 0.0, 1.0);

        float t = uTime * 0.12;
        float bandA = sin(vLocalDir.y * 22.0 + vLocalDir.x * 9.0 + t);
        float bandB = sin(vLocalDir.x * 20.0 - vLocalDir.z * 11.0 - t * 0.8);
        float bandC = sin(vLocalDir.z * 24.0 + vLocalDir.y * 10.0 + t * 0.6);
        float yarnWrap = 0.5 + 0.5 * max(bandA, max(bandB, bandC));

        vec3 col = mix(uThreadColor, uCoreColor, 0.45 + 0.40 * yarnWrap + 0.25 * ndv) * 1.15;
        float corona = pow(1.0 - ndv, 2.0);
        col += vec3(1.2, 0.78, 0.26) * corona * 0.58;

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    fog: false,
  });
}

export interface GodRayOptions {
  color?: THREE.ColorRepresentation;
  opacity?: number;
}

export function createGodRayMaterial(options: GodRayOptions = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColor: { value: new THREE.Color(options.color ?? '#ffd58c') },
      uOpacity: { value: options.opacity ?? 0.09 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float edgeFade = pow(abs(dot(N, V)), 1.9);
        float vertFade = smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float shafts = 0.72 + 0.28 * sin(vUv.x * 18.8495 + uTime * 0.22 + vUv.y * 2.0);
        float camFade = smoothstep(5.0, 20.0, length(cameraPosition - vWorldPos));

        float alpha = edgeFade * vertFade * shafts * camFade * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

// ============================================================================
// 8. FLOATING GOLDEN WOOL LINT / SUNLIT SPORES
// ============================================================================

export interface LintParticlesOptions {
  size?: number;
  opacity?: number;
  colorChannel?: ColorChannelInput;
}

export function createLintParticlesMaterial(
  options: LintParticlesOptions = {}
): THREE.ShaderMaterial {
  const channelNum = resolveColorChannel(options.colorChannel ?? 'multi');

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uColorOrigins: colorWaveUniforms.uColorOrigins,
      uColorRadii: colorWaveUniforms.uColorRadii,
      uWindStrength: colorWaveUniforms.uWindStrength,
      uMicrofiberIntensity: colorWaveUniforms.uMicrofiberIntensity,
      uColorChannel: { value: channelNum },
      uSize: { value: options.size ?? 22.0 },
      uOpacity: { value: options.opacity ?? 0.62 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      uniform float uMicrofiberIntensity;
      uniform float uSize;

      varying vec3 vWorldPos;
      varying float vSeed;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float seed = fract(sin(dot(position.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        vSeed = seed;

        float t = uTime * (0.45 + seed * 0.45) + seed * 6.2831;
        worldPos.x += sin(t * 0.9) * 0.95 * uWindStrength;
        worldPos.y += cos(t * 0.7) * 0.55 + sin(t * 0.35) * 0.35;
        worldPos.z += cos(t * 0.8) * 0.95 * uWindStrength;

        vWorldPos = worldPos.xyz;
        vec4 mvPosition = viewMatrix * worldPos;
        float dist = max(1.0, -mvPosition.z);

        float scale = (0.65 + 0.7 * seed) * clamp(uMicrofiberIntensity, 0.55, 1.35);
        gl_PointSize = clamp((uSize * scale) / dist, 1.5, 20.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorOrigins[4];
      uniform float uColorRadii[4];
      uniform float uColorChannel;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying float vSeed;

      ${SHARED_WAVE_GLSL}

      void main() {
        vec2 centered = gl_PointCoord - 0.5;
        float r2 = dot(centered, centered);
        if (r2 > 0.25) discard;

        float angle = atan(centered.y, centered.x) + vSeed * 6.2831;
        float wisp = 0.82 + 0.18 * sin(angle * 3.0 + uTime * 0.8);
        float alpha = exp(-r2 * 18.0 / wisp) * uOpacity;

        float dist = length(cameraPosition - vWorldPos);
        alpha *= smoothstep(1.2, 5.0, dist) * smoothstep(95.0, 28.0, dist);

        vec2 wave = evalColorWave(vWorldPos, uColorChannel, uTime, uColorOrigins, uColorRadii);
        float waveMask = wave.x;

        vec3 sunsetLint = vec3(0.95, 0.84, 0.70);
        vec3 warmMote = mix(vec3(1.08, 0.76, 0.26), vec3(0.68, 0.92, 0.40), step(0.66, vSeed));
        vec3 col = mix(sunsetLint, warmMote, 0.35 + waveMask * 0.65);

        float twinkle = 0.78 + 0.22 * sin(uTime * 2.2 + vSeed * 25.0);
        gl_FragColor = vec4(col, alpha * twinkle);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
