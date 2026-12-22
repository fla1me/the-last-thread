import * as THREE from 'three';
import type { ColorChannel, VillagerNPC } from '../types';
import type { TextileTextureLibrary } from '../materials/TextileTextures';
import {
  addWoolFuzzShells,
  createBarkYarnMaterial,
  createButtonMaterial,
  createCableMaterial,
  createEmbroideredWindowMaterial,
  createFeltMaterial,
  createKnitMaterial,
  createPetalMaterial,
  createStitchFabricMaterial,
  createTerrainMaterial,
} from '../materials/TextileMaterials';
import {
  createGodRayMaterial,
  createLintParticlesMaterial,
  createSunOrbMaterial,
  createSunsetSkyDomeMaterial,
  createValleyMistMaterial,
  createWoolCloudMaterial,
  createWoolGrassMaterial,
  createYarnWaterMaterial,
} from '../materials/YarnShaders';
import type { Terrain } from './Terrain';

export interface TextilePalette {
  terrain: THREE.MeshPhysicalMaterial;
  barkForest: THREE.MeshPhysicalMaterial;
  barkVillage: THREE.MeshPhysicalMaterial;
  barkMountain: THREE.MeshPhysicalMaterial;
  treeBarkGnarled: THREE.MeshPhysicalMaterial;
  pineDark: THREE.MeshPhysicalMaterial;
  pineMid: THREE.MeshPhysicalMaterial;
  pineTeal: THREE.MeshPhysicalMaterial;
  canopyEmerald: THREE.MeshPhysicalMaterial;
  canopySage: THREE.MeshPhysicalMaterial;
  canopyGold: THREE.MeshPhysicalMaterial;
  canopyOrange: THREE.MeshPhysicalMaterial;
  canopyTeal: THREE.MeshPhysicalMaterial;
  canopyCrimson: THREE.MeshPhysicalMaterial;
  treeCrownCrimson: THREE.MeshPhysicalMaterial;
  treeCrownOrange: THREE.MeshPhysicalMaterial;
  treeCrownGold: THREE.MeshPhysicalMaterial;
  treeCrownEmerald: THREE.MeshPhysicalMaterial;
  mossCushion: THREE.MeshPhysicalMaterial;
  mossCushionAlways: THREE.MeshPhysicalMaterial;
  fernLeaf: THREE.MeshPhysicalMaterial;
  fernLeafAlways: THREE.MeshPhysicalMaterial;
  daisyPetal: THREE.MeshPhysicalMaterial;
  daisyPetalAlways: THREE.MeshPhysicalMaterial;
  marigoldPetal: THREE.MeshPhysicalMaterial;
  marigoldPetalAlways: THREE.MeshPhysicalMaterial;
  rockWool: THREE.MeshPhysicalMaterial;
  cliffCable: THREE.MeshPhysicalMaterial;
  alpineSlate: THREE.MeshPhysicalMaterial;
  alpineSnow: THREE.MeshPhysicalMaterial;
  yarnStrapCream: THREE.MeshPhysicalMaterial;
  yarnStrapCrimson: THREE.MeshPhysicalMaterial;
  yarnStrapGold: THREE.MeshPhysicalMaterial;
  cottageWallCream: THREE.MeshPhysicalMaterial;
  cottageWallOchre: THREE.MeshPhysicalMaterial;
  cottageWallSage: THREE.MeshPhysicalMaterial;
  roofTerracotta: THREE.MeshPhysicalMaterial;
  roofAmber: THREE.MeshPhysicalMaterial;
  roofPlum: THREE.MeshPhysicalMaterial;
  roofTeal: THREE.MeshPhysicalMaterial;
  pathRunner: THREE.MeshPhysicalMaterial;
  whipStitch: THREE.MeshPhysicalMaterial;
  windowGlow: THREE.MeshPhysicalMaterial;
  woodButton: THREE.MeshPhysicalMaterial;
  darkButton: THREE.MeshPhysicalMaterial;
  goldButton: THREE.MeshPhysicalMaterial;
  crimsonButton: THREE.MeshPhysicalMaterial;
  mushroomCapRed: THREE.MeshPhysicalMaterial;
  mushroomCapTeal: THREE.MeshPhysicalMaterial;
  mushroomCapAmber: THREE.MeshPhysicalMaterial;
  mushroomStem: THREE.MeshPhysicalMaterial;
  flowerStem: THREE.MeshPhysicalMaterial;
  flowerPetals: THREE.MeshPhysicalMaterial[];
  shrineStone: THREE.MeshPhysicalMaterial;
  shrineChannelMats: Record<ColorChannel, THREE.MeshPhysicalMaterial>;
  bridgePlank: THREE.MeshPhysicalMaterial;
  bridgeRope: THREE.MeshPhysicalMaterial;
  bridgeRopeNatural: THREE.MeshPhysicalMaterial;
  climbMat: THREE.MeshPhysicalMaterial;
  tangleYarn: THREE.MeshPhysicalMaterial;
  skeinGold: THREE.MeshPhysicalMaterial;
  skeinBand: THREE.MeshPhysicalMaterial;
  villagerHead: THREE.MeshPhysicalMaterial;
  villagerTunics: THREE.MeshPhysicalMaterial[];
  villagerScarf: THREE.MeshPhysicalMaterial;
  grassMat: THREE.ShaderMaterial;
  waterRiverMat: THREE.ShaderMaterial;
  waterFallMat: THREE.ShaderMaterial;
  waterFallAlwaysMat: THREE.ShaderMaterial;
  cloudMat: THREE.ShaderMaterial;
  sunsetSkyMat: THREE.ShaderMaterial;
  valleyMistMat: THREE.ShaderMaterial;
  sunOrbMat: THREE.ShaderMaterial;
  godRayMat: THREE.ShaderMaterial;
  lintMat: THREE.ShaderMaterial;
}

