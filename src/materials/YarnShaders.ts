import * as THREE from 'three';
import {
  addWoolFuzzShells,
  colorWaveUniforms,
  createWoolFuzzMaterial,
  resolveColorChannel,
  type ColorChannelInput,
  type WoolFuzzOptions,
} from './TextileMaterials';
import type { TextileTextureLibrary } from './TextileTextures';

export { addWoolFuzzShells, createWoolFuzzMaterial, type WoolFuzzOptions };

/**
 * Shared atmospheric uniforms synced with Lighting.ts (shares exact sun uniform
 * references with colorWaveUniforms so every wool material, fuzz shell, sky dome,
 * canyon mist, grass tuft, and braided river stays 100% lighting-coherent).
 */
export const yarnAtmosphereUniforms = {
  uSunDir: colorWaveUniforms.uSunDir,
  uSunColor: colorWaveUniforms.uSunColor,
  uFogColor: { value: new THREE.Color('#c8b6a2') },
  uFogDensity: { value: 0.0026 },
};

export function syncYarnShaderFog(fog: THREE.FogExp2 | null): void {
  if (!fog) {
    yarnAtmosphereUniforms.uFogDensity.value = 0.0;
    return;
  }
  yarnAtmosphereUniforms.uFogColor.value.copy(fog.color);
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
`;

// ============================================================================
// 1. GOLDEN-HOUR SUNSET SKY DOME (Painterly Apricot/Gold + Wool-Cloud Bands)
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
      uZenithColor: { value: new THREE.Color(options.zenithColor ?? '#284569') },
      uMidSkyColor: { value: new THREE.Color(options.midSkyColor ?? '#c97c5d') },
      uHorizonColor: { value: new THREE.Color(options.horizonColor ?? '#f5ba6e') },
      uSunGlowColor: { value: new THREE.Color(options.sunGlowColor ?? '#fff3c4') },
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
        float elev = clamp(dir.y, -0.15, 1.0);
        float sunDot = clamp(dot(dir, normalize(uSunDir)), 0.0, 1.0);

        // Richness lifts slightly as more colors return, while starting already painterly golden-hour!
        float restore = clamp(
          (uColorRadii[0] + uColorRadii[1] + uColorRadii[2] + uColorRadii[3]) / 680.0,
          0.0,
          1.0
        );

        // Painterly golden-hour gradient: deep dusk-slate zenith -> warm peach-apricot -> glowing gold horizon
        vec3 zenith = mix(uZenithColor * 0.85, uZenithColor * 1.12, restore);
        vec3 midSky = mix(uMidSkyColor * 0.82, uMidSkyColor * 1.08, restore);
        vec3 horizon = mix(uHorizonColor * 0.86, uHorizonColor * 1.08, restore);

        vec3 sky = mix(horizon, midSky, smoothstep(0.0, 0.24, max(elev, 0.0)));
        sky = mix(sky, zenith, smoothstep(0.18, 0.72, max(elev, 0.0)));

        // Below horizon blends warmly into canyon valley mist
        vec3 lowerMist = mix(horizon * 0.72, vec3(0.28, 0.34, 0.42), 0.38);
        sky = mix(lowerMist, sky, smoothstep(-0.12, 0.04, elev));

        // Radiant sun halo + atmospheric Mie forward scatter
        float sunWide = pow(sunDot, 5.0);
        float sunMid = pow(sunDot, 28.0);
        float sunCore = smoothstep(0.9965, 0.9992, sunDot);
        sky += uHorizonColor * sunWide * 0.42;
        sky += uSunColor * sunMid * 0.65;
        sky = mix(sky, uSunGlowColor * 1.8, sunCore);

        // Subtle diagonal sunset crepuscular rays radiating behind Great Tree & mountains
        float rayAngle = atan(dir.y - uSunDir.y, dir.x - uSunDir.x);
        float rays = pow(0.5 + 0.5 * sin(rayAngle * 11.0 + uTime * 0.08), 3.0)
          * pow(sunDot, 4.0) * smoothstep(-0.05, 0.12, elev) * (1.0 - smoothstep(0.32, 0.65, elev));
        sky += uSunGlowColor * rays * 0.14;

        // Soft drifting backlit wool-cloud bands painted across upper sky
        if (elev > 0.02) {
          vec2 cloudUv = dir.xz / (elev + 0.22);
          float drift = uTime * 0.014;
          float c1 = tltFbm2D(cloudUv * vec2(0.55, 0.85) + vec2(drift, drift * 0.35));
          float c2 = tltFbm2D(cloudUv * vec2(1.4, 1.8) - vec2(drift * 0.6, -drift * 0.2));
          float cloudDensity = smoothstep(0.46, 0.78, c1 * 0.72 + c2 * 0.28)
            * smoothstep(0.02, 0.16, elev) * (1.0 - smoothstep(0.62, 0.92, elev));

          // Backlit apricot-gold cloud edges + warm lavender-peach cloud bellies
          vec3 cloudShadow = mix(vec3(0.42, 0.32, 0.38), vec3(0.62, 0.38, 0.34), sunWide);
          vec3 cloudLit = mix(vec3(0.98, 0.68, 0.42), uSunGlowColor * 1.25, pow(sunDot, 3.0));
          vec3 cloudCol = mix(cloudShadow, cloudLit, smoothstep(0.42, 0.74, c2 + sunWide * 0.45));
          sky = mix(sky, cloudCol, cloudDensity * 0.78);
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
// 2. DRIFTING LOW-LYING WOOL-COTTON CANYON MIST RIBBONS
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
      uFogColor: yarnAtmosphereUniforms.uFogColor,
      uFogDensity: yarnAtmosphereUniforms.uFogDensity,
      uColor: { value: new THREE.Color(options.color ?? '#f5dec2') },
      uShadowColor: { value: new THREE.Color(options.shadowColor ?? '#8697ad') },
      uOpacity: { value: options.opacity ?? 0.42 },
      uSpeed: { value: options.speed ?? 0.18 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSpeed;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        // Gentle billow swell along the canyon trough
        worldPos.y += sin(worldPos.x * 0.08 + uTime * uSpeed * 2.2) * 0.35;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform vec3 uColor;
      uniform vec3 uShadowColor;
      uniform float uOpacity;
      uniform float uSpeed;

      varying vec2 vUv;
      varying vec3 vWorldPos;

      ${SHARED_WAVE_GLSL}

      void main() {
        // Swirling layered cotton-wool mist wisps
        vec2 p1 = vWorldPos.xz * 0.048 + vec2(uTime * uSpeed * 0.14, uTime * uSpeed * 0.05);
        vec2 p2 = vWorldPos.xz * 0.095 - vec2(uTime * uSpeed * 0.09, -uTime * uSpeed * 0.07);
        float n1 = tltFbm2D(p1);
        float n2 = tltFbm2D(p2);
        float wisp = smoothstep(0.28, 0.78, n1 * 0.65 + n2 * 0.35);

        // Smooth elliptical UV feathering so mist plane edges are completely invisible
        vec2 c = vUv * 2.0 - 1.0;
        float edgeFade = 1.0 - smoothstep(0.25, 1.0, length(c));

        // Soft camera proximity fade (never clips harshly in player's face)
        float camDist = length(cameraPosition - vWorldPos);
        float nearFade = smoothstep(3.5, 16.0, camDist);

        // Sunlit warm peach-gold top tendrils over cool misty slate-blue gorge shadows
        vec3 V = normalize(cameraPosition - vWorldPos);
        float sunForward = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.2);
        vec3 col = mix(uShadowColor, uColor, smoothstep(0.32, 0.82, n2 + sunForward * 0.35));
        col += uSunColor * sunForward * 0.25;

        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist * 0.45);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 0.65));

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
// 3. SUNLIT WOOL-MOSS GRASS SYSTEM (InstancedMesh multi-blade wool tufts)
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
      uFogColor: yarnAtmosphereUniforms.uFogColor,
      uFogDensity: yarnAtmosphereUniforms.uFogDensity,
      uColorChannel: { value: channelNum },
      uBaseColor: { value: new THREE.Color(options.baseColor ?? '#1c421d') },
      uTipColor: { value: new THREE.Color(options.tipColor ?? '#b4c942') },
      uIvoryBase: { value: new THREE.Color(options.ivoryBaseColor ?? '#5f6868') },
      uIvoryTip: { value: new THREE.Color(options.ivoryTipColor ?? '#b5afa2') },
      uSwayAmp: { value: options.swayAmplitude ?? 0.16 },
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

        // Rolling golden-hour breeze across the mossy wool hills
        float gustPhase = baseWorld.x * 0.12 + baseWorld.z * 0.09 + uTime * 1.45;
        float gust = sin(gustPhase) * 0.65 + cos(baseWorld.z * 0.17 - uTime * 1.1) * 0.35;
        float flutter = sin(baseWorld.x * 0.8 + baseWorld.z * 0.7 + uTime * 3.4) * 0.16;
        float windDisp = (gust + flutter) * uSwayAmp * uWindStrength * bendFactor;

        vec4 worldPos = vec4(pos, 1.0);
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
        #endif
        worldPos = modelMatrix * worldPos;

        worldPos.x += windDisp;
        worldPos.z += windDisp * 0.55;
        worldPos.y -= abs(windDisp) * 0.20;

        // Gentle player parting as Stitch walks through wool-moss tufts
        vec2 toBlade = worldPos.xz - uPlayerPos.xz;
        float distP = length(toBlade);
        float heightDiff = abs(baseWorld.y - uPlayerPos.y);
        if (distP < uPushRadius && heightDiff < 2.2) {
          float push = (1.0 - smoothstep(0.15, uPushRadius, distP)) * bendFactor;
          vec2 pushDir = distP > 0.001 ? toBlade / distP : vec2(1.0, 0.0);
          worldPos.xz += pushDir * push * 0.42;
          worldPos.y -= push * 0.22;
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
      uniform vec3 uFogColor;
      uniform float uFogDensity;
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

        // Twisted wool-strand yarn ply striations along each curved blade
        float plyTwist = 0.85 + 0.15 * sin(vUv.y * 30.0 + vUv.x * 9.0);
        float strandEdge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);

        // Moody misty sage-oatmeal tufts when unrestored -> rich olive-moss to golden-chartreuse sunlit tips!
        vec3 ivoryCol = mix(uIvoryBase, uIvoryTip, pow(vTipMask, 0.72));
        vec3 midMoss = mix(uBaseColor, vec3(0.08, 0.26, 0.05), 0.5);
        vec3 lushBase = mix(uBaseColor, midMoss, smoothstep(0.0, 0.52, vTipMask));
        vec3 lushCol = mix(lushBase, uTipColor, smoothstep(0.38, 1.0, vTipMask)) * mix(vec3(1.0), vInstTint * 1.12, 0.50);
        vec3 albedo = mix(ivoryCol, lushCol, waveMask) * plyTwist;

        // Soft warm-vs-cool wool lighting (cool slate ambient in roots, golden-hour sunset tips!)
        vec3 N = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, uSunDir) * 0.45 + 0.55;
        vec3 ambientTint = mix(vec3(0.18, 0.24, 0.30), vec3(0.45, 0.42, 0.36), vTipMask);

        // Strong backlit golden sunset translucency glowing through fuzzy wool-moss tips!
        float backLight = pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.8);
        vec3 translucency = mix(vec3(0.60, 0.52, 0.38), vec3(0.75, 0.68, 0.16), waveMask)
          * uSunColor * backLight * pow(vTipMask, 1.2) * 0.75;

        // Velvety backlit wool microfiber rim
        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);
        vec3 fuzzHalo = mix(uSunColor * 0.65, uTipColor * 1.35 + uSunColor * 0.4, waveMask)
          * rim * (0.12 + 0.24 * vTipMask) * uMicrofiberIntensity;

        vec3 lit = albedo * (ambientTint + 0.78 * ndl * uSunColor) + translucency + fuzzHalo;
        lit *= (0.86 + 0.14 * strandEdge);

        if (waveRing > 0.001) {
          lit += vec3(0.45, 0.95, 0.42) * waveRing * 1.30;
        }

        float camDist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        lit = mix(lit, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(lit, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });
}

// ============================================================================
// 4. SILKY MULTI-STRAND BRAIDED YARN RIVER & CASCADING WATERFALL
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
      uFogColor: yarnAtmosphereUniforms.uFogColor,
      uFogDensity: yarnAtmosphereUniforms.uFogDensity,
      uColorChannel: { value: channelNum },
      uFlowSpeed: { value: options.flowSpeed ?? (options.isWaterfall ? 1.75 : 0.78) },
      uBraidCount: { value: options.braidCount ?? (options.isWaterfall ? 6.0 : 6.0) },
      uIsWaterfall: { value: options.isWaterfall ? 1.0 : 0.0 },
      uOpacity: { value: options.opacity ?? 0.96 },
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

        float ripple = sin(uv.y * 14.0 - uTime * 3.4 + uv.x * 6.0) * 0.055 * (0.25 + 0.75 * flowActive);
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
      uniform vec3 uFogColor;
      uniform float uFogDensity;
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

        // Frozen silver-blue yarn until Blue restores it; silky cascading flow once unlocked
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

        // 3 finely intertwined silk-wool yarn ribbons per braid column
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

        // Moody cool slate-ice frozen yarn vs deep indigo-cerulean-turquoise flowing silk yarn
        vec3 frozenDeep = vec3(0.18, 0.24, 0.31);
        vec3 frozenMid  = vec3(0.32, 0.40, 0.48);
        vec3 frozenFoam = vec3(0.56, 0.64, 0.70);

        vec3 azureIndigo   = vec3(0.012, 0.085, 0.26);
        vec3 azureCerulean = vec3(0.028, 0.25, 0.46);
        vec3 azureTeal     = vec3(0.075, 0.50, 0.64);

        vec3 strandFrozen = bestStrand < 0.5 ? frozenDeep : (bestStrand < 1.5 ? frozenMid : frozenFoam);
        vec3 strandAlive  = bestStrand < 0.5 ? azureIndigo : (bestStrand < 1.5 ? azureCerulean : azureTeal);

        // Frothy pearl-white stitched foam on banks, crests & waterfall splash plunge!
        float bankDist = min(vUv.x, 1.0 - vUv.x);
        float edgeStitch = (1.0 - smoothstep(0.02, 0.14, bankDist))
          * (0.55 + 0.45 * sin(by * 14.0)) * (0.45 + 0.55 * waveMask);
        float foamNoise = tltNoise2D(vec2(ribbonCoord.x * 2.4, by * 1.9));
        float plungeFoam = uIsWaterfall * smoothstep(1.35, 2.2, vUv.y) * (0.65 + 0.35 * foamNoise);
        float crestFoam = smoothstep(0.64, 0.88, foamNoise + uIsWaterfall * 0.22) * (0.35 + 0.65 * waveMask);
        float totalFoam = clamp(edgeStitch * 0.85 + crestFoam * 0.72 + plungeFoam * 0.9, 0.0, 1.0);

        strandAlive = mix(strandAlive, vec3(0.80, 0.90, 0.96), totalFoam * 0.82);
        strandFrozen = mix(strandFrozen, vec3(0.68, 0.75, 0.82), clamp(edgeStitch * 0.6 + plungeFoam * 0.7, 0.0, 1.0));

        vec3 yarnCol = mix(strandFrozen, strandAlive, waveMask);
        float ao = 0.34 + 0.74 * clamp(bestH + worldRipple, 0.0, 1.0);
        yarnCol *= ao * (0.94 + bestPly * 0.65);

        vec3 N = normalize(vWorldNormal + vec3(bestSlope * 0.35, 0.0, bestPly * 0.4));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndl = dot(N, uSunDir) * 0.48 + 0.52;
        vec3 H = normalize(uSunDir + V);
        float silkSheen = pow(max(dot(N, H), 0.0), 26.0) * (0.3 + 0.7 * bestH) * (0.3 + 0.7 * waveMask);
        float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.8);

        vec3 lit = yarnCol * (vec3(0.22, 0.28, 0.36) + 0.76 * ndl * uSunColor)
          + uSunColor * silkSheen * 0.58
          + mix(vec3(0.42, 0.50, 0.60), vec3(0.24, 0.72, 0.92), waveMask) * rim * 0.24 * uMicrofiberIntensity;

        if (waveRing > 0.001) {
          lit += vec3(0.24, 0.82, 1.0) * waveRing * 1.45;
        }

        float bankFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);

        float camDist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        lit = mix(lit, uFogColor, clamp(fogFactor, 0.0, 1.0));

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
// 5. FLUFFY SUNSET-BACKLIT WOOL CLOUDS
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
      uFogColor: yarnAtmosphereUniforms.uFogColor,
      uFogDensity: yarnAtmosphereUniforms.uFogDensity,
      uTopColor: { value: new THREE.Color(options.topColor ?? '#ffdfb3') },
      uBottomColor: { value: new THREE.Color(options.bottomColor ?? '#7c768f') },
      uOpacity: { value: options.opacity ?? 0.92 },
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
      uniform vec3 uFogColor;
      uniform float uFogDensity;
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
        float feltMottle = 0.86 + 0.14 * (n1 * 0.6 + n2 * 0.4);

        float restoreRatio = clamp(
          (uColorRadii[0] + uColorRadii[1] + uColorRadii[2] + uColorRadii[3]) / 700.0,
          0.0,
          1.0
        );
        vec3 warmBottom = mix(uBottomColor, vec3(0.72, 0.48, 0.44), 0.35 + restoreRatio * 0.45);

        float upMix = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float ndl = clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(warmBottom, uTopColor, smoothstep(0.15, 0.85, upMix * 0.65 + ndl * 0.35));
        col *= feltMottle;

        // Luminous apricot-gold sunset silver-lining rim!
        float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);
        float sunBack = 0.35 + 0.65 * pow(clamp(dot(-V, uSunDir) * 0.5 + 0.5, 0.0, 1.0), 2.0);
        col += uSunColor * rim * sunBack * 0.55 * (0.7 + 0.3 * uMicrofiberIntensity);

        float camDist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist * 0.35);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 0.60));

        gl_FragColor = vec4(col, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: true,
  });
}

// ============================================================================
// 6. GOLDEN YARN SUN ORB & SUBTLE VOLUMETRIC GOD RAYS
// ============================================================================

export interface SunOrbOptions {
  coreColor?: THREE.ColorRepresentation;
  threadColor?: THREE.ColorRepresentation;
}

export function createSunOrbMaterial(options: SunOrbOptions = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: colorWaveUniforms.uTime,
      uCoreColor: { value: new THREE.Color(options.coreColor ?? '#fff7d4') },
      uThreadColor: { value: new THREE.Color(options.threadColor ?? '#f7a538') },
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

        vec3 col = mix(uThreadColor, uCoreColor, 0.42 + 0.42 * yarnWrap + 0.28 * ndv) * 1.15;
        float corona = pow(1.0 - ndv, 2.0);
        col += vec3(1.25, 0.78, 0.24) * corona * 0.65;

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
      uColor: { value: new THREE.Color(options.color ?? '#ffcf7d') },
      uOpacity: { value: options.opacity ?? 0.10 },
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

        float edgeFade = pow(abs(dot(N, V)), 1.85);
        float vertFade = smoothstep(0.0, 0.30, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float shafts = 0.72 + 0.28 * sin(vUv.x * 18.8495 + uTime * 0.25 + vUv.y * 2.0);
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
// 7. FLOATING GOLDEN WOOL LINT / SUNLIT SPORES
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
      uSize: { value: options.size ?? 24.0 },
      uOpacity: { value: options.opacity ?? 0.68 },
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
        gl_PointSize = clamp((uSize * scale) / dist, 1.5, 22.0);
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

        vec3 sunsetLint = vec3(0.95, 0.78, 0.56);
        vec3 warmMote = mix(vec3(1.1, 0.74, 0.22), vec3(0.68, 0.92, 0.34), step(0.66, vSeed));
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