export function createTextilePalette(textures: TextileTextureLibrary): TextilePalette {
  const shrineChannelMats: Record<ColorChannel, THREE.MeshPhysicalMaterial> = {
    red: createKnitMaterial(textures, {
      color: '#c42e28',
      sheenColor: '#ff9d7e',
      emissive: '#6e110d',
      emissiveIntensity: 0.45,
      colorChannel: 'red',
      repeat: [3, 3],
    }),
    green: createKnitMaterial(textures, {
      color: '#2e8c4c',
      sheenColor: '#9af5b3',
      emissive: '#0e4a22',
      emissiveIntensity: 0.42,
      colorChannel: 'green',
      repeat: [3, 3],
    }),
    blue: createKnitMaterial(textures, {
      color: '#2a7eb3',
      sheenColor: '#8cd8ff',
      emissive: '#0b3a5e',
      emissiveIntensity: 0.45,
      colorChannel: 'blue',
      repeat: [3, 3],
    }),
    yellow: createKnitMaterial(textures, {
      color: '#e09b28',
      sheenColor: '#ffe79e',
      emissive: '#754708',
      emissiveIntensity: 0.48,
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
  };

  return {
    terrain: createTerrainMaterial(textures, {
      repeat: [94, 94],
      normalScale: 1.5,
      bumpScale: 0.06,
      colorChannel: 'multi',
    }),
    barkForest: createBarkYarnMaterial(textures, {
      color: '#4e3423',
      colorChannel: 'multi',
      repeat: [2, 5],
    }),
    barkVillage: createBarkYarnMaterial(textures, {
      color: '#6b4931',
      colorChannel: 'yellow',
      repeat: [2, 4],
    }),
    barkMountain: createBarkYarnMaterial(textures, {
      color: '#5a5047',
      colorChannel: 'multi',
      repeat: [2, 4],
    }),
    treeBarkGnarled: createBarkYarnMaterial(textures, {
      color: '#6b513b',
      sheenColor: '#d9b892',
      colorChannel: 'multi',
      repeat: [3, 6],
      normalScale: 1.65,
    }),
    pineDark: createKnitMaterial(textures, {
      color: '#193d2d',
      sheenColor: '#76b38b',
      colorChannel: 'green',
      repeat: [4, 3],
      normalScale: 1.45,
    }),
    pineMid: createKnitMaterial(textures, {
      color: '#26593d',
      sheenColor: '#99d49d',
      colorChannel: 'green',
      repeat: [4, 3],
      normalScale: 1.45,
    }),
    pineTeal: createKnitMaterial(textures, {
      color: '#22524c',
      sheenColor: '#8cd1c6',
      colorChannel: 'multi',
      repeat: [4, 3],
      normalScale: 1.45,
    }),
    canopyEmerald: createKnitMaterial(textures, {
      color: '#2f733f',
      sheenColor: '#a6e69e',
      colorChannel: 'green',
      repeat: [4, 4],
    }),
    canopySage: createKnitMaterial(textures, {
      color: '#4f8a48',
      sheenColor: '#c7eb9f',
      colorChannel: 'green',
      repeat: [4, 4],
    }),
    canopyGold: createKnitMaterial(textures, {
      color: '#d99326',
      sheenColor: '#ffe48f',
      colorChannel: 'yellow',
      repeat: [4, 4],
    }),
    canopyOrange: createKnitMaterial(textures, {
      color: '#cc5b24',
      sheenColor: '#ffc478',
      colorChannel: 'yellow',
      repeat: [4, 4],
    }),
    canopyTeal: createKnitMaterial(textures, {
      color: '#2b736e',
      sheenColor: '#91ded8',
      colorChannel: 'blue',
      repeat: [4, 4],
    }),
    canopyCrimson: createKnitMaterial(textures, {
      color: '#b53528',
      sheenColor: '#ffa07a',
      colorChannel: 'red',
      repeat: [4, 4],
    }),
    // Colossal Great Tree Autumn-Gold / Fiery Sunset Foliage (glows warmly even at vista distance!)
    treeCrownCrimson: createKnitMaterial(textures, {
      color: '#b83222',
      sheenColor: '#ffb273',
      emissive: '#3b0e08',
      emissiveIntensity: 0.25,
      colorChannel: 'multi',
      repeat: [5, 5],
      normalScale: 1.5,
    }),
    treeCrownOrange: createKnitMaterial(textures, {
      color: '#db6324',
      sheenColor: '#ffd27a',
      emissive: '#4d1f06',
      emissiveIntensity: 0.28,
      colorChannel: 'multi',
      repeat: [5, 5],
      normalScale: 1.5,
    }),
    treeCrownGold: createKnitMaterial(textures, {
      color: '#eb9f2a',
      sheenColor: '#fff2a6',
      emissive: '#5e3706',
      emissiveIntensity: 0.34,
      colorChannel: 'multi',
      repeat: [5, 5],
      normalScale: 1.5,
    }),
    treeCrownEmerald: createKnitMaterial(textures, {
      color: '#4c7d32',
      sheenColor: '#d9f28f',
      colorChannel: 'green',
      repeat: [5, 5],
      normalScale: 1.45,
    }),
    mossCushion: createKnitMaterial(textures, {
      color: '#4a6b25',
      sheenColor: '#cde37b',
      colorChannel: 'green',
      repeat: [3, 3],
      normalScale: 1.55,
    }),
    mossCushionAlways: createKnitMaterial(textures, {
      color: '#527328',
      sheenColor: '#e6f08c',
      colorChannel: 'multi',
      repeat: [3, 3],
      normalScale: 1.55,
    }),
    fernLeaf: createKnitMaterial(textures, {
      color: '#346b53',
      sheenColor: '#9ee0b8',
      colorChannel: 'green',
      repeat: [2, 2],
      side: THREE.DoubleSide,
    }),
    fernLeafAlways: createKnitMaterial(textures, {
      color: '#3b7359',
      sheenColor: '#b3ebd0',
      colorChannel: 'multi',
      repeat: [2, 2],
      side: THREE.DoubleSide,
    }),
    daisyPetal: createKnitMaterial(textures, {
      color: '#f2eadc',
      sheenColor: '#fff9eb',
      colorChannel: 'green',
      repeat: [2, 2],
    }),
    daisyPetalAlways: createKnitMaterial(textures, {
      color: '#f4ece0',
      sheenColor: '#fffbf0',
      colorChannel: 'always',
      repeat: [2, 2],
    }),
    marigoldPetal: createKnitMaterial(textures, {
      color: '#eb9a24',
      sheenColor: '#ffe68c',
      colorChannel: 'green',
      repeat: [2, 2],
    }),
    marigoldPetalAlways: createKnitMaterial(textures, {
      color: '#ed9e26',
      sheenColor: '#ffeb99',
      colorChannel: 'multi',
      repeat: [2, 2],
    }),
    rockWool: createCableMaterial(textures, {
      color: '#6b6764',
      sheenColor: '#c7bfb5',
      colorChannel: 'multi',
      repeat: [3, 3],
      normalScale: 1.5,
    }),
    cliffCable: createCableMaterial(textures, {
      color: '#645f5c',
      sheenColor: '#c4bcb2',
      colorChannel: 'multi',
      repeat: [4, 5],
      normalScale: 1.6,
    }),
    alpineSlate: createCableMaterial(textures, {
      color: '#56687a',
      sheenColor: '#b8ccde',
      colorChannel: 'multi',
      repeat: [5, 6],
      normalScale: 1.5,
    }),
    alpineSnow: createKnitMaterial(textures, {
      color: '#eef2f7',
      sheenColor: '#fff5e6',
      colorChannel: 'always',
      repeat: [4, 4],
      normalScale: 1.25,
    }),
    yarnStrapCream: createBarkYarnMaterial(textures, {
      color: '#e3d5bc',
      colorChannel: 'multi',
      repeat: [1, 5],
    }),
    yarnStrapCrimson: createBarkYarnMaterial(textures, {
      color: '#c22e28',
      sheenColor: '#ff9a85',
      colorChannel: 'red',
      repeat: [1, 5],
    }),
    yarnStrapGold: createBarkYarnMaterial(textures, {
      color: '#d99832',
      sheenColor: '#ffebb0',
      colorChannel: 'yellow',
      repeat: [1, 5],
    }),
    cottageWallCream: createKnitMaterial(textures, {
      color: '#e0cfB5',
      colorChannel: 'yellow',
      repeat: [4, 3],
    }),
    cottageWallOchre: createKnitMaterial(textures, {
      color: '#d6b078',
      colorChannel: 'yellow',
      repeat: [4, 3],
    }),
    cottageWallSage: createKnitMaterial(textures, {
      color: '#aebc96',
      colorChannel: 'yellow',
      repeat: [4, 3],
    }),
    roofTerracotta: createStitchFabricMaterial(textures, {
      color: '#b04b33',
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
    roofAmber: createStitchFabricMaterial(textures, {
      color: '#c47e2d',
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
    roofPlum: createStitchFabricMaterial(textures, {
      color: '#824457',
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
    roofTeal: createStitchFabricMaterial(textures, {
      color: '#3f7378',
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
    pathRunner: createStitchFabricMaterial(textures, {
      color: '#c7ad82',
      colorChannel: 'multi',
      repeat: [2, 16],
      normalScale: 1.25,
    }),
    whipStitch: createBarkYarnMaterial(textures, {
      color: '#ede0c7',
      colorChannel: 'yellow',
      repeat: [1, 6],
    }),
    windowGlow: createEmbroideredWindowMaterial(textures, {
      colorChannel: 'yellow',
      windowGlowColor: '#ffb547',
    }),
    woodButton: createButtonMaterial({
      color: '#734525',
      roughness: 0.34,
      clearcoat: 0.55,
    }),
    darkButton: createButtonMaterial({
      color: '#1b1615',
      roughness: 0.18,
      clearcoat: 0.9,
    }),
    goldButton: createButtonMaterial({
      color: '#dea135',
      roughness: 0.26,
      clearcoat: 0.78,
      emissive: '#4a2c05',
      emissiveIntensity: 0.32,
    }),
    crimsonButton: createButtonMaterial({
      color: '#c22b2b',
      roughness: 0.25,
      clearcoat: 0.8,
      emissive: '#470a0a',
      emissiveIntensity: 0.25,
    }),
    mushroomCapRed: createKnitMaterial(textures, {
      color: '#c44235',
      sheenColor: '#ffa291',
      colorChannel: 'green',
      repeat: [4, 3],
    }),
    mushroomCapTeal: createKnitMaterial(textures, {
      color: '#348f7e',
      sheenColor: '#9ee8d8',
      colorChannel: 'green',
      repeat: [4, 3],
    }),
    mushroomCapAmber: createKnitMaterial(textures, {
      color: '#d4902e',
      sheenColor: '#ffe49e',
      colorChannel: 'green',
      repeat: [4, 3],
    }),
    mushroomStem: createFeltMaterial(textures, {
      color: '#e8d9c0',
      colorChannel: 'green',
      repeat: [2, 3],
    }),
    flowerStem: createKnitMaterial(textures, {
      color: '#3f7d40',
      colorChannel: 'multi',
      repeat: [1, 2],
    }),
    flowerPetals: [
      createPetalMaterial(textures, { color: '#eb6579', colorChannel: 'green' }),
      createPetalMaterial(textures, { color: '#f2b83d', colorChannel: 'green' }),
      createPetalMaterial(textures, { color: '#9c78d6', colorChannel: 'green' }),
      createPetalMaterial(textures, { color: '#5caee0', colorChannel: 'green' }),
    ],
    shrineStone: createCableMaterial(textures, {
      color: '#b0a596',
      sheenColor: '#f0e5d1',
      colorChannel: 'multi',
      repeat: [3, 3],
    }),
    shrineChannelMats,
    bridgePlank: createKnitMaterial(textures, {
      color: '#9e7047',
      sheenColor: '#e8cba8',
      colorChannel: 'multi',
      repeat: [2, 1],
    }),
    bridgeRope: createBarkYarnMaterial(textures, {
      color: '#c2352f',
      sheenColor: '#ff9e8a',
      colorChannel: 'always',
      repeat: [1, 8],
    }),
    bridgeRopeNatural: createBarkYarnMaterial(textures, {
      color: '#c9b38c',
      sheenColor: '#fff0d1',
      colorChannel: 'multi',
      repeat: [1, 8],
    }),
    climbMat: createKnitMaterial(textures, {
      color: '#bf6030',
      sheenColor: '#ffc694',
      colorChannel: 'multi',
      repeat: [3, 5],
    }),
    tangleYarn: createBarkYarnMaterial(textures, {
      color: '#5b4a5e',
      sheenColor: '#c9bcd1',
      colorChannel: 'multi',
      repeat: [2, 6],
    }),
    skeinGold: createKnitMaterial(textures, {
      color: '#f2b83a',
      sheenColor: '#fff2ba',
      emissive: '#8f590c',
      emissiveIntensity: 0.65,
      colorChannel: 'always',
      repeat: [2, 2],
    }),
    skeinBand: createKnitMaterial(textures, {
      color: '#c22e2e',
      colorChannel: 'always',
      repeat: [1, 1],
    }),
    villagerHead: createFeltMaterial(textures, {
      color: '#edd9c0',
      colorChannel: 'yellow',
      repeat: [2, 2],
    }),
    villagerTunics: [
      createKnitMaterial(textures, { color: '#cf7438', colorChannel: 'yellow', repeat: [3, 3] }),
      createKnitMaterial(textures, { color: '#45849c', colorChannel: 'yellow', repeat: [3, 3] }),
      createKnitMaterial(textures, { color: '#618c47', colorChannel: 'yellow', repeat: [3, 3] }),
      createKnitMaterial(textures, { color: '#ad4e60', colorChannel: 'yellow', repeat: [3, 3] }),
      createKnitMaterial(textures, { color: '#cc9833', colorChannel: 'yellow', repeat: [3, 3] }),
    ],
    villagerScarf: createKnitMaterial(textures, {
      color: '#c23530',
      colorChannel: 'yellow',
      repeat: [2, 1],
    }),
    grassMat: createWoolGrassMaterial(textures, {
      colorChannel: 'multi',
      baseColor: '#2d5726',
      tipColor: '#98b848',
      swayAmplitude: 0.14,
      playerPushRadius: 1.9,
    }),
    waterRiverMat: createYarnWaterMaterial(textures, {
      isWaterfall: false,
      braidCount: 7.0,
      flowSpeed: 0.72,
      colorChannel: 'blue',
    }),
    waterFallMat: createYarnWaterMaterial(textures, {
      isWaterfall: true,
      braidCount: 6.0,
      flowSpeed: 1.65,
      colorChannel: 'blue',
    }),
    waterFallAlwaysMat: createYarnWaterMaterial(textures, {
      isWaterfall: true,
      braidCount: 6.0,
      flowSpeed: 1.45,
      colorChannel: 'multi',
    }),
    cloudMat: createWoolCloudMaterial({ opacity: 0.94 }),
    sunsetSkyMat: createSunsetSkyDomeMaterial(),
    valleyMistMat: createValleyMistMaterial(),
    sunOrbMat: createSunOrbMaterial(),
    godRayMat: createGodRayMaterial({ opacity: 0.085 }),
    lintMat: createLintParticlesMaterial({ size: 22.0, opacity: 0.65, colorChannel: 'multi' }),
  };
}

export function seededRand(seed: number): () => number {
  let s = Math.floor(seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Smooth indexed plush crocheted/needle-felted puff geometry (zero low-poly facets!) */
function createOrganicPuffGeo(
  radius: number,
  seed: number,
  squashY = 0.78,
  widthSegs = 22,
  heightSegs = 16
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, widthSegs, heightSegs);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rng = seededRand(seed);
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i);
    const oz = pos.getZ(i);
    const len = Math.hypot(ox, oy, oz) || 1;
    const nx = ox / len;
    const ny = oy / len;
    const nz = oz / len;
    const n =
      1 +
      0.095 * Math.sin(nx * 3.2 + p1) * Math.cos(nz * 3.0 + p2) +
      0.06 * Math.sin(ny * 4.0 + nx * 2.2 + p3) +
      0.032 * Math.cos(nz * 5.1 - ny * 3.5 + p1);
    pos.setXYZ(i, ox * n, oy * n * squashY, oz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 1. LAYERED CROCHETED EVERGREEN PINE TREE (reference-faithful scalloped tiers!)
// ============================================================================

export function buildCrochetedPineTree(
  palette: TextilePalette,
  seed: number,
  height = 10.5,
  toneIdx = 0,
  addFuzz = false
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  const foliageMat =
    toneIdx === 0 ? palette.pineDark : toneIdx === 1 ? palette.pineMid : palette.pineTeal;

  // Twisted bark-yarn trunk buried securely into hillside
  const trunkH = height * 0.42;
  const trunkR = height * 0.048;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkR * 0.65, trunkR * 1.25, trunkH + 1.4, 10),
    palette.barkForest
  );
  trunk.position.y = trunkH * 0.5 - 0.7;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // 6 overlapping scalloped/ruffled drooping crocheted evergreen bough tiers!
  const tierCount = 6;
  const baseStartY = height * 0.16;
  const topY = height * 0.98;
  const baseRadius = height * 0.27;

  for (let tier = 0; tier < tierCount; tier++) {
    const t = tier / (tierCount - 1);
    const tierY = THREE.MathUtils.lerp(baseStartY, topY - height * 0.14, t);
    const tierR = baseRadius * (1 - t * 0.74) * (0.95 + rng() * 0.1);
    const tierH = height * (0.24 - t * 0.06);
    const lobes = tier < 3 ? 8 : 6;

    // Sculpted drooping crocheted bough skirt (Lathe + radial bough-lobe scallops!)
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.01, tierH * 0.95),
      new THREE.Vector2(tierR * 0.42, tierH * 0.62),
      new THREE.Vector2(tierR * 0.78, tierH * 0.22),
      new THREE.Vector2(tierR * 1.0, -tierH * 0.08),
      new THREE.Vector2(tierR * 0.92, -tierH * 0.18),
      new THREE.Vector2(tierR * 0.35, -tierH * 0.06),
    ];
    const boughGeo = new THREE.LatheGeometry(profile, 28);
    const pos = boughGeo.attributes.position as THREE.BufferAttribute;
    const phase = tier * 0.65 + rng() * 0.8;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.05) {
        const ang = Math.atan2(z, x);
        const rimFactor = THREE.MathUtils.clamp(r / Math.max(0.1, tierR), 0, 1);
        const scallop = 1 + 0.18 * Math.sin(ang * lobes + phase) * rimFactor;
        const droop = -0.18 * tierH * (0.5 + 0.5 * Math.sin(ang * lobes + phase)) * rimFactor * rimFactor;
        pos.setXYZ(i, x * scallop, y + droop, z * scallop);
      }
    }
    boughGeo.computeVertexNormals();

    const tierMesh = new THREE.Mesh(boughGeo, foliageMat);
    tierMesh.position.y = tierY;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    group.add(tierMesh);

    if (addFuzz && tier >= 2) {
      addWoolFuzzShells(tierMesh, {
        color: '#2d6346',
        rimColor: '#ffd485',
        length: 0.11,
        layers: 3,
        density: 0.75,
        opacity: 0.55,
        colorChannel: 'green',
      });
    }
  }

  // Sleek naturally tapered crocheted evergreen spire tip (zero bulbous pom-pom!)
  const tipH = height * 0.17;
  const tipR = baseRadius * 0.24;
  const tipProfile: THREE.Vector2[] = [
    new THREE.Vector2(tipR, -tipH * 0.12),
    new THREE.Vector2(tipR * 0.72, tipH * 0.28),
    new THREE.Vector2(tipR * 0.36, tipH * 0.68),
    new THREE.Vector2(tipR * 0.12, tipH * 0.92),
    new THREE.Vector2(0.008, tipH),
  ];
  const tipGeo = new THREE.LatheGeometry(tipProfile, 14);
  tipGeo.computeVertexNormals();
  const tip = new THREE.Mesh(tipGeo, foliageMat);
  tip.position.y = topY - tipH * 0.68;
  tip.castShadow = true;
  group.add(tip);

  return group;
}

// ============================================================================
// 2. PLUSH KNITTED DECIDUOUS / AUTUMN TREE (braided trunk + smooth wool clusters)
// ============================================================================

export function buildWoolTree(
  palette: TextilePalette,
  seed: number,
  height = 9.0,
  canopyMat: THREE.Material = palette.canopyEmerald,
  barkMat: THREE.Material = palette.barkForest,
  addFuzz = false
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  const trunkH = height * 0.62;
  const baseRadius = height * 0.066;

  // 3 twisted yarn-cable strands spiraling up from buried flaring roots into boughs
  for (let s = 0; s < 3; s++) {
    const startAngle = (s * Math.PI * 2) / 3 + rng() * 0.4;
    const pts: THREE.Vector3[] = [];
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = startAngle + t * Math.PI * 1.4;
      const flare = t < 0.18 ? (0.18 - t) * 4.2 : t > 0.78 ? (t - 0.78) * 3.2 : 0;
      const rad = baseRadius * (1.12 - t * 0.42) + flare * baseRadius;
      const leanX = Math.sin(t * Math.PI) * (rng() - 0.5) * 0.22;
      const y = -1.0 + t * (trunkH + 1.0);
      pts.push(new THREE.Vector3(Math.cos(angle) * rad + leanX, y, Math.sin(angle) * rad));
    }
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, baseRadius * 0.58, 8, false),
      barkMat
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Smooth multi-lobe knitted wool crown (8 overlapping smooth spherical lobes)
  const canopyCenterY = trunkH + height * 0.13;
  const crownR = height * 0.31;
  const mainPuff = new THREE.Mesh(
    createOrganicPuffGeo(crownR * 0.96, seed + 11, 0.74, 22, 16),
    canopyMat
  );
  mainPuff.position.set(0, canopyCenterY + crownR * 0.32, 0);
  mainPuff.castShadow = true;
  mainPuff.receiveShadow = true;
  group.add(mainPuff);

  if (addFuzz) {
    addWoolFuzzShells(mainPuff, {
      color: '#c98828',
      rimColor: '#ffe08a',
      length: 0.14,
      layers: 3,
      density: 0.75,
      opacity: 0.55,
      colorChannel: 'multi',
    });
  }

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rng() * 0.3;
    const dist = crownR * (0.64 + rng() * 0.24);
    const r = crownR * (0.58 + rng() * 0.22);
    const puff = new THREE.Mesh(
      createOrganicPuffGeo(r, seed + 30 + i * 7, 0.74, 20, 14),
      canopyMat
    );
    puff.position.set(
      Math.cos(a) * dist,
      canopyCenterY + (rng() - 0.42) * crownR * 0.38,
      Math.sin(a) * dist
    );
    puff.castShadow = true;
    puff.receiveShadow = true;
    group.add(puff);
  }

  return group;
}

// ============================================================================
// 3. FOREGROUND DIORAMA PROPS: FUZZY MOSS CUSHIONS, CROCHETED FERNS, DAISIES & MARIGOLDS
// ============================================================================

export function buildMossCushion(
  palette: TextilePalette,
  radius: number,
  seed: number,
  withFuzz = true,
  alwaysColored = false
): THREE.Group {
  const group = new THREE.Group();
  const mat = alwaysColored ? palette.mossCushionAlways : palette.mossCushion;
  const geo = createOrganicPuffGeo(radius, seed, 0.46, 20, 14);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = radius * 0.2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  if (withFuzz) {
    addWoolFuzzShells(mesh, {
      color: '#5a7a26',
      rimColor: '#ffd97d',
      length: 0.085,
      layers: 4,
      density: 0.85,
      opacity: 0.7,
      colorChannel: alwaysColored ? 'multi' : 'green',
    });
  }
  return group;
}

export function buildCrochetedFern(
  palette: TextilePalette,
  seed: number,
  scale = 1.0,
  alwaysColored = false
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  const leafMat = alwaysColored ? palette.fernLeafAlways : palette.fernLeaf;
  const frondCount = 5;

  for (let f = 0; f < frondCount; f++) {
    const yaw = (f / frondCount) * Math.PI * 2 + rng() * 0.35;
    const frondGroup = new THREE.Group();
    frondGroup.rotation.y = yaw;

    const frondLen = (0.9 + rng() * 0.35) * scale;
    const archH = (0.48 + rng() * 0.2) * scale;

    // Curved knitted fern spine
    const spinePts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, archH * 0.72, frondLen * 0.38),
      new THREE.Vector3(0, archH * 0.92, frondLen * 0.72),
      new THREE.Vector3(0, archH * 0.45, frondLen),
    ];
    const curve = new THREE.CatmullRomCurve3(spinePts);
    const spine = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 8, 0.032 * scale, 5, false),
      leafMat
    );
    frondGroup.add(spine);

    // 5 pairs of plush oval crocheted fern pinnae along the arching spine!
    for (let p = 1; p <= 5; p++) {
      const t = p / 5.6;
      const pt = curve.getPoint(t);
      const pinScale = (1 - t * 0.52) * scale;
      for (const side of [-1, 1]) {
        const pinna = new THREE.Mesh(new THREE.SphereGeometry(0.11 * pinScale, 7, 6), leafMat);
        pinna.scale.set(1.55, 0.34, 0.78);
        pinna.position.set(pt.x + side * 0.14 * pinScale, pt.y, pt.z);
        pinna.rotation.y = side * -0.4;
        pinna.rotation.z = side * -0.25;
        frondGroup.add(pinna);
      }
    }

    group.add(frondGroup);
  }
  return group;
}

export interface BloomFlowerHandle {
  group: THREE.Group;
  blossom: THREE.Group;
  worldPos: THREE.Vector3;
  baseScale: number;
  phase: number;
  alwaysOpen?: boolean;
}

/** 3D chunky knitted daisy (puffy white petals + gold center) or golden marigold */
export function buildWoolFlower(
  palette: TextilePalette,
  worldPos: THREE.Vector3,
  seed: number,
  kind: 'daisy' | 'marigold' | 'wild' = 'wild',
  alwaysOpen = false
): BloomFlowerHandle {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  group.position.copy(worldPos);

  const resolvedKind =
    kind === 'wild' ? (rng() < 0.48 ? 'daisy' : rng() < 0.82 ? 'marigold' : 'wild') : kind;

  const stemH = (resolvedKind === 'daisy' ? 0.42 : 0.48) + rng() * 0.28;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.055, stemH, 6),
    palette.flowerStem
  );
  stem.position.y = stemH * 0.5;
  group.add(stem);

  // Two plush knitted leaves
  for (let l = 0; l < 2; l++) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 7, 6),
      alwaysOpen ? palette.fernLeafAlways : palette.fernLeaf
    );
    leaf.scale.set(1.55, 0.36, 0.78);
    leaf.position.set(l === 0 ? 0.13 : -0.13, stemH * 0.42, 0);
    leaf.rotation.z = l === 0 ? 0.42 : -0.42;
    group.add(leaf);
  }

  const blossom = new THREE.Group();
  blossom.position.y = stemH;

  if (resolvedKind === 'daisy') {
    const petalMat = alwaysOpen ? palette.daisyPetalAlways : palette.daisyPetal;
    const petalCount = 8;
    for (let p = 0; p < petalCount; p++) {
      const a = (p / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 7), petalMat);
      petal.scale.set(0.76, 0.42, 1.48);
      petal.position.set(Math.sin(a) * 0.21, 0.03, Math.cos(a) * 0.21);
      petal.rotation.y = a;
      petal.rotation.x = -0.18;
      blossom.add(petal);
    }
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      alwaysOpen ? palette.marigoldPetalAlways : palette.marigoldPetal
    );
    center.scale.set(1.0, 0.68, 1.0);
    center.position.y = 0.06;
    blossom.add(center);
  } else if (resolvedKind === 'marigold') {
    const petalMat = alwaysOpen ? palette.marigoldPetalAlways : palette.marigoldPetal;
    // Double-tiered ruffled golden marigold head!
    for (let tier = 0; tier < 2; tier++) {
      const count = tier === 0 ? 8 : 6;
      const rad = tier === 0 ? 0.17 : 0.1;
      for (let p = 0; p < count; p++) {
        const a = (p / count) * Math.PI * 2 + tier * 0.4;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.125, 8, 6), petalMat);
        petal.scale.set(0.85, 0.55, 1.15);
        petal.position.set(Math.sin(a) * rad, 0.04 + tier * 0.075, Math.cos(a) * rad);
        petal.rotation.y = a;
        petal.rotation.x = -0.35 - tier * 0.25;
        blossom.add(petal);
      }
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 7), palette.canopyOrange);
    center.position.y = 0.13;
    blossom.add(center);
  } else {
    const petalMat = palette.flowerPetals[Math.floor(rng() * palette.flowerPetals.length)];
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), petalMat);
      petal.scale.set(0.85, 0.35, 1.38);
      petal.position.set(Math.sin(a) * 0.19, 0.04, Math.cos(a) * 0.19);
      petal.rotation.y = a;
      petal.rotation.x = -0.25;
      blossom.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 7), palette.goldButton);
    center.scale.set(1, 0.65, 1);
    center.position.y = 0.06;
    blossom.add(center);
  }

  group.add(blossom);

  const baseScale = 0.92 + rng() * 0.42;
  blossom.scale.setScalar((alwaysOpen ? 1.05 : 0.34) * baseScale);

  return {
    group,
    blossom,
    worldPos: worldPos.clone(),
    baseScale,
    phase: rng() * Math.PI * 2,
    alwaysOpen,
  };
}

// ============================================================================
// 4. WOUND-WOOL CABLE-KNIT ROCK / BOULDER WITH CRISSCROSS STRAPS
// ============================================================================

export function buildWoundYarnRock(
  palette: TextilePalette,
  radius = 1.6,
  seed = 1,
  useCable = true
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();

  const bodyGeo = createOrganicPuffGeo(radius, seed + 5, 0.7, 20, 14);
  const body = new THREE.Mesh(bodyGeo, useCable ? palette.cliffCable : palette.rockWool);
  body.position.y = radius * 0.4;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const strapMat = rng() > 0.5 ? palette.yarnStrapCream : palette.yarnStrapGold;
  for (let i = 0; i < 2; i++) {
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.85, radius * 0.08, 7, 18),
      strapMat
    );
    strap.position.y = radius * 0.4;
    strap.rotation.set(
      (i === 0 ? 0.55 : -0.62) + (rng() - 0.5) * 0.3,
      i * 1.15 + rng() * 0.8,
      0.25
    );
    strap.scale.set(1.0, 0.74, 1.0);
    group.add(strap);
  }

  const pebbleCount = radius > 1.2 ? 2 : 1;
  for (let p = 0; p < pebbleCount; p++) {
    const pa = rng() * Math.PI * 2;
    const pr = radius * (0.28 + rng() * 0.16);
    const peb = new THREE.Mesh(
      createOrganicPuffGeo(pr, seed + 70 + p * 13, 0.65, 14, 10),
      palette.rockWool
    );
    peb.position.set(Math.cos(pa) * radius * 0.85, pr * 0.35, Math.sin(pa) * radius * 0.85);
    peb.receiveShadow = true;
    group.add(peb);
  }

  return group;
}

// ============================================================================
// 5. GIANT KNITTED FOREST MUSHROOM
// ============================================================================

export function buildKnittedMushroom(
  palette: TextilePalette,
  stemH = 2.6,
  capR = 2.1,
  capMat: THREE.Material = palette.mushroomCapRed,
  seed = 1
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();

  const stemPts = [
    new THREE.Vector3(0, -0.8, 0),
    new THREE.Vector3((rng() - 0.5) * 0.25, stemH * 0.4, (rng() - 0.5) * 0.25),
    new THREE.Vector3(0, stemH, 0),
  ];
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stemPts), 10, capR * 0.24, 10, false),
    palette.mushroomStem
  );
  stem.castShadow = true;
  stem.receiveShadow = true;
  group.add(stem);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(capR * 0.32, capR * 0.085, 8, 16),
    palette.yarnStrapCream
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = stemH * 0.78;
  group.add(collar);

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.01, capR * 0.44),
    new THREE.Vector2(capR * 0.45, capR * 0.42),
    new THREE.Vector2(capR * 0.85, capR * 0.25),
    new THREE.Vector2(capR * 1.02, capR * 0.03),
    new THREE.Vector2(capR * 0.96, -capR * 0.07),
    new THREE.Vector2(capR * 0.22, -capR * 0.05),
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(profile, 22), capMat);
  cap.position.y = stemH;
  cap.castShadow = true;
  cap.receiveShadow = true;
  group.add(cap);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rng() * 0.35;
    const dist = capR * (0.34 + rng() * 0.36);
    const spotR = capR * (0.12 + rng() * 0.06);
    const spot = new THREE.Mesh(new THREE.SphereGeometry(spotR, 12, 8), palette.yarnStrapCream);
    spot.scale.set(1.0, 0.32, 1.0);
    const normDist = dist / capR;
    const hOffset =
      normDist < 0.45
        ? THREE.MathUtils.lerp(capR * 0.44, capR * 0.42, normDist / 0.45)
        : THREE.MathUtils.lerp(capR * 0.42, capR * 0.25, (normDist - 0.45) / 0.4);
    spot.position.set(Math.cos(a) * dist, stemH + hOffset + 0.03, Math.sin(a) * dist);
    spot.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38);
    group.add(spot);
  }

  return group;
}

// ============================================================================
// 6. AMBER VILLAGE HANDCRAFTED KNITTED COTTAGE
// ============================================================================

export interface CottageBuildResult {
  group: THREE.Group;
  smokePuffs: THREE.Mesh[];
  porchGroup: THREE.Group;
}

export function buildKnittedCottage(
  palette: TextilePalette,
  wallMat: THREE.Material,
  roofMat: THREE.Material,
  seed = 1
): CottageBuildResult {
  const group = new THREE.Group();
  const W = 5.8;
  const D = 5.0;
  const wallH = 3.2;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 1.8, D + 0.5), palette.cliffCable);
  plinth.position.y = -0.65;
  plinth.receiveShadow = true;
  group.add(plinth);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, D), wallMat);
  walls.position.y = wallH * 0.5 + 0.2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const corners = [
    [-W / 2, -D / 2],
    [W / 2, -D / 2],
    [-W / 2, D / 2],
    [W / 2, D / 2],
  ];
  for (const [cx, cz] of corners) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, wallH + 0.3, 8),
      palette.barkVillage
    );
    post.position.set(cx, wallH * 0.5 + 0.2, cz);
    post.castShadow = true;
    group.add(post);
  }

  const roofShape = new THREE.Shape();
  const overhangX = W * 0.62;
  const ridgeH = 2.85;
  roofShape.moveTo(-overhangX, 0);
  roofShape.lineTo(0, ridgeH);
  roofShape.lineTo(overhangX, 0);
  roofShape.lineTo(overhangX - 0.32, -0.25);
  roofShape.lineTo(0, ridgeH - 0.42);
  roofShape.lineTo(-overhangX + 0.32, -0.25);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: D + 1.15,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -(D + 1.15) / 2);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = wallH + 0.12;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  const gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0);
  gableShape.lineTo(0, ridgeH - 0.32);
  gableShape.lineTo(W / 2, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: D - 0.08, bevelEnabled: false });
  gableGeo.translate(0, 0, -(D - 0.08) / 2);
  const gable = new THREE.Mesh(gableGeo, wallMat);
  gable.position.y = wallH + 0.15;
  gable.castShadow = true;
  group.add(gable);

  const ridgeBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, D + 1.45, 8),
    palette.whipStitch
  );
  ridgeBeam.rotation.x = Math.PI / 2;
  ridgeBeam.position.y = wallH + ridgeH + 0.15;
  group.add(ridgeBeam);

  for (let i = -3; i <= 3; i++) {
    const stitch = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.055, 6, 10),
      palette.yarnStrapCrimson
    );
    stitch.position.set(0, wallH + ridgeH + 0.14, i * 0.82);
    group.add(stitch);
  }

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.25, 0.28), palette.barkVillage);
  doorFrame.position.set(0, 1.35, D / 2 + 0.04);
  group.add(doorFrame);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.02, 0.22), palette.bridgePlank);
  doorPanel.position.set(0, 1.28, D / 2 + 0.09);
  group.add(doorPanel);

  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 12), palette.woodButton);
  knob.rotation.x = Math.PI / 2;
  knob.position.set(0.38, 1.22, D / 2 + 0.23);
  group.add(knob);

  const addWindow = (wx: number, wy: number, wz: number, rotY: number, w = 1.05, h = 1.05) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, wy, wz);
    winGroup.rotation.y = rotY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.2), palette.barkVillage);
    winGroup.add(frame);

    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), palette.windowGlow);
    pane.position.z = 0.05;
    winGroup.add(pane);

    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, h + 0.04, 0.18), palette.whipStitch);
    mV.position.z = 0.06;
    const mH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, 0.18), palette.whipStitch);
    mH.position.z = 0.06;
    winGroup.add(mV, mH);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.16, 0.34), palette.whipStitch);
    sill.position.set(0, -h / 2 - 0.1, 0.08);
    winGroup.add(sill);

    group.add(winGroup);
  };

  addWindow(-1.85, 1.95, D / 2 + 0.04, 0, 1.0, 1.05);
  addWindow(1.85, 1.95, D / 2 + 0.04, 0, 1.0, 1.05);
  addWindow(-W / 2 - 0.04, 1.95, 0.2, -Math.PI / 2, 1.15, 1.05);
  addWindow(W / 2 + 0.04, 1.95, -0.2, Math.PI / 2, 1.15, 1.05);

  const atticRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 7, 16), palette.whipStitch);
  atticRim.position.set(0, wallH + 1.2, D / 2 + 0.06);
  const atticPane = new THREE.Mesh(new THREE.CircleGeometry(0.44, 16), palette.windowGlow);
  atticPane.position.set(0, wallH + 1.2, D / 2 + 0.08);
  group.add(atticRim, atticPane);

  const porchGroup = new THREE.Group();
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.32, 1.65), palette.bridgePlank);
  porchFloor.position.set(0, 0.22, D / 2 + 0.82);
  porchFloor.receiveShadow = true;
  porchGroup.add(porchFloor);

  const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 1.85), roofMat);
  porchAwning.position.set(0, 2.75, D / 2 + 0.85);
  porchAwning.rotation.x = 0.22;
  porchAwning.castShadow = true;
  porchGroup.add(porchAwning);

  for (const px of [-1.45, 1.45]) {
    const pPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.45, 7), palette.whipStitch);
    pPost.position.set(px, 1.48, D / 2 + 1.48);
    pPost.castShadow = true;
    porchGroup.add(pPost);
  }

  const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), palette.windowGlow);
  porchBulb.position.set(0.95, 2.25, D / 2 + 1.35);
  porchGroup.add(porchBulb);
  group.add(porchGroup);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.85), palette.cliffCable);
  chimney.position.set(1.65, wallH + 2.1, -0.9);
  chimney.rotation.z = -0.06;
  chimney.castShadow = true;
  group.add(chimney);

  const chimneyRim = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 1.05), palette.whipStitch);
  chimneyRim.position.set(1.72, wallH + 3.15, -0.9);
  group.add(chimneyRim);

  const smokePuffs: THREE.Mesh[] = [];
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(
      createOrganicPuffGeo(0.36 + s * 0.14, seed + 120 + s * 9, 0.85, 16, 12),
      palette.cloudMat
    );
    puff.position.set(1.75 + s * 0.22, wallH + 3.7 + s * 0.85, -0.9 + s * 0.12);
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = seed + s * 2.1;
    group.add(puff);
    smokePuffs.push(puff);
  }

  return { group, smokePuffs, porchGroup };
}

// ============================================================================
// 7. CROCHET STREET LANTERN & BUNTING WELCOME ARCH
// ============================================================================

export function buildCrochetLantern(palette: TextilePalette, height = 3.8): THREE.Group {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.4, 0),
    new THREE.Vector3(0, height * 0.65, 0),
    new THREE.Vector3(0.18, height * 0.96, 0),
    new THREE.Vector3(0.72, height * 1.02, 0),
    new THREE.Vector3(0.88, height * 0.82, 0),
  ]);
  const post = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.11, 7, false), palette.barkVillage);
  post.castShadow = true;
  group.add(post);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.28, 10), palette.roofTerracotta);
  cap.position.set(0.88, height * 0.78, 0);
  group.add(cap);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), palette.windowGlow);
  globe.position.set(0.88, height * 0.68, 0);
  group.add(globe);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 7), palette.yarnStrapCrimson);
  tassel.rotation.x = Math.PI;
  tassel.position.set(0.88, height * 0.54, 0);
  group.add(tassel);

  return group;
}

export function buildWelcomeArch(palette: TextilePalette, span = 7.4, height = 5.8): THREE.Group {
  const group = new THREE.Group();
  const half = span / 2;

  const pts = [
    new THREE.Vector3(-half, -0.8, 0),
    new THREE.Vector3(-half * 0.98, height * 0.58, 0),
    new THREE.Vector3(-half * 0.55, height * 0.96, 0),
    new THREE.Vector3(0, height * 1.06, 0),
    new THREE.Vector3(half * 0.55, height * 0.96, 0),
    new THREE.Vector3(half * 0.98, height * 0.58, 0),
    new THREE.Vector3(half, -0.8, 0),
  ];
  const archCurve = new THREE.CatmullRomCurve3(pts);
  const mainArch = new THREE.Mesh(
    new THREE.TubeGeometry(archCurve, 24, 0.32, 9, false),
    palette.barkVillage
  );
  mainArch.castShadow = true;
  mainArch.receiveShadow = true;
  group.add(mainArch);

  const wrapPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const p = archCurve.getPoint(t);
    const a = t * Math.PI * 14;
    wrapPts.push(new THREE.Vector3(p.x + Math.cos(a) * 0.36, p.y + Math.sin(a) * 0.2, Math.sin(a) * 0.36));
  }
  const wrap = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wrapPts), 42, 0.075, 6, false),
    palette.yarnStrapCrimson
  );
  group.add(wrap);

  for (const side of [-1, 1]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 16), palette.goldButton);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(side * half * 0.94, height * 0.62, 0.26);
    group.add(btn);
  }

  const flagMats = [palette.canopyCrimson, palette.canopyGold, palette.canopyEmerald, palette.canopyTeal];
  for (let i = 0; i < 7; i++) {
    const t = 0.24 + (i / 6) * 0.52;
    const p = archCurve.getPoint(t);
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.64, 3), flagMats[i % flagMats.length]);
    flag.rotation.x = Math.PI;
    flag.position.set(p.x, p.y - 0.52, 0);
    group.add(flag);
  }

  return group;
}

// ============================================================================
// 8. WOOLEN VILLAGER NPC
// ============================================================================

export function buildVillagerNPC(
  palette: TextilePalette,
  id: string,
  position: THREE.Vector3,
  yaw: number,
  phase: number,
  tunicIndex: number,
  isChild = false
): VillagerNPC {
  const scale = isChild ? 0.68 : 1.0;
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = yaw;

  const bodyRoot = new THREE.Group();
  bodyRoot.name = 'bodyRoot';
  bodyRoot.scale.setScalar(scale);
  group.add(bodyRoot);

  const tunicMat = palette.villagerTunics[tunicIndex % palette.villagerTunics.length];

  const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 0.92, 14), tunicMat);
  tunic.position.y = 0.48;
  tunic.castShadow = true;
  tunic.receiveShadow = true;
  bodyRoot.add(tunic);

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.055, 7, 16), palette.whipStitch);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.08;
  bodyRoot.add(hem);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 8, 16), palette.villagerScarf);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.92;
  bodyRoot.add(scarf);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), palette.villagerHead);
  head.position.y = 1.18;
  head.castShadow = true;
  bodyRoot.add(head);

  const hat = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    tunicMat
  );
  hat.position.y = 1.21;
  hat.rotation.x = -0.15;
  bodyRoot.add(hat);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), palette.whipStitch);
  pom.position.set(0, 1.5, -0.06);
  bodyRoot.add(pom);

  for (const sx of [-0.095, 0.095]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), palette.darkButton);
    eye.position.set(sx, 1.2, 0.24);
    bodyRoot.add(eye);
  }

  const leftArm = new THREE.Group();
  leftArm.name = 'leftArm';
  leftArm.position.set(-0.28, 0.84, 0);
  const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 8), tunicMat);
  lMesh.position.y = -0.18;
  lMesh.rotation.z = 0.25;
  leftArm.add(lMesh);
  bodyRoot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.name = 'rightArm';
  rightArm.position.set(0.28, 0.84, 0);
  const rMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 8), tunicMat);
  rMesh.position.y = -0.18;
  rMesh.rotation.z = -0.25;
  rightArm.add(rMesh);
  bodyRoot.add(rightArm);

  if (isChild) {
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.16, 0.22, 12),
      palette.bridgePlank
    );
    basket.position.set(0, 0.56, 0.34);
    bodyRoot.add(basket);

    const redBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 12),
      palette.shrineChannelMats.red
    );
    redBall.name = 'finaleRedYarnBall';
    redBall.position.set(0, 0.68, 0.34);
    bodyRoot.add(redBall);
  }

  return {
    id,
    position: position.clone(),
    mesh: group,
    awakened: false,
    phase,
    isChild,
  };
}

// ============================================================================
// 9. GIANT SEWING BUTTON GRAPPLE ANCHOR + CROCHET HOOK STAND
// ============================================================================

export function buildGrappleAnchorMesh(palette: TextilePalette, position: THREE.Vector3): THREE.Group {
  const anchorMesh = new THREE.Group();
  anchorMesh.position.copy(position);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 22), palette.goldButton);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;
  anchorMesh.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.09, 10, 22), palette.goldButton);
  anchorMesh.add(rim);

  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.065, 8, 20), palette.bridgeRope);
  loop.rotation.y = Math.PI / 2;
  anchorMesh.add(loop);

  for (const angle of [Math.PI / 4, -Math.PI / 4]) {
    const stitch = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.52, 4, 8), palette.bridgeRope);
    stitch.rotation.z = angle;
    stitch.position.z = 0.08;
    anchorMesh.add(stitch);
  }

  return anchorMesh;
}

export function buildGrappleHookStand(
  palette: TextilePalette,
  buttonPos: THREE.Vector3,
  groundBasePos: THREE.Vector3
): THREE.Group {
  const group = new THREE.Group();
  const hookApex = buttonPos.clone().add(new THREE.Vector3(0, 1.9, 0));
  const midBack = groundBasePos
    .clone()
    .lerp(buttonPos, 0.45)
    .add(new THREE.Vector3(0, (buttonPos.y - groundBasePos.y) * 0.35 + 2.0, 0));
  const buriedBase = groundBasePos.clone().add(new THREE.Vector3(0, -1.5, 0));

  const hookCurve = new THREE.CatmullRomCurve3([
    buriedBase,
    groundBasePos.clone().add(new THREE.Vector3(0, 1.4, 0)),
    midBack,
    hookApex,
    buttonPos.clone().add(new THREE.Vector3(0, 0.9, 0)),
  ]);

  const hookMesh = new THREE.Mesh(
    new THREE.TubeGeometry(hookCurve, 22, 0.24, 9, false),
    palette.barkVillage
  );
  hookMesh.castShadow = true;
  hookMesh.receiveShadow = true;
  group.add(hookMesh);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 8, 14), palette.bridgeRope);
  collar.position.copy(hookApex);
  collar.rotation.x = Math.PI / 2;
  group.add(collar);

  const hangTie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), palette.bridgeRope);
  hangTie.position.copy(buttonPos).add(new THREE.Vector3(0, 0.62, 0));
  group.add(hangTie);

  const baseRock = buildWoundYarnRock(
    palette,
    1.05,
    Math.abs(groundBasePos.x * 7 + groundBasePos.z * 11),
    true
  );
  baseRock.position.copy(groundBasePos);
  group.add(baseRock);

  return group;
}

// ============================================================================
// 10. SCULPTED SNOW-CAPPED KNITTED ALPINE MOUNTAIN PEAKS (ZERO flat silos!)
// ============================================================================

export function buildKnittedMountainCrag(
  palette: TextilePalette,
  baseRadius: number,
  height: number,
  seed: number,
  snowCapped = true
): { group: THREE.Group; hangingRopes: THREE.Mesh[] } {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  const hangingRopes: THREE.Mesh[] = [];

  // Sweeping sculptural alpine peak with deep flared skirt rooted far underground (never floats!)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(baseRadius * 1.55, -18.0),
    new THREE.Vector2(baseRadius * 1.32, -6.0),
    new THREE.Vector2(baseRadius * 1.08, height * 0.12),
    new THREE.Vector2(baseRadius * 0.85, height * 0.32),
    new THREE.Vector2(baseRadius * 0.62, height * 0.54),
    new THREE.Vector2(baseRadius * 0.40, height * 0.74),
    new THREE.Vector2(baseRadius * 0.18, height * 0.90),
    new THREE.Vector2(baseRadius * 0.05, height * 0.98),
    new THREE.Vector2(0.01, height * 1.02),
  ];

  const mainGeo = new THREE.LatheGeometry(profile, 24);
  const pos = mainGeo.attributes.position as THREE.BufferAttribute;
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.05) {
      const ang = Math.atan2(z, x);
      const tH = THREE.MathUtils.clamp(y / height, 0, 1);
      const ridge =
        1 +
        0.16 * Math.sin(ang * 3 + tH * 1.8 + p1) +
        0.09 * Math.cos(ang * 5 - tH * 2.5 + p2);
      pos.setXYZ(i, x * ridge, y, z * ridge);
    }
  }
  mainGeo.computeVertexNormals();

  const mainPeak = new THREE.Mesh(mainGeo, snowCapped ? palette.alpineSlate : palette.cliffCable);
  mainPeak.castShadow = true;
  mainPeak.receiveShadow = true;
  group.add(mainPeak);

  // Draped crisp knitted snow-white summit cap clinging to the upper 34% of alpine peaks!
  if (snowCapped) {
    const capProfile: THREE.Vector2[] = [
      new THREE.Vector2(baseRadius * 0.45, height * 0.66),
      new THREE.Vector2(baseRadius * 0.36, height * 0.76),
      new THREE.Vector2(baseRadius * 0.19, height * 0.91),
      new THREE.Vector2(baseRadius * 0.06, height * 0.99),
      new THREE.Vector2(0.01, height * 1.035),
    ];
    const capGeo = new THREE.LatheGeometry(capProfile, 24);
    const cpos = capGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < cpos.count; i++) {
      const x = cpos.getX(i);
      const y = cpos.getY(i);
      const z = cpos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.05) {
        const ang = Math.atan2(z, x);
        const tH = THREE.MathUtils.clamp(y / height, 0, 1);
        const ridge =
          1 +
          0.16 * Math.sin(ang * 3 + tH * 1.8 + p1) +
          0.09 * Math.cos(ang * 5 - tH * 2.5 + p2);
        const skirtDrop = y < height * 0.7 ? Math.sin(ang * 4 + p1) * height * 0.05 : 0;
        cpos.setXYZ(i, x * ridge * 1.035, y + skirtDrop, z * ridge * 1.035);
      }
    }
    capGeo.computeVertexNormals();
    const snowCap = new THREE.Mesh(capGeo, palette.alpineSnow);
    snowCap.receiveShadow = true;
    group.add(snowCap);
  }

  // 2 sculpted shoulder sub-peaks
  for (let s = 0; s < 2; s++) {
    const sa = s * Math.PI + rng() * 0.9;
    const subR = baseRadius * (0.52 + rng() * 0.15);
    const subH = height * (0.46 + rng() * 0.14);
    const subProfile: THREE.Vector2[] = [
      new THREE.Vector2(subR * 1.45, -16.0),
      new THREE.Vector2(subR * 1.18, -4.0),
      new THREE.Vector2(subR * 0.88, subH * 0.3),
      new THREE.Vector2(subR * 0.56, subH * 0.62),
      new THREE.Vector2(subR * 0.22, subH * 0.9),
      new THREE.Vector2(0.01, subH),
    ];
    const subGeo = new THREE.LatheGeometry(subProfile, 16);
    subGeo.computeVertexNormals();
    const subMesh = new THREE.Mesh(subGeo, snowCapped ? palette.alpineSlate : palette.rockWool);
    subMesh.position.set(Math.cos(sa) * baseRadius * 0.62, 0, Math.sin(sa) * baseRadius * 0.62);
    subMesh.castShadow = true;
    subMesh.receiveShadow = true;
    group.add(subMesh);
  }

  // Softly draped unraveled yarn strands on closer Unraveled Mountain crags
  if (!snowCapped) {
    for (let r = 0; r < 2; r++) {
      const ra = rng() * Math.PI * 2;
      const ropeLen = height * (0.3 + rng() * 0.16);
      const drapePts = [
        new THREE.Vector3(Math.cos(ra) * baseRadius * 0.4, height * 0.66, Math.sin(ra) * baseRadius * 0.4),
        new THREE.Vector3(Math.cos(ra) * baseRadius * 0.62, height * 0.44, Math.sin(ra) * baseRadius * 0.62),
        new THREE.Vector3(Math.cos(ra) * baseRadius * 0.72, height * 0.66 - ropeLen, Math.sin(ra) * baseRadius * 0.72),
      ];
      const rope = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(drapePts), 14, 0.14, 7, false),
        r === 0 ? palette.yarnStrapCrimson : palette.yarnStrapCream
      );
      group.add(rope);
      hangingRopes.push(rope);
    }
  }

  return { group, hangingRopes };
}

// ============================================================================
// 11. COLLECTIBLE SKEIN & COLOR SHRINE
// ============================================================================

export function buildCollectibleSkeinMesh(palette: TextilePalette, position: THREE.Vector3): THREE.Group {
  const group = new THREE.Group();
  group.position.copy(position);

  for (let i = 0; i < 3; i++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 10, 20), palette.skeinGold);
    loop.scale.set(0.62, 1.38, 0.72);
    loop.rotation.y = (i * Math.PI) / 3;
    loop.castShadow = true;
    group.add(loop);
  }

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.24, 14), palette.skeinBand);
  group.add(band);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.025, 6, 20), palette.skeinGold);
  halo.rotation.x = Math.PI / 2;
  group.add(halo);

  return group;
}

export interface BuiltShrine {
  group: THREE.Group;
  onProgress: (t: number) => void;
  spoolMesh: THREE.Group;
}

export function buildColorShrine(
  palette: TextilePalette,
  channel: ColorChannel,
  position: THREE.Vector3
): BuiltShrine {
  const group = new THREE.Group();
  group.position.copy(position);

  const chanMat = palette.shrineChannelMats[channel];

  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.3, 1.6, 20), palette.shrineStone);
  baseLower.position.y = -0.5;
  baseLower.receiveShadow = true;
  group.add(baseLower);

  const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.3, 0.42, 20), palette.shrineStone);
  baseTop.position.y = 0.45;
  baseTop.receiveShadow = true;
  group.add(baseTop);

  const daisRing = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.12, 8, 26), chanMat);
  daisRing.rotation.x = Math.PI / 2;
  daisRing.position.y = 0.66;
  group.add(daisRing);

  const arches: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(c * 2.55, 0.55, s * 2.55),
      new THREE.Vector3(c * 2.8, 2.6, s * 2.8),
      new THREE.Vector3(c * 1.45, 4.55, s * 1.45),
      new THREE.Vector3(c * 0.25, 5.1, s * 0.25),
    ]);
    const archMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.24, 9, false),
      i % 2 === 0 ? chanMat : palette.whipStitch
    );
    archMesh.castShadow = true;
    archMesh.scale.setScalar(0.18);
    group.add(archMesh);
    arches.push(archMesh);
  }

  const spoolMesh = new THREE.Group();
  spoolMesh.position.y = 2.45;

  const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.35, 18), chanMat);
  spoolCore.castShadow = true;
  spoolMesh.add(spoolCore);

  for (const fy of [-0.72, 0.72]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 20), palette.woodButton);
    flange.position.y = fy;
    spoolMesh.add(flange);
  }

  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.08, 8, 26), chanMat);
  orbitRing.rotation.x = 0.5;
  spoolMesh.add(orbitRing);
  spoolMesh.scale.setScalar(0.38);
  group.add(spoolMesh);

  const onProgress = (t: number) => {
    const clamped = Math.max(0, Math.min(1, t));
    for (let i = 0; i < arches.length; i++) {
      const seg = Math.max(0, Math.min(1, (clamped - i * 0.14) / 0.44));
      const s = 0.18 + 0.82 * (seg * seg * (3 - 2 * seg));
      arches[i].scale.set(s, s, s);
    }
    const spoolScale = 0.38 + 0.68 * clamped;
    spoolMesh.scale.setScalar(spoolScale);
  };

  return { group, onProgress, spoolMesh };
}

// ============================================================================
// 12. COLOSSAL GNARLED GREAT TREE OF THREADS (reference-faithful autumn crown!)
// ============================================================================

export interface BuiltGreatTree {
  group: THREE.Group;
  redCoreStrands: THREE.Mesh[];
  hangingRibbons: THREE.Mesh[];
  altarSocket: THREE.Mesh;
}

export function buildGreatTreeOfThreads(
  palette: TextilePalette,
  treePos: THREE.Vector3,
  altarPos: THREE.Vector3
): BuiltGreatTree {
  const group = new THREE.Group();
  group.position.copy(treePos);

  const channels: ColorChannel[] = ['red', 'green', 'blue', 'yellow'];
  const redCoreStrands: THREE.Mesh[] = [];
  const hangingRibbons: THREE.Mesh[] = [];

  // 1. Massive Ancient Gnarled Braided Bark-Yarn Trunk & Sprawling Roots (8 gnarled cables!)
  for (let i = 0; i < 8; i++) {
    const startA = (i / 8) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    const branchOutA = startA + 1.35;
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const a = startA + t * Math.PI * 0.95;
      let rad = 3.6 * (1 - t * 0.25);
      if (t < 0.28) {
        const rootT = (0.28 - t) / 0.28;
        rad += rootT * rootT * 11.8; // Wide cathedral gnarled roots gripping the hillside!
      } else if (t > 0.62) {
        const boughT = (t - 0.62) / 0.38;
        rad += boughT * boughT * 15.5; // Sweeping wide umbrella oak boughs!
      }
      const twistA = t > 0.62 ? THREE.MathUtils.lerp(a, branchOutA, (t - 0.62) / 0.38) : a;
      const y = -2.2 + t * 29.5 + (t > 0.7 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * 2.4 : 0);
      pts.push(new THREE.Vector3(Math.cos(twistA) * rad, y, Math.sin(twistA) * rad));
    }
    const trunkCable = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 34, 1.45, 10, false),
      palette.treeBarkGnarled
    );
    trunkCable.castShadow = true;
    trunkCable.receiveShadow = true;
    group.add(trunkCable);
  }

  // 2. Four Luminous Woven Color-Thread Veins braided organically INTO the gnarled trunk!
  for (let i = 0; i < 4; i++) {
    const ch = channels[i];
    const startA = (i / 4) * Math.PI * 2 + 0.32;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const a = startA + t * Math.PI * 1.65;
      let rad = 3.95 * (1 - t * 0.22);
      if (t < 0.24) rad += ((0.24 - t) / 0.24) ** 2 * 9.5;
      if (t > 0.68) rad += ((t - 0.68) / 0.32) ** 2 * 11.5;
      const y = -1.6 + t * 31.0;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad));
    }
    const vein = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 34, 0.72, 9, false),
      palette.shrineChannelMats[ch]
    );
    vein.castShadow = true;
    group.add(vein);
    if (ch === 'red') redCoreStrands.push(vein);
  }

  // 3. Colossal Multi-Tiered Glowing Autumn-Gold, Sunset-Orange & Fiery-Crimson Knitted Canopy!
  // Wide majestic umbrella crown (diameter ~46m, height y=24..48m above summit) matching reference!
  const crownMats = [
    palette.treeCrownCrimson,
    palette.treeCrownOrange,
    palette.treeCrownGold,
    palette.treeCrownEmerald,
  ];
  const crownSpecs: Array<[number, number, number, number, number, boolean?]> = [
    // Majestic glowing central upper dome (sunset crimson-orange-gold!)
    [0, 44.5, 0, 9.2, 0, true],
    [-6.5, 42.5, 3.0, 7.6, 1, true],
    [6.8, 42.5, 2.8, 7.8, 2, true],
    [-4.8, 43.0, -5.8, 7.4, 0],
    [5.2, 43.2, -5.5, 7.6, 1],
    [0, 39.5, 0, 11.5, 1],
    // Broad mid-canopy fiery sunset-orange & golden umbrella ring
    [-14.5, 35.5, 5.2, 7.4, 0, true],
    [14.8, 35.8, 4.8, 7.6, 2, true],
    [-12.5, 36.8, -9.8, 7.2, 1],
    [13.0, 36.5, -9.5, 7.4, 2],
    [0, 36.5, 14.2, 7.2, 1, true],
    [0, 37.2, -14.5, 7.6, 0],
    [-8.5, 37.0, 11.5, 6.8, 2],
    [8.8, 37.2, 11.2, 6.9, 2],
    // Sweeping outer golden-lit umbrella tips (wide horizontal ancient tree silhouette!)
    [-21.2, 31.2, 1.5, 6.2, 0, true],
    [21.5, 31.5, 1.2, 6.4, 2, true],
    [-18.8, 32.0, 10.5, 5.8, 1],
    [19.2, 32.2, 10.0, 6.0, 2],
    [-18.2, 32.5, -8.5, 5.8, 0],
    [18.5, 32.5, -8.2, 6.0, 1],
    [-10.5, 31.5, 17.5, 5.6, 1],
    [10.8, 31.8, 17.2, 5.8, 2],
    [0, 32.0, 20.0, 5.6, 2],
    [0, 33.0, -20.2, 5.8, 0],
    // Lower warm emerald-amber bough cushions anchoring canopy to branches
    [-12.0, 27.5, 4.5, 5.5, 3],
    [12.2, 27.8, 4.0, 5.5, 2],
    [-7.5, 28.2, -9.2, 5.4, 3],
    [8.0, 28.0, -9.0, 5.4, 1],
  ];

  for (let i = 0; i < crownSpecs.length; i++) {
    const [cx, cy, cz, r, matIdx, fuzz] = crownSpecs[i];
    const puff = new THREE.Mesh(
      createOrganicPuffGeo(r, 700 + i * 19, 0.64, 20, 14),
      crownMats[matIdx % crownMats.length]
    );
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    group.add(puff);

    // Golden sunset rim fuzz halo on key hero crown lobes!
    if (fuzz) {
      addWoolFuzzShells(puff, {
        color: matIdx === 0 ? '#c94524' : '#eb9c26',
        rimColor: '#ffe385',
        length: 0.24,
        layers: 3,
        density: 0.65,
        opacity: 0.52,
        colorChannel: 'multi',
      });
    }
  }

  // Shimmering hanging yarn ribbons beneath the canopy
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 11.5 + (i % 3) * 3.8;
    const len = 7.5 + (i % 4) * 2.2;
    const ch = channels[i % 4];
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.04, len, 6),
      palette.shrineChannelMats[ch]
    );
    ribbon.position.set(Math.cos(a) * rad, 29.5 - len * 0.5, Math.sin(a) * rad);
    ribbon.userData.phase = i * 0.9;
    ribbon.userData.baseX = ribbon.position.x;
    group.add(ribbon);
    hangingRibbons.push(ribbon);
  }

  // Finale Sanctuary Altar in front of the Great Tree roots
  const localAltar = altarPos.clone().sub(treePos);
  const altarGroup = new THREE.Group();
  altarGroup.position.copy(localAltar);

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 0.7, 24), palette.shrineStone);
  dais.position.y = 0.15;
  dais.receiveShadow = true;
  altarGroup.add(dais);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 1.2, 16), palette.shrineStone);
  pedestal.position.y = 0.95;
  pedestal.castShadow = true;
  altarGroup.add(pedestal);

  for (let i = 0; i < 4; i++) {
    const ch = channels[i];
    const offset = (i - 1.5) * 0.85;
    const threadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(offset * 0.4, 0.55, 0),
      new THREE.Vector3(offset * 1.1, 0.48, -localAltar.z * 0.45),
      new THREE.Vector3(offset * 0.9, 1.2, -localAltar.z * 0.88),
    ]);
    const thread = new THREE.Mesh(
      new THREE.TubeGeometry(threadCurve, 16, 0.14, 7, false),
      palette.shrineChannelMats[ch]
    );
    altarGroup.add(thread);
  }

  const altarSocket = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.12, 8, 20),
    palette.shrineChannelMats.red
  );
  altarSocket.position.y = 2.05;
  altarGroup.add(altarSocket);

  group.add(altarGroup);

  return { group, redCoreStrands, hangingRibbons, altarSocket };
}

// ============================================================================
// 13. WOOLEN GRASS INSTANCED SYSTEM (5-blade plush arched wool-tuft clusters!)
// ============================================================================

export function buildWoolGrassGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const bladeSpecs: Array<{ angle: number; height: number; width: number; lean: number; offset: number }> = [
    { angle: 0.15, height: 0.64, width: 0.098, lean: 0.24, offset: 0.05 },
    { angle: 1.42, height: 0.52, width: 0.090, lean: 0.28, offset: 0.08 },
    { angle: 2.68, height: 0.59, width: 0.094, lean: 0.22, offset: 0.06 },
    { angle: 3.95, height: 0.46, width: 0.086, lean: 0.30, offset: 0.09 },
    { angle: 5.18, height: 0.55, width: 0.092, lean: 0.25, offset: 0.07 },
  ];
  const segsY = 4;
  let vertOffset = 0;

  for (let b = 0; b < bladeSpecs.length; b++) {
    const { angle, height, width, lean, offset } = bladeSpecs[b];
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    for (let s = 0; s <= segsY; s++) {
      const t = s / segsY;
      const w = width * Math.sin(Math.acos(t * 0.92));
      const y = height * (t - 0.14 * t * t * t);
      const out = offset + lean * Math.pow(t, 1.65);

      const tx = -sinA * w;
      const tz = cosA * w;
      const cx = cosA * out;
      const cz = sinA * out;

      positions.push(cx - tx, y, cz - tz);
      positions.push(cx + tx, y, cz + tz);

      const nx = cosA * 0.42;
      const ny = 0.88;
      const nz = sinA * 0.42;
      normals.push(nx, ny, nz, nx, ny, nz);

      uvs.push(0, t, 1, t);

      if (s < segsY) {
        const row0 = vertOffset + s * 2;
        const row1 = row0 + 2;
        indices.push(row0, row0 + 1, row1);
        indices.push(row0 + 1, row1 + 1, row1);
      }
    }
    vertOffset += (segsY + 1) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export interface ExcludeCircle {
  x: number;
  z: number;
  r: number;
}

export function buildWoolGrassField(
  terrain: Terrain,
  palette: TextilePalette,
  excludeCircles: ExcludeCircle[],
  maxInstances = 20000
): { mesh: THREE.InstancedMesh; maxCount: number } {
  const geo = buildWoolGrassGeometry();
  const mesh = new THREE.InstancedMesh(geo, palette.grassMat, maxInstances);
  mesh.name = 'WoolGrassField';
  mesh.frustumCulled = false;

  const rng = seededRand(4242);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const norm = new THREE.Vector3();

  let placed = 0;
  let attempts = 0;
  const maxAttempts = maxInstances * 7;

  while (placed < maxInstances && attempts < maxAttempts) {
    attempts++;
    // Bias 18% of tufts right onto the iconic foreground Spawn Overlook Ridge for lush carpet density!
    const nearSpawn = placed < maxInstances * 0.16;
    const x = nearSpawn ? (rng() * 2 - 1) * 32 : (rng() * 2 - 1) * 124;
    const z = nearSpawn ? 87 + rng() * 22 : (rng() * 2 - 1) * 124;

    if (terrain.isWaterAt(x, z)) continue;
    if (terrain.getPathWeight(x, z) > 0.34) continue;

    const y = terrain.getHeightAt(x, z);
    if (y < terrain.getWaterSurfaceY(x) + 0.35 || y > 27.0) continue;

    terrain.getNormalAt(x, z, norm);
    if (norm.y < 0.80) continue;

    let blocked = false;
    for (let i = 0; i < excludeCircles.length; i++) {
      const ex = excludeCircles[i];
      if ((x - ex.x) ** 2 + (z - ex.z) ** 2 < ex.r * ex.r) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const biome = terrain.getBiomeAt(x, z);
    if (biome === 'mountains' && rng() > 0.38) continue;

    const scaleXZ = 0.85 + rng() * 0.78;
    const scaleY = (biome === 'forest' ? 1.12 : 0.88) + rng() * 0.65;

    dummy.position.set(x, y - 0.05, z);
    dummy.rotation.set((rng() - 0.5) * 0.14, rng() * Math.PI * 2, (rng() - 0.5) * 0.14);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);

    if (biome === 'forest') {
      color.setHSL(0.36 + (rng() - 0.5) * 0.04, 0.48, 0.38 + rng() * 0.12);
    } else if (biome === 'village' || biome === 'tree') {
      color.setHSL(0.24 + (rng() - 0.5) * 0.04, 0.52, 0.48 + rng() * 0.14);
    } else if (biome === 'coast') {
      color.setHSL(0.38 + (rng() - 0.5) * 0.05, 0.42, 0.45 + rng() * 0.12);
    } else {
      // Sunlit golden-olive valley moss grass
      color.setHSL(0.25 + (rng() - 0.5) * 0.04, 0.50, 0.46 + rng() * 0.14);
    }
    mesh.setColorAt(placed, color);
    placed++;
  }

  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  return { mesh, maxCount: placed };
}

// ============================================================================
// 14. CURVED BRAIDED YARN RIVER, WATERFALL, SPLASH FOAM & VALLEY MIST
// ============================================================================

export function buildYarnStreamRibbon(
  points: THREE.Vector3[],
  widths: number[],
  mat: THREE.Material,
  samples = 48
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const right = new THREE.Vector3();

  let accumLen = 0;
  let prevPt = curve.getPoint(0);

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPoint(t);
    if (i > 0) accumLen += p.distanceTo(prevPt);
    prevPt = p;

    curve.getTangent(t, tangent);
    right.crossVectors(tangent, up).normalize();

    const wIdx = t * (widths.length - 1);
    const w0 = widths[Math.floor(wIdx)];
    const w1 = widths[Math.min(widths.length - 1, Math.ceil(wIdx))];
    const halfW = THREE.MathUtils.lerp(w0, w1, wIdx - Math.floor(wIdx)) * 0.5;

    const leftP = p.clone().addScaledVector(right, -halfW);
    const rightP = p.clone().addScaledVector(right, halfW);

    positions.push(leftP.x, leftP.y, leftP.z);
    positions.push(rightP.x, rightP.y, rightP.z);
    normals.push(0, 1, 0, 0, 1, 0);

    const vCoord = accumLen / 10.0;
    uvs.push(0, vCoord, 1, vCoord);

    if (i < samples) {
      const r0 = i * 2;
      const r1 = r0 + 2;
      indices.push(r0, r1, r0 + 1);
      indices.push(r0 + 1, r1, r1 + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'BraidedYarnStream';
  return mesh;
}

export function buildYarnWaterfall(
  topCenter: THREE.Vector3,
  bottomCenter: THREE.Vector3,
  width: number,
  mat: THREE.Material
): THREE.Mesh {
  const dirXZ = new THREE.Vector3(bottomCenter.x - topCenter.x, 0, bottomCenter.z - topCenter.z).normalize();
  const right = new THREE.Vector3(-dirXZ.z, 0, dirXZ.x).normalize();

  const segsV = 22;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segsV; i++) {
    const t = i / segsV;
    const x = THREE.MathUtils.lerp(topCenter.x, bottomCenter.x, Math.pow(t, 0.7));
    const z = THREE.MathUtils.lerp(topCenter.z, bottomCenter.z, Math.pow(t, 0.7));
    const y = THREE.MathUtils.lerp(topCenter.y, bottomCenter.y, t * t * 0.78 + t * 0.22);
    const halfW = width * 0.5 * (0.85 + 0.32 * t);

    const pL = new THREE.Vector3(x, y, z).addScaledVector(right, -halfW);
    const pR = new THREE.Vector3(x, y, z).addScaledVector(right, halfW);
    positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    normals.push(dirXZ.x, 0.35, dirXZ.z, dirXZ.x, 0.35, dirXZ.z);
    uvs.push(0, t * 2.2, 1, t * 2.2);

    if (i < segsV) {
      const r0 = i * 2;
      const r1 = r0 + 2;
      indices.push(r0, r1, r0 + 1);
      indices.push(r0 + 1, r1, r1 + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'YarnWaterfall';
  return mesh;
}

export function buildWoolWaterfallSplash(
  palette: TextilePalette,
  center: THREE.Vector3,
  width: number
): { group: THREE.Group; puffs: THREE.Mesh[] } {
  const group = new THREE.Group();
  group.position.copy(center);
  const puffs: THREE.Mesh[] = [];
  const rng = seededRand(5511);

  for (let i = 0; i < 10; i++) {
    const t = (i / 9) * 2 - 1;
    const r = 1.35 + (1 - Math.abs(t)) * 1.1 + rng() * 0.5;
    const puff = new THREE.Mesh(createOrganicPuffGeo(r, 620 + i * 13, 0.65, 18, 14), palette.cloudMat);
    puff.position.set(
      t * width * 0.54 + (rng() - 0.5) * 1.0,
      0.3 + (1 - Math.abs(t)) * 0.6 + rng() * 0.35,
      (rng() - 0.5) * 2.2
    );
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = i * 0.85;
    group.add(puff);
    puffs.push(puff);
  }
  return { group, puffs };
}

/** Soft drifting cotton-wool canyon mist ribbon filling valley gorges & alpine troughs */
export function buildValleyMistRibbon(
  palette: TextilePalette,
  pos: THREE.Vector3,
  width: number,
  depth: number,
  yaw = 0
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth, 8, 8);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, palette.valleyMistMat);
  mesh.position.copy(pos);
  mesh.rotation.y = yaw;
  mesh.renderOrder = 2;
  return mesh;
}

// ============================================================================
// 15. WOVEN PATH RUNNER CARPET STRIP
// ============================================================================

export function buildWovenPathRunner(
  terrain: Terrain,
  waypoints: Array<[number, number]>,
  width: number,
  mat: THREE.Material
): THREE.Mesh {
  const pts = waypoints.map(([x, z]) => new THREE.Vector3(x, terrain.getHeightAt(x, z) + 0.08, z));
  const curve = new THREE.CatmullRomCurve3(pts);
  const samples = Math.max(24, waypoints.length * 10);

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();
  const nTmp = new THREE.Vector3();

  let accum = 0;
  let prev = curve.getPoint(0);

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPoint(t);
    if (i > 0) accum += p.distanceTo(prev);
    prev = p;

    curve.getTangent(t, tan);
    right.crossVectors(tan, up).normalize();

    const lx = p.x - right.x * width * 0.5;
    const lz = p.z - right.z * width * 0.5;
    const rx = p.x + right.x * width * 0.5;
    const rz = p.z + right.z * width * 0.5;

    const ly = terrain.getHeightAt(lx, lz) + 0.08;
    const ry = terrain.getHeightAt(rx, rz) + 0.08;

    positions.push(lx, ly, lz, rx, ry, rz);
    terrain.getNormalAt(lx, lz, nTmp);
    normals.push(nTmp.x, nTmp.y, nTmp.z);
    terrain.getNormalAt(rx, rz, nTmp);
    normals.push(nTmp.x, nTmp.y, nTmp.z);
    uvs.push(0, accum / 4.0, 1, accum / 4.0);

    if (i < samples) {
      const r0 = i * 2;
      const r1 = r0 + 2;
      indices.push(r0, r1, r0 + 1);
      indices.push(r0 + 1, r1, r1 + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'WovenPathRunner';
  return mesh;
}

// ============================================================================
// 16. GOLDEN-HOUR SUNSET SKY DOME, WOOL CLOUDS, SUN ORB, GOD RAYS & LINT
// ============================================================================

export function buildWoolCloud(palette: TextilePalette, seed: number, scale = 1.0): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  const lobes = 5 + Math.floor(rng() * 3);

  for (let i = 0; i < lobes; i++) {
    const t = (i / (lobes - 1)) * 2 - 1;
    const r = (4.2 + (1 - Math.abs(t)) * 3.8 + rng() * 1.5) * scale;
    const puff = new THREE.Mesh(
      createOrganicPuffGeo(r, seed + i * 17, 0.52, 20, 14),
      palette.cloudMat
    );
    puff.position.set(
      t * 11.5 * scale,
      (1 - Math.abs(t)) * 2.0 * scale + (rng() - 0.5) * 1.1 * scale,
      (rng() - 0.5) * 4.2 * scale
    );
    group.add(puff);
  }
  return group;
}

export function buildSkyElements(palette: TextilePalette): {
  skyGroup: THREE.Group;
  clouds: Array<{ mesh: THREE.Group; speed: number; baseY: number; phase: number }>;
  sunOrb: THREE.Mesh;
  lintPoints: THREE.Points;
} {
  const skyGroup = new THREE.Group();
  skyGroup.name = 'WoolSkyElements';

  // 1. Golden-Hour Sunset Sky Dome enveloping the entire diorama
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(420, 32, 20),
    palette.sunsetSkyMat
  );
  skyDome.name = 'SunsetSkyDome';
  skyDome.frustumCulled = false;
  skyGroup.add(skyDome);

  // 2. Radiant Golden Yarn-Ball Sun positioned behind-right of the Great Tree (reference sunset!)
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(11.5, 28, 22), palette.sunOrbMat);
  sunOrb.position.set(48, 66, -210);
  skyGroup.add(sunOrb);

  // 3. Soft diagonal volumetric sunlit wool-dust shafts descending from golden sunset
  const rayTargets: Array<[number, number, number, number]> = [
    [12, 46, -110, 16],  // Behind-right of Great Tree
    [-68, 30, 12, 11],   // Emerald Forest glade
    [98, 28, -4, 11],    // Azure Coast Waterfall
    [8, 28, 76, 12],     // Valley Misty Canyon Gorge
  ];
  const sunDir = sunOrb.position.clone().normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const rayQuat = new THREE.Quaternion().setFromUnitVectors(up, sunDir);

  for (const [rx, ry, rz, radius] of rayTargets) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.52, radius * 1.18, 86, 16, 1, true),
      palette.godRayMat
    );
    shaft.position.set(rx, ry, rz);
    shaft.quaternion.copy(rayQuat);
    skyGroup.add(shaft);
  }

  // 4. 16 Drifting smooth backlit fluffy wool clouds
  const clouds: Array<{ mesh: THREE.Group; speed: number; baseY: number; phase: number }> = [];
  const rng = seededRand(8899);
  for (let i = 0; i < 16; i++) {
    const scale = 0.85 + rng() * 0.85;
    const cloud = buildWoolCloud(palette, 300 + i * 31, scale);
    const baseY = 72 + rng() * 28;
    cloud.position.set((rng() * 2 - 1) * 175, baseY, (rng() * 2 - 1) * 175);
    cloud.rotation.y = rng() * Math.PI * 2;
    skyGroup.add(cloud);
    clouds.push({
      mesh: cloud,
      speed: 0.75 + rng() * 1.15,
      baseY,
      phase: rng() * Math.PI * 2,
    });
  }

  // 5. Floating sunlit wool lint / golden pollen motes
  const lintCount = 820;
  const lintPos = new Float32Array(lintCount * 3);
  for (let i = 0; i < lintCount; i++) {
    lintPos[i * 3] = (rng() * 2 - 1) * 130;
    lintPos[i * 3 + 1] = 4.5 + rng() * 34;
    lintPos[i * 3 + 2] = (rng() * 2 - 1) * 130;
  }
  const lintGeo = new THREE.BufferGeometry();
  lintGeo.setAttribute('position', new THREE.BufferAttribute(lintPos, 3));
  const lintPoints = new THREE.Points(lintGeo, palette.lintMat);
  lintPoints.name = 'FloatingWoolLint';
  skyGroup.add(lintPoints);

  return { skyGroup, clouds, sunOrb, lintPoints };
}
