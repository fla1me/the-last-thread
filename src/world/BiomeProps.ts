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
  createLacyFoliageMaterial,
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
  alpineRangeMat: THREE.MeshPhysicalMaterial;
  barkForest: THREE.MeshPhysicalMaterial;
  barkVillage: THREE.MeshPhysicalMaterial;
  barkMountain: THREE.MeshPhysicalMaterial;
  treeBarkGnarled: THREE.MeshPhysicalMaterial;
  pineDark: THREE.MeshPhysicalMaterial;
  pineMid: THREE.MeshPhysicalMaterial;
  pineTeal: THREE.MeshPhysicalMaterial;
  pineFoliageMat: THREE.Material;
  canopyEmerald: THREE.MeshPhysicalMaterial;
  canopySage: THREE.MeshPhysicalMaterial;
  canopyGold: THREE.MeshPhysicalMaterial;
  canopyOrange: THREE.MeshPhysicalMaterial;
  canopyTeal: THREE.MeshPhysicalMaterial;
  canopyCrimson: THREE.MeshPhysicalMaterial;
  greatTreeFoliageMat: THREE.Material;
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

export interface PaletteOverrides {
  greatTreeFoliageMat?: THREE.Material;
  pineFoliageMat?: THREE.Material;
}

export function createTextilePalette(
  textures: TextileTextureLibrary,
  overrides: PaletteOverrides = {}
): TextilePalette {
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

  // Custom v3 InstancedMesh Lacy Knitted Foliage Shaders (sunlit golden subsurface translucency + height/aerial fog!)
  const greatTreeFoliageMat =
    overrides.greatTreeFoliageMat ??
    createLacyFoliageMaterial(textures, {
      color: '#ffffff',
      subsurfaceColor: '#ffbe47',
      colorChannel: 'multi',
      windAmplitude: 0.14,
      alphaCutoff: 0.36,
      subsurfaceStrength: 1.05,
      unrestoredWarmth: 0.78, // Great Tree glows majestically with warm autumn sunset amber even from frame 1!
    });

  const pineFoliageMat =
    overrides.pineFoliageMat ??
    createLacyFoliageMaterial(textures, {
      color: '#ffffff',
      subsurfaceColor: '#7eb87a',
      colorChannel: 'green',
      windAmplitude: 0.08,
      alphaCutoff: 0.38,
      subsurfaceStrength: 0.55,
      unrestoredWarmth: 0.35, // Rich dark spruce-slate foreground pines with soft frosted twilight depth!
    });

  return {
    terrain: createTerrainMaterial(textures, {
      repeat: [96, 96],
      normalScale: 0.30,
      bumpScale: 0.08,
      colorChannel: 'multi',
    }),
    // Sweeping 360° continuous knitted Alpine Horizon Range (soft felt/knit snow & slate ridges)
    alpineRangeMat: createFeltMaterial(textures, {
      color: '#ffffff',
      sheenColor: '#d9e4f5',
      vertexColors: true,
      colorChannel: 'always',
      repeat: [18, 8],
      normalScale: 0.95,
      bumpScale: 0.03,
      roughness: 0.94,
    }),
    barkForest: createBarkYarnMaterial(textures, {
      color: '#3f2a1d',
      colorChannel: 'multi',
      repeat: [2, 5],
    }),
    barkVillage: createBarkYarnMaterial(textures, {
      color: '#63432d',
      colorChannel: 'yellow',
      repeat: [2, 4],
    }),
    barkMountain: createBarkYarnMaterial(textures, {
      color: '#524942',
      colorChannel: 'multi',
      repeat: [2, 4],
    }),
    treeBarkGnarled: createBarkYarnMaterial(textures, {
      color: '#634a35',
      sheenColor: '#e0bf96',
      colorChannel: 'always',
      repeat: [3, 6],
      normalScale: 1.55,
    }),
    pineDark: createKnitMaterial(textures, {
      color: '#17382b',
      sheenColor: '#73b090',
      colorChannel: 'green',
      repeat: [4, 3],
      normalScale: 1.35,
    }),
    pineMid: createKnitMaterial(textures, {
      color: '#23523a',
      sheenColor: '#91cf9e',
      colorChannel: 'green',
      repeat: [4, 3],
      normalScale: 1.35,
    }),
    pineTeal: createKnitMaterial(textures, {
      color: '#214d4a',
      sheenColor: '#88ccc4',
      colorChannel: 'multi',
      repeat: [4, 3],
      normalScale: 1.35,
    }),
    pineFoliageMat,
    canopyEmerald: createKnitMaterial(textures, {
      color: '#2f733f',
      sheenColor: '#a6e69e',
      colorChannel: 'green',
      repeat: [3, 3],
    }),
    canopySage: createKnitMaterial(textures, {
      color: '#4f8a48',
      sheenColor: '#c7eb9f',
      colorChannel: 'green',
      repeat: [3, 3],
    }),
    canopyGold: createKnitMaterial(textures, {
      color: '#d99326',
      sheenColor: '#ffe48f',
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
    canopyOrange: createKnitMaterial(textures, {
      color: '#cc5b24',
      sheenColor: '#ffc478',
      colorChannel: 'yellow',
      repeat: [3, 3],
    }),
    canopyTeal: createKnitMaterial(textures, {
      color: '#2b736e',
      sheenColor: '#91ded8',
      colorChannel: 'blue',
      repeat: [3, 3],
    }),
    canopyCrimson: createKnitMaterial(textures, {
      color: '#b53528',
      sheenColor: '#ffa07a',
      colorChannel: 'red',
      repeat: [3, 3],
    }),
    greatTreeFoliageMat,
    mossCushion: createFeltMaterial(textures, {
      color: '#486826',
      sheenColor: '#cce079',
      colorChannel: 'green',
      repeat: [3, 3],
      normalScale: 1.25,
    }),
    mossCushionAlways: createFeltMaterial(textures, {
      color: '#4e6f29',
      sheenColor: '#e0ed87',
      colorChannel: 'multi',
      repeat: [3, 3],
      normalScale: 1.25,
    }),
    fernLeaf: createKnitMaterial(textures, {
      color: '#346950',
      sheenColor: '#9cdbb5',
      colorChannel: 'green',
      repeat: [2, 2],
      side: THREE.DoubleSide,
    }),
    fernLeafAlways: createKnitMaterial(textures, {
      color: '#3c7358',
      sheenColor: '#aee6c8',
      colorChannel: 'multi',
      repeat: [2, 2],
      side: THREE.DoubleSide,
    }),
    daisyPetal: createKnitMaterial(textures, {
      color: '#f5efe2',
      sheenColor: '#fffbf0',
      colorChannel: 'green',
      repeat: [2, 2],
    }),
    daisyPetalAlways: createKnitMaterial(textures, {
      color: '#f6f0e4',
      sheenColor: '#fffdf5',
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
      colorChannel: 'always',
      repeat: [2, 2],
    }),
    rockWool: createFeltMaterial(textures, {
      color: '#6b6c70',
      sheenColor: '#c7c5c0',
      colorChannel: 'multi',
      repeat: [3, 3],
      normalScale: 1.35,
    }),
    cliffCable: createCableMaterial(textures, {
      color: '#63666c',
      sheenColor: '#c2c5cc',
      colorChannel: 'multi',
      repeat: [4, 5],
      normalScale: 1.4,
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
      color: '#e0cfb5',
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
      color: '#c4aa82',
      colorChannel: 'multi',
      repeat: [2, 16],
      normalScale: 1.15,
    }),
    whipStitch: createBarkYarnMaterial(textures, {
      color: '#ede0c7',
      colorChannel: 'yellow',
      repeat: [1, 6],
    }),
    windowGlow: createEmbroideredWindowMaterial(textures, {
      colorChannel: 'yellow',
      windowGlowColor: '#ffba52',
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
      color: '#3b7339',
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
      color: '#9c6e46',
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
      color: '#ccb690',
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
      baseColor: '#294c21',
      tipColor: '#8ca642',
      swayAmplitude: 0.13,
      playerPushRadius: 1.85,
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
      flowSpeed: 1.5,
      colorChannel: 'always',
    }),
    cloudMat: createWoolCloudMaterial({ opacity: 0.92 }),
    sunsetSkyMat: createSunsetSkyDomeMaterial(),
    valleyMistMat: createValleyMistMaterial(),
    sunOrbMat: createSunOrbMaterial(),
    godRayMat: createGodRayMaterial({ opacity: 0.085 }),
    lintMat: createLintParticlesMaterial({ size: 20.0, opacity: 0.62, colorChannel: 'multi' }),
  };
}

export function seededRand(seed: number): () => number {
  let s = Math.floor(seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createOrganicPuffGeo(
  radius: number,
  seed: number,
  squashY = 0.78,
  widthSegs = 20,
  heightSegs = 14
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
      0.085 * Math.sin(nx * 3.2 + p1) * Math.cos(nz * 3.0 + p2) +
      0.055 * Math.sin(ny * 4.0 + nx * 2.2 + p3) +
      0.03 * Math.cos(nz * 5.0 - ny * 3.4 + p1);
    pos.setXYZ(i, ox * n, oy * n * squashY, oz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Creates a softly arched crossed-quad lacy foliage tuft card for InstancedMesh trees & pines */
export function createLacyTuftCardGeometry(radius = 1.0): THREE.BufferGeometry {
  // 2 intersecting slightly domed knitted leaf-cluster quads -> volumetric from EVERY angle!
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const planes = [
    { rotY: 0, tiltX: 0.25 },
    { rotY: Math.PI / 2, tiltX: -0.2 },
    { rotY: Math.PI / 4, tiltX: 0.72 }, // Gently tilted top cap leaf
  ];

  let vOff = 0;
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (const pl of planes) {
    euler.set(pl.tiltX, pl.rotY, 0);
    q.setFromEuler(euler);

    const corners: Array<[number, number, number, number]> = [
      [-radius, -radius * 0.85, 0, 0],
      [radius, -radius * 0.85, 1, 0],
      [-radius, radius * 0.85, 0, 1],
      [radius, radius * 0.85, 1, 1],
    ];
    for (const [cx, cy, u, vv] of corners) {
      // Slight dome curvature so cards never look paper-flat
      const zCurve = -(cx * cx + cy * cy) * 0.14;
      v.set(cx, cy, zCurve).applyQuaternion(q);
      positions.push(v.x, v.y, v.z);
      // Outward radial-upward normal for luminous sunlit crown shading
      n.set(cx * 0.45, cy * 0.45 + 0.65, 0.55).normalize().applyQuaternion(q);
      normals.push(n.x, n.y, n.z);
      uvs.push(u, vv);
    }
    indices.push(vOff, vOff + 1, vOff + 2, vOff + 1, vOff + 3, vOff + 2);
    vOff += 4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

// ============================================================================
// 1. DENSE ORGANIC CROCHETED SPRUCE FOREST SYSTEM (180+ lush full-bodied pines!)
// ============================================================================

export interface PinePlacement {
  x: number;
  y: number;
  z: number;
  height: number;
  seed: number;
  tone: 'dark' | 'mid' | 'teal';
}

/**
 * Builds an entire lush forest of 180+ full-bodied knitted evergreen spruce trees
 * using only 2 InstancedMesh draw calls (trunks + 30 overlapping drooping bough tufts per tree)!
 * ZERO flat umbrella discs, ZERO bald plastic poles!
 */
export function buildInstancedSpruceForest(
  palette: TextilePalette,
  placements: PinePlacement[]
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'InstancedSpruceForest';

  const treeCount = placements.length;
  if (treeCount === 0) return group;

  // 1. Tapered bark-yarn trunks (anchored deeply into hills)
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.42, 1.0, 8);
  trunkGeo.translate(0, 0.42, 0);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, palette.barkForest, treeCount);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  // 2. Sculpted drooping crocheted spruce bough tufts:
  // 18 fuller overlapping clusters per tree (6 whorls × 3) = lush organic conifer with ~36% less overdraw -> 60+ FPS!
  const tuftsPerTree = 18;
  const tuftGeo = createLacyTuftCardGeometry(1.18);
  const boughInst = new THREE.InstancedMesh(
    tuftGeo,
    palette.pineFoliageMat,
    treeCount * tuftsPerTree
  );
  boughInst.castShadow = true;
  boughInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const cDarkCore = new THREE.Color('#132c1f');
  const cMidPine = new THREE.Color('#1e442c');
  const cTealPine = new THREE.Color('#193b37');
  const cSunTip = new THREE.Color('#3b6940');
  let tuftIdx = 0;

  for (let i = 0; i < treeCount; i++) {
    const p = placements[i];
    const rng = seededRand(p.seed);
    const h = p.height;

    dummy.position.set(p.x, p.y - 1.2, p.z);
    dummy.rotation.set((rng() - 0.5) * 0.04, rng() * Math.PI * 2, (rng() - 0.5) * 0.04);
    dummy.scale.set(h * 0.11, h * 0.85, h * 0.11);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    const whorls = 6;
    const perWhorl = 3;
    for (let w = 0; w < whorls; w++) {
      const wt = w / (whorls - 1);
      const wy = p.y + h * (0.16 + wt * 0.80);
      const whorlR = h * 0.20 * (1 - wt * 0.84);
      const tuftSize = h * (0.215 * (1 - wt * 0.64) + 0.042);
      const baseAngle = w * 1.05 + rng() * 0.5;

      for (let b = 0; b < perWhorl; b++) {
        const ang = baseAngle + (b / perWhorl) * Math.PI * 2 + (rng() - 0.5) * 0.35;
        const rOff = whorlR * (0.58 + rng() * 0.36);

        dummy.position.set(
          p.x + Math.cos(ang) * rOff,
          wy + (rng() - 0.5) * h * 0.045,
          p.z + Math.sin(ang) * rOff
        );
        dummy.rotation.set(
          0.24 + (1 - wt) * 0.20 + (rng() - 0.5) * 0.22,
          ang + rng() * 0.5,
          (rng() - 0.5) * 0.22
        );
        dummy.scale.set(
          tuftSize * (1.14 + rng() * 0.26),
          tuftSize * (0.82 + rng() * 0.20),
          tuftSize * (1.14 + rng() * 0.26)
        );
        dummy.updateMatrix();
        boughInst.setMatrixAt(tuftIdx, dummy.matrix);

        // Rich deep pine-emerald core (#1a3b2a) -> warm sunlit evergreen tips (#3b6940), NEVER flat pastel mint!
        const baseC = p.tone === 'dark' ? cDarkCore : p.tone === 'teal' ? cTealPine : cMidPine;
        const tipMix = THREE.MathUtils.clamp(wt * 0.72 + (rng() - 0.35) * 0.25, 0, 1);
        color.copy(baseC).lerp(cSunTip, tipMix * 0.82);
        boughInst.setColorAt(tuftIdx, color);
        tuftIdx++;
      }
    }
  }

  trunkInst.instanceMatrix.needsUpdate = true;
  boughInst.instanceMatrix.needsUpdate = true;
  if (boughInst.instanceColor) boughInst.instanceColor.needsUpdate = true;
  boughInst.frustumCulled = false;
  trunkInst.frustumCulled = false;

  group.add(trunkInst, boughInst);
  return group;
}

/**
 * Dramatic silhouetted overhanging dark crocheted pine trunk & foreground bough
 * framing the extreme LEFT edge of the opening vista (just like the reference!).
 */
export function buildForegroundFramingBough(
  palette: TextilePalette,
  basePos: THREE.Vector3
): THREE.Group {
  const group = new THREE.Group();
  group.position.copy(basePos);

  // Dark gnarled framing pine trunk leaning softly inward on the far left
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -2.5, 0),
    new THREE.Vector3(0.4, 2.5, -0.3),
    new THREE.Vector3(1.1, 6.2, -0.8),
    new THREE.Vector3(1.8, 9.8, -1.2),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 16, 0.52, 8, false),
    palette.barkForest
  );
  trunk.castShadow = true;
  group.add(trunk);

  // Two dark overhanging pine boughs arching gracefully across top-left sky corner
  const boughCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.9, 5.4, -0.6),
      new THREE.Vector3(3.4, 5.8, -1.2),
      new THREE.Vector3(6.2, 5.2, -1.5),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.3, 7.1, -0.9),
      new THREE.Vector3(4.5, 7.6, -1.6),
      new THREE.Vector3(8.0, 6.9, -2.0),
    ]),
  ];

  const tuftGeo = createLacyTuftCardGeometry(0.85);
  const foliageInst = new THREE.InstancedMesh(tuftGeo, palette.pineFoliageMat, 48);
  const dummy = new THREE.Object3D();
  const darkCol = new THREE.Color('#0c2119');
  let idx = 0;

  for (let cIdx = 0; cIdx < boughCurves.length; cIdx++) {
    const curve = boughCurves[cIdx];
    const branch = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 12, 0.16, 6, false),
      palette.barkForest
    );
    group.add(branch);

    const rng = seededRand(880 + cIdx * 71);
    for (let k = 0; k < 24; k++) {
      const t = 0.15 + (k / 23) * 0.85;
      const pt = curve.getPoint(t);
      dummy.position.set(
        pt.x + (rng() - 0.5) * 1.1,
        pt.y - 0.15 + (rng() - 0.5) * 0.8,
        pt.z + (rng() - 0.5) * 1.0
      );
      dummy.rotation.set(rng() * 0.8, rng() * Math.PI * 2, rng() * 0.5);
      const sc = (0.75 + rng() * 0.55) * (1.15 - t * 0.35);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      foliageInst.setMatrixAt(idx, dummy.matrix);
      foliageInst.setColorAt(idx, darkCol);
      idx++;
    }
  }
  foliageInst.instanceMatrix.needsUpdate = true;
  if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
  group.add(foliageInst);

  return group;
}

// ============================================================================
// 2. AUTUMN-GOLD / DECIDUOUS KNITTED TREE (lacy instanced foliage crown!)
// ============================================================================

export function buildWoolTree(
  palette: TextilePalette,
  seed: number,
  height = 9.0,
  canopyTint: THREE.ColorRepresentation = '#d98a26',
  barkMat: THREE.Material = palette.barkVillage
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();
  const trunkH = height * 0.56;
  const baseRadius = height * 0.062;

  for (let s = 0; s < 3; s++) {
    const startAngle = (s * Math.PI * 2) / 3 + rng() * 0.4;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      const angle = startAngle + t * Math.PI * 1.3;
      const flare = t < 0.18 ? (0.18 - t) * 4.0 : t > 0.72 ? (t - 0.72) * 3.8 : 0;
      const rad = baseRadius * (1.1 - t * 0.45) + flare * baseRadius;
      pts.push(new THREE.Vector3(Math.cos(angle) * rad, -1.0 + t * (trunkH + 1.0), Math.sin(angle) * rad));
    }
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, baseRadius * 0.52, 7, false),
      barkMat
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Lacy InstancedMesh foliage clusters instead of solid blobs!
  const count = 42;
  const cardGeo = createLacyTuftCardGeometry(height * 0.145);
  const canopyInst = new THREE.InstancedMesh(cardGeo, palette.greatTreeFoliageMat, count);
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const baseCol = new THREE.Color(canopyTint);
  const sunCol = new THREE.Color('#ffcf5e');
  const tmpCol = new THREE.Color();
  const dummy = new THREE.Object3D();
  const crownCenterY = trunkH + height * 0.18;
  const crownR = height * 0.34;

  for (let i = 0; i < count; i++) {
    const u = rng();
    const v = rng();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const rad = crownR * Math.pow(rng(), 0.42);
    const px = Math.sin(phi) * Math.cos(theta) * rad;
    const py = Math.cos(phi) * rad * 0.68;
    const pz = Math.sin(phi) * Math.sin(theta) * rad;

    dummy.position.set(px, crownCenterY + py, pz);
    dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    const sc = 0.72 + rng() * 0.56;
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);

    const sunBias = THREE.MathUtils.clamp((py / crownR + 0.5) * 0.75 + rng() * 0.25, 0, 1);
    tmpCol.copy(baseCol).lerp(sunCol, sunBias * 0.42);
    canopyInst.setColorAt(i, tmpCol);
  }
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  group.add(canopyInst);

  return group;
}

// ============================================================================
// 3. DELICATE FOREGROUND FLORA: SMALL 0.22–0.34m DAISIES, MARIGOLDS, FERNS & LOW MOSS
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
  // Subtle, natural low velvety moss mound (NOT giant cauliflower lump!)
  const geo = createOrganicPuffGeo(radius, seed, 0.32, 18, 12);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = radius * 0.1;
  mesh.receiveShadow = true;
  group.add(mesh);

  if (withFuzz) {
    addWoolFuzzShells(mesh, {
      color: '#567827',
      rimColor: '#ffe08a',
      length: 0.018, // Delicate tight velvety fuzz!
      layers: 3,
      density: 0.9,
      opacity: 0.6,
      colorChannel: alwaysColored ? 'multi' : 'green',
    });
  }
  return group;
}

export function buildCrochetedFern(
  palette: TextilePalette,
  seed: number,
  scale = 0.48,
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

    const frondLen = (0.72 + rng() * 0.28) * scale;
    const archH = (0.42 + rng() * 0.16) * scale;

    const spinePts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, archH * 0.72, frondLen * 0.38),
      new THREE.Vector3(0, archH * 0.94, frondLen * 0.72),
      new THREE.Vector3(0, archH * 0.48, frondLen),
    ];
    const curve = new THREE.CatmullRomCurve3(spinePts);
    const spine = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 7, 0.024 * scale, 5, false),
      leafMat
    );
    frondGroup.add(spine);

    for (let p = 1; p <= 5; p++) {
      const t = p / 5.6;
      const pt = curve.getPoint(t);
      const pinScale = (1 - t * 0.5) * scale;
      for (const side of [-1, 1]) {
        const pinna = new THREE.Mesh(new THREE.SphereGeometry(0.09 * pinScale, 6, 5), leafMat);
        pinna.scale.set(1.5, 0.32, 0.74);
        pinna.position.set(pt.x + side * 0.11 * pinScale, pt.y, pt.z);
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

/**
 * Delicate knee-high (0.18–0.32m) 3D knitted daisy or golden marigold cluster!
 * (4× smaller & more delicate than Pass 3's giant mutant flowers!)
 */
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
    kind === 'wild' ? (rng() < 0.52 ? 'daisy' : rng() < 0.86 ? 'marigold' : 'wild') : kind;

  const stemH = 0.17 + rng() * 0.13; // Delicate 0.17–0.30m height!
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.018, stemH, 6),
    palette.flowerStem
  );
  stem.position.y = stemH * 0.5;
  group.add(stem);

  // Two tiny delicate leaves near base
  for (let l = 0; l < 2; l++) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 6, 5),
      alwaysOpen ? palette.fernLeafAlways : palette.fernLeaf
    );
    leaf.scale.set(1.55, 0.34, 0.72);
    leaf.position.set(l === 0 ? 0.045 : -0.045, stemH * 0.36, 0);
    leaf.rotation.z = l === 0 ? 0.45 : -0.45;
    group.add(leaf);
  }

  const blossom = new THREE.Group();
  blossom.position.y = stemH;

  if (resolvedKind === 'daisy') {
    const petalMat = alwaysOpen ? palette.daisyPetalAlways : palette.daisyPetal;
    const petalCount = 7;
    for (let p = 0; p < petalCount; p++) {
      const a = (p / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.046, 7, 6), petalMat);
      petal.scale.set(0.75, 0.42, 1.48);
      petal.position.set(Math.sin(a) * 0.068, 0.01, Math.cos(a) * 0.068);
      petal.rotation.y = a;
      petal.rotation.x = -0.18;
      blossom.add(petal);
    }
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 8, 7),
      alwaysOpen ? palette.marigoldPetalAlways : palette.marigoldPetal
    );
    center.scale.set(1.0, 0.65, 1.0);
    center.position.y = 0.02;
    blossom.add(center);
  } else if (resolvedKind === 'marigold') {
    const petalMat = alwaysOpen ? palette.marigoldPetalAlways : palette.marigoldPetal;
    for (let tier = 0; tier < 2; tier++) {
      const count = tier === 0 ? 7 : 5;
      const rad = tier === 0 ? 0.055 : 0.032;
      for (let p = 0; p < count; p++) {
        const a = (p / count) * Math.PI * 2 + tier * 0.4;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.04, 7, 5), petalMat);
        petal.scale.set(0.85, 0.55, 1.15);
        petal.position.set(Math.sin(a) * rad, 0.015 + tier * 0.024, Math.cos(a) * rad);
        petal.rotation.y = a;
        petal.rotation.x = -0.35 - tier * 0.25;
        blossom.add(petal);
      }
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), palette.canopyOrange);
    center.position.y = 0.044;
    blossom.add(center);
  } else {
    const petalMat = palette.flowerPetals[Math.floor(rng() * palette.flowerPetals.length)];
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.052, 7, 5), petalMat);
      petal.scale.set(0.85, 0.35, 1.38);
      petal.position.set(Math.sin(a) * 0.062, 0.012, Math.cos(a) * 0.062);
      petal.rotation.y = a;
      petal.rotation.x = -0.24;
      blossom.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.04, 7, 6), palette.goldButton);
    center.scale.set(1, 0.65, 1);
    center.position.y = 0.02;
    blossom.add(center);
  }

  group.add(blossom);

  const baseScale = 0.88 + rng() * 0.36;
  blossom.scale.setScalar((alwaysOpen ? 1.0 : 0.34) * baseScale);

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
// 4. WOUND-WOOL CABLE-KNIT ROCK & GIANT KNITTED MUSHROOM
// ============================================================================

export function buildWoundYarnRock(
  palette: TextilePalette,
  radius = 1.4,
  seed = 1,
  useCable = false
): THREE.Group {
  const rng = seededRand(seed);
  const group = new THREE.Group();

  const bodyGeo = createOrganicPuffGeo(radius, seed + 5, 0.62, 18, 13);
  const body = new THREE.Mesh(bodyGeo, useCable ? palette.cliffCable : palette.rockWool);
  body.position.y = radius * 0.32;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const strapMat = rng() > 0.5 ? palette.yarnStrapCream : palette.yarnStrapGold;
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.84, radius * 0.065, 6, 16),
    strapMat
  );
  strap.position.y = radius * 0.32;
  strap.rotation.set(0.5 + (rng() - 0.5) * 0.3, rng() * 1.6, 0.25);
  strap.scale.set(1.0, 0.68, 1.0);
  group.add(strap);

  const pebbleCount = radius > 1.2 ? 2 : 1;
  for (let p = 0; p < pebbleCount; p++) {
    const pa = rng() * Math.PI * 2;
    const pr = radius * (0.28 + rng() * 0.16);
    const peb = new THREE.Mesh(
      createOrganicPuffGeo(pr, seed + 70 + p * 13, 0.58, 12, 9),
      palette.rockWool
    );
    peb.position.set(Math.cos(pa) * radius * 0.82, pr * 0.28, Math.sin(pa) * radius * 0.82);
    peb.receiveShadow = true;
    group.add(peb);
  }

  return group;
}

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
// 5. UPGRADED HANDCRAFTED STOP-MOTION AMBER VILLAGE COTTAGE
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
  const W = 5.9;
  const D = 5.2;
  const wallH = 3.25;

  // Cobblestone-wool plinth extending deeply into hillside
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.65, 2.0, D + 0.65), palette.cliffCable);
  plinth.position.y = -0.75;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Main cozy knitted walls + timber-yarn waist belt
  const walls = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, D), wallMat);
  walls.position.y = wallH * 0.5 + 0.2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.2, D + 0.2), palette.barkVillage);
  belt.position.y = 0.36;
  group.add(belt);

  // Chunky half-timbered braided corner beams + diagonal eaves braces
  const corners = [
    [-W / 2, -D / 2],
    [W / 2, -D / 2],
    [-W / 2, D / 2],
    [W / 2, D / 2],
  ];
  for (const [cx, cz] of corners) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, wallH + 0.38, 8),
      palette.barkVillage
    );
    post.position.set(cx, wallH * 0.5 + 0.2, cz);
    post.castShadow = true;
    group.add(post);
  }

  // Gently flared storybook pitched roof with overhanging scalloped eaves!
  const roofShape = new THREE.Shape();
  const overhangX = W * 0.68;
  const ridgeH = 3.05;
  roofShape.moveTo(-overhangX, -0.18);
  roofShape.quadraticCurveTo(-overhangX * 0.52, ridgeH * 0.48, 0, ridgeH);
  roofShape.quadraticCurveTo(overhangX * 0.52, ridgeH * 0.48, overhangX, -0.18);
  roofShape.lineTo(overhangX - 0.36, -0.4);
  roofShape.quadraticCurveTo(overhangX * 0.48, ridgeH * 0.36, 0, ridgeH - 0.46);
  roofShape.quadraticCurveTo(-overhangX * 0.48, ridgeH * 0.36, -overhangX + 0.36, -0.4);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: D + 1.4,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -(D + 1.4) / 2);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = wallH + 0.12;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Scalloped blanket-stitch yarn pom border along both side eaves!
  for (const side of [-1, 1]) {
    for (let z = -3; z <= 3; z++) {
      const scallop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 7), palette.whipStitch);
      scallop.position.set(side * (overhangX - 0.08), wallH - 0.16, z * 0.96);
      group.add(scallop);
    }
  }

  // Triangular gable walls front & back + decorative half-timber gable beams
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0);
  gableShape.lineTo(0, ridgeH - 0.36);
  gableShape.lineTo(W / 2, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: D - 0.08, bevelEnabled: false });
  gableGeo.translate(0, 0, -(D - 0.08) / 2);
  const gable = new THREE.Mesh(gableGeo, wallMat);
  gable.position.y = wallH + 0.14;
  gable.castShadow = true;
  group.add(gable);

  // Whip-stitch roof ridge beam + crimson stitch loops
  const ridgeBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, D + 1.65, 8),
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
    stitch.position.set(0, wallH + ridgeH + 0.14, i * 0.86);
    group.add(stitch);
  }

  // Arched recessed knitted doorway + glossy wooden button doorknob + stone step!
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.3, 0.32), palette.barkVillage);
  doorFrame.position.set(0, 1.36, D / 2 + 0.04);
  group.add(doorFrame);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.04, 0.24), palette.bridgePlank);
  doorPanel.position.set(0, 1.28, D / 2 + 0.09);
  group.add(doorPanel);

  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 12), palette.woodButton);
  knob.rotation.x = Math.PI / 2;
  knob.position.set(0.38, 1.22, D / 2 + 0.24);
  group.add(knob);

  // Recessed multi-pane glowing embroidered windows with cozy shutters & flower-box sills!
  const addWindow = (wx: number, wy: number, wz: number, rotY: number, w = 1.08, h = 1.12) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, wy, wz);
    winGroup.rotation.y = rotY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, h + 0.28, 0.24), palette.barkVillage);
    winGroup.add(frame);

    const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), palette.windowGlow);
    pane.position.z = 0.06;
    winGroup.add(pane);

    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, h + 0.04, 0.2), palette.whipStitch);
    mV.position.z = 0.08;
    const mH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, 0.2), palette.whipStitch);
    mH.position.z = 0.08;
    winGroup.add(mV, mH);

    // Cozy knitted flower-box sill beneath each window
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.42, 0.22, 0.42), palette.barkVillage);
    sill.position.set(0, -h / 2 - 0.14, 0.12);
    winGroup.add(sill);

    for (let f = -1; f <= 1; f++) {
      const miniBloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 7, 6),
        f === 0 ? palette.marigoldPetalAlways : palette.daisyPetalAlways
      );
      miniBloom.position.set(f * 0.28, -h / 2 + 0.02, 0.18);
      winGroup.add(miniBloom);
    }

    group.add(winGroup);
  };

  addWindow(-1.88, 1.98, D / 2 + 0.04, 0, 1.02, 1.08);
  addWindow(1.88, 1.98, D / 2 + 0.04, 0, 1.02, 1.08);
  addWindow(-W / 2 - 0.04, 1.98, 0.2, -Math.PI / 2, 1.16, 1.08);
  addWindow(W / 2 + 0.04, 1.98, -0.2, Math.PI / 2, 1.16, 1.08);

  const atticRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.09, 8, 18), palette.whipStitch);
  atticRim.position.set(0, wallH + 1.25, D / 2 + 0.06);
  const atticPane = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), palette.windowGlow);
  atticPane.position.set(0, wallH + 1.25, D / 2 + 0.08);
  group.add(atticRim, atticPane);

  // Cozy yarn picket fence flanking the front garden
  for (const side of [-1, 1]) {
    for (let p = 0; p < 3; p++) {
      const picket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.075, 0.85, 6),
        palette.whipStitch
      );
      picket.position.set(side * (2.15 + p * 0.58), 0.45, D / 2 + 1.55);
      group.add(picket);
    }
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 1.35, 6),
      palette.barkVillage
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(side * 2.72, 0.65, D / 2 + 1.55);
    group.add(rail);
  }

  // Porch overhang + posts (stitchable on cottage #3!)
  const porchGroup = new THREE.Group();
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.34, 1.7), palette.bridgePlank);
  porchFloor.position.set(0, 0.22, D / 2 + 0.85);
  porchFloor.receiveShadow = true;
  porchGroup.add(porchFloor);

  const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.24, 1.9), roofMat);
  porchAwning.position.set(0, 2.78, D / 2 + 0.88);
  porchAwning.rotation.x = 0.22;
  porchAwning.castShadow = true;
  porchGroup.add(porchAwning);

  for (const px of [-1.48, 1.48]) {
    const pPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.48, 8), palette.whipStitch);
    pPost.position.set(px, 1.5, D / 2 + 1.52);
    pPost.castShadow = true;
    porchGroup.add(pPost);
  }

  const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), palette.windowGlow);
  porchBulb.position.set(0.95, 2.28, D / 2 + 1.38);
  porchGroup.add(porchBulb);
  group.add(porchGroup);

  // Crooked stone-wool chimney stack + rising wool smoke puffs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.25, 0.9), palette.cliffCable);
  chimney.position.set(1.7, wallH + 2.2, -0.9);
  chimney.rotation.z = -0.05;
  chimney.castShadow = true;
  group.add(chimney);

  const chimneyRim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.26, 1.12), palette.whipStitch);
  chimneyRim.position.set(1.76, wallH + 3.3, -0.9);
  group.add(chimneyRim);

  const smokePuffs: THREE.Mesh[] = [];
  for (let s = 0; s < 3; s++) {
    const puff = new THREE.Mesh(
      createOrganicPuffGeo(0.32 + s * 0.12, seed + 120 + s * 9, 0.82, 14, 10),
      palette.cloudMat
    );
    puff.position.set(1.8 + s * 0.2, wallH + 3.8 + s * 0.82, -0.9 + s * 0.12);
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = seed + s * 2.1;
    group.add(puff);
    smokePuffs.push(puff);
  }

  return { group, smokePuffs, porchGroup };
}

// ============================================================================
// 6. CROCHET LANTERN, WELCOME ARCH, VILLAGER, GRAPPLE ANCHOR & SHRINE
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
    false
  );
  baseRock.position.copy(groundBasePos);
  group.add(baseRock);

  return group;
}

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
// 7. ICONIC GREAT TREE OF THREADS — GNARLED OAK + 1,650 LACY BACKLIT FOLIAGE TUFTS!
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
  const limbTips: Array<{ pos: THREE.Vector3; radius: number }> = [];

  // 1. Massive Ancient Gnarled Braided Oak Trunk + 8 Sweeping Hillside Roots & 16 Reaching Limbs!
  for (let i = 0; i < 8; i++) {
    const startA = (i / 8) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    const limbA = startA + 1.15;
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const a = startA + t * Math.PI * 0.82;
      let rad = 3.5 * (1 - t * 0.25);
      if (t < 0.3) {
        const rootT = (0.3 - t) / 0.3;
        rad += rootT * rootT * 13.5; // Massive gnarled oak roots sprawling across the hilltop!
      } else if (t > 0.56) {
        const boughT = (t - 0.56) / 0.44;
        rad += boughT * boughT * 20.5; // Sweeping ancient oak limbs!
      }
      const twistA = t > 0.56 ? THREE.MathUtils.lerp(a, limbA, (t - 0.56) / 0.44) : a;
      const y = -2.4 + t * 28.0 + (t > 0.65 ? Math.sin(((t - 0.65) / 0.35) * Math.PI) * 3.8 : 0);
      pts.push(new THREE.Vector3(Math.cos(twistA) * rad, y, Math.sin(twistA) * rad));
    }
    const limbCurve = new THREE.CatmullRomCurve3(pts);
    const trunkCable = new THREE.Mesh(
      new THREE.TubeGeometry(limbCurve, 34, 1.38, 10, false),
      palette.treeBarkGnarled
    );
    trunkCable.castShadow = true;
    trunkCable.receiveShadow = true;
    group.add(trunkCable);

    // Record branch crown zones along upper outer boughs for lacy foliage distribution
    limbTips.push({ pos: limbCurve.getPoint(0.84), radius: 8.5 });
    limbTips.push({ pos: limbCurve.getPoint(0.98), radius: 7.4 });

    // Secondary upward sub-branch forking off each main limb into the towering upper crown!
    const forkBase = limbCurve.getPoint(0.72);
    const forkMid = forkBase
      .clone()
      .add(new THREE.Vector3(Math.cos(limbA + 0.4) * 5.2, 6.8, Math.sin(limbA + 0.4) * 5.2));
    const forkTop = forkMid
      .clone()
      .add(new THREE.Vector3(Math.cos(limbA + 0.25) * 4.5, 6.2, Math.sin(limbA + 0.25) * 4.5));
    const forkMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([forkBase, forkMid, forkTop]), 14, 0.72, 8, false),
      palette.treeBarkGnarled
    );
    forkMesh.castShadow = true;
    group.add(forkMesh);
    limbTips.push({ pos: forkTop, radius: 8.0 });
  }

  // Central towering crown heart anchor
  limbTips.push({ pos: new THREE.Vector3(0, 39.5, 0), radius: 11.5 });
  limbTips.push({ pos: new THREE.Vector3(0, 44.5, 0), radius: 8.5 });
  limbTips.push({ pos: new THREE.Vector3(-7, 37.0, 5), radius: 9.0 });
  limbTips.push({ pos: new THREE.Vector3(7, 37.5, 4), radius: 9.0 });
  limbTips.push({ pos: new THREE.Vector3(0, 35.0, -8), radius: 9.5 });

  // 2. Four Luminous Braided Color-Thread Veins spiraled gracefully INTO the gnarled trunk!
  for (let i = 0; i < 4; i++) {
    const ch = channels[i];
    const startA = (i / 4) * Math.PI * 2 + 0.32;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const a = startA + t * Math.PI * 1.65;
      let rad = 3.85 * (1 - t * 0.22);
      if (t < 0.24) rad += ((0.24 - t) / 0.24) ** 2 * 9.5;
      if (t > 0.68) rad += ((t - 0.68) / 0.32) ** 2 * 11.5;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, -1.6 + t * 30.0, Math.sin(a) * rad));
    }
    const vein = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 34, 0.66, 9, false),
      palette.shrineChannelMats[ch]
    );
    vein.castShadow = true;
    group.add(vein);
    if (ch === 'red') redCoreStrands.push(vein);
  }

  // 3. BREATHTAKING LACY BACKLIT AUTUMN-SUNSET CROWN (1,650 InstancedMesh knitted leaf-tufts!)
  // ZERO blobby spheres! Organic feathered lacy silhouette glowing with crimson-rust, burnt orange,
  // molten sunset gold & emerald undersides!
  const foliageCount = 1150;
  const leafCardGeo = createLacyTuftCardGeometry(2.65);
  const crownInst = new THREE.InstancedMesh(leafCardGeo, palette.greatTreeFoliageMat, foliageCount);
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;
  crownInst.frustumCulled = false;

  const rng = seededRand(9001);
  const dummy = new THREE.Object3D();
  const cDeepRust = new THREE.Color('#8f2318');
  const cCrimson = new THREE.Color('#cc3b1f');
  const cOrange = new THREE.Color('#eb701c');
  const cGold = new THREE.Color('#ffbe38');
  const cSunTip = new THREE.Color('#ffe87a');
  const cShadowLeaf = new THREE.Color('#52241a');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < foliageCount; i++) {
    const cluster = limbTips[i % limbTips.length];
    const u = rng();
    const v = rng();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    // Concentrate tufts near outer lacy canopy shell for airy light-filtering branches!
    const r = cluster.radius * (0.32 + 0.76 * Math.pow(rng(), 0.55));
    const px = cluster.pos.x + Math.sin(phi) * Math.cos(theta) * r;
    const py = cluster.pos.y + Math.cos(phi) * r * 0.64;
    const pz = cluster.pos.z + Math.sin(phi) * Math.sin(theta) * r;

    dummy.position.set(px, py, pz);
    dummy.rotation.set(rng() * Math.PI, rng() * Math.PI * 2, rng() * Math.PI);
    const sc = 0.62 + rng() * 0.78;
    dummy.scale.set(sc * (0.9 + rng() * 0.3), sc * (0.75 + rng() * 0.3), sc * (0.9 + rng() * 0.3));
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);

    // Rich painter's sunset gradient:
    // Deep crimson-rust underside/left -> fiery burnt orange mid -> radiant sunlit gold on upper-right facing the sun!
    const heightNorm = THREE.MathUtils.clamp((py - 23.0) / 26.0, 0, 1);
    const sunSide = THREE.MathUtils.clamp((px + 20.0) / 42.0, 0, 1);
    const radialOut = THREE.MathUtils.clamp(Math.hypot(px, pz) / 26.0, 0, 1);
    const warmth = THREE.MathUtils.clamp(heightNorm * 0.55 + sunSide * 0.32 + (rng() - 0.5) * 0.22, 0, 1);

    if (warmth < 0.25) {
      tmpCol.copy(cShadowLeaf).lerp(cDeepRust, warmth / 0.25);
    } else if (warmth < 0.52) {
      tmpCol.copy(cDeepRust).lerp(cCrimson, (warmth - 0.25) / 0.27);
    } else if (warmth < 0.78) {
      tmpCol.copy(cCrimson).lerp(cOrange, (warmth - 0.52) / 0.26);
    } else {
      tmpCol.copy(cOrange).lerp(cGold, (warmth - 0.78) / 0.22);
    }
    // Luminous golden backlit crown tips around the sun-facing edge!
    if (radialOut > 0.68 && sunSide > 0.45 && heightNorm > 0.35) {
      tmpCol.lerp(cSunTip, (radialOut - 0.68) * 1.45);
    }
    crownInst.setColorAt(i, tmpCol);
  }
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  group.add(crownInst);

  // Shimmering hanging yarn ribbons beneath the boughs
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 11.5 + (i % 3) * 4.0;
    const len = 7.2 + (i % 4) * 2.0;
    const ch = channels[i % 4];
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.04, len, 6),
      palette.shrineChannelMats[ch]
    );
    ribbon.position.set(Math.cos(a) * rad, 27.5 - len * 0.5, Math.sin(a) * rad);
    ribbon.userData.phase = i * 0.9;
    ribbon.userData.baseX = ribbon.position.x;
    group.add(ribbon);
    hangingRibbons.push(ribbon);
  }

  // Finale Sanctuary Altar right in front of the Great Tree roots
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
// 8. VELVETY FINE WOOLEN GRASS CARPET (42,000 fine tapered moss/grass tufts!)
// ============================================================================

export function buildWoolGrassGeometry(): THREE.BufferGeometry {
  // 5 fine, organically curved tapered wool-moss blades per tuft (plush carpet, zero chunky spikes!)
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const bladeSpecs: Array<{ angle: number; height: number; width: number; lean: number; offset: number }> = [
    { angle: 0.15, height: 0.40, width: 0.056, lean: 0.16, offset: 0.04 },
    { angle: 1.42, height: 0.32, width: 0.052, lean: 0.19, offset: 0.06 },
    { angle: 2.68, height: 0.37, width: 0.054, lean: 0.15, offset: 0.05 },
    { angle: 3.95, height: 0.29, width: 0.050, lean: 0.20, offset: 0.07 },
    { angle: 5.18, height: 0.35, width: 0.052, lean: 0.17, offset: 0.06 },
  ];
  const segsY = 3;
  let vertOffset = 0;

  for (let b = 0; b < bladeSpecs.length; b++) {
    const { angle, height, width, lean, offset } = bladeSpecs[b];
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    for (let s = 0; s <= segsY; s++) {
      const t = s / segsY;
      const w = width * (1.0 - t * 0.88);
      const y = height * (t - 0.16 * t * t * t);
      const out = offset + lean * Math.pow(t, 1.65);

      const tx = -sinA * w;
      const tz = cosA * w;
      const cx = cosA * out;
      const cz = sinA * out;

      positions.push(cx - tx, y, cz - tz);
      positions.push(cx + tx, y, cz + tz);

      const nx = cosA * 0.38;
      const ny = 0.91;
      const nz = sinA * 0.38;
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
  maxInstances = 24000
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
  const maxAttempts = maxInstances * 6;

  while (placed < maxInstances && attempts < maxAttempts) {
    attempts++;
    // Concentrate 26% on the Foreground Overlook Ridge & Gorge Rim for an ultra-lush mossy carpet!
    const nearSpawn = placed < maxInstances * 0.26;
    const x = nearSpawn ? (rng() * 2 - 1) * 26 : (rng() * 2 - 1) * 124;
    const z = nearSpawn ? 86 + rng() * 22 : (rng() * 2 - 1) * 124;

    if (terrain.isWaterAt(x, z)) continue;
    if (terrain.getPathWeight(x, z) > 0.38) continue;

    const y = terrain.getHeightAt(x, z);
    if (y < terrain.getWaterSurfaceY(x) + 0.35 || y > 27.5) continue;

    terrain.getNormalAt(x, z, norm);
    if (norm.y < 0.78) continue;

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
    if (biome === 'mountains' && rng() > 0.36) continue;

    const scaleXZ = nearSpawn ? 0.78 + rng() * 0.58 : 0.92 + rng() * 0.75;
    const scaleY = (biome === 'forest' ? 1.1 : nearSpawn ? 0.82 : 0.95) + rng() * 0.55;

    dummy.position.set(x, y - 0.04, z);
    dummy.rotation.set((rng() - 0.5) * 0.16, rng() * Math.PI * 2, (rng() - 0.5) * 0.16);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);

    if (biome === 'forest') {
      color.setHSL(0.35 + (rng() - 0.5) * 0.04, 0.44, 0.34 + rng() * 0.11);
    } else if (biome === 'village' || biome === 'tree') {
      color.setHSL(0.24 + (rng() - 0.5) * 0.04, 0.46, 0.42 + rng() * 0.12);
    } else if (biome === 'coast') {
      color.setHSL(0.38 + (rng() - 0.5) * 0.05, 0.38, 0.40 + rng() * 0.11);
    } else {
      // Earthy golden-olive valley moss carpet (zero neon lime!)
      color.setHSL(0.24 + (rng() - 0.5) * 0.04, 0.44, 0.38 + rng() * 0.13);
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
// 9. BRAIDED YARN RIVER, WATERFALL, SPLASH FOAM, MIST & SKY (ZERO CARTOON BLOBS!)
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

    positions.push(leftP.x, leftP.y, leftP.z, rightP.x, rightP.y, rightP.z);
    normals.push(0, 1, 0, 0, 1, 0);
    const vCoord = accumLen / 10.0;
    uvs.push(0, vCoord, 1, vCoord);

    if (i < samples) {
      const r0 = i * 2;
      const r1 = r0 + 2;
      indices.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1);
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
    const halfW = width * 0.5 * (0.85 + 0.34 * t);

    const pL = new THREE.Vector3(x, y, z).addScaledVector(right, -halfW);
    const pR = new THREE.Vector3(x, y, z).addScaledVector(right, halfW);
    positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
    normals.push(dirXZ.x, 0.35, dirXZ.z, dirXZ.x, 0.35, dirXZ.z);
    uvs.push(0, t * 2.2, 1, t * 2.2);

    if (i < segsV) {
      const r0 = i * 2;
      const r1 = r0 + 2;
      indices.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1);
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
    const r = 1.2 + (1 - Math.abs(t)) * 1.0 + rng() * 0.45;
    const puff = new THREE.Mesh(createOrganicPuffGeo(r, 620 + i * 13, 0.62, 16, 12), palette.cloudMat);
    puff.position.set(
      t * width * 0.52 + (rng() - 0.5) * 0.9,
      0.28 + (1 - Math.abs(t)) * 0.55 + rng() * 0.35,
      (rng() - 0.5) * 2.0
    );
    puff.userData.baseY = puff.position.y;
    puff.userData.phase = i * 0.85;
    group.add(puff);
    puffs.push(puff);
  }
  return { group, puffs };
}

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
      indices.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1);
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

/**
 * Sky Elements (v3.1): Single radiant sunset sun rendered seamlessly by the Sunset Sky Dome!
 * NO duplicate 3D sun orb mesh (eliminates twin-sun artifact!). Includes diagonal volumetric sunbeams & floating wool lint!
 */
export function buildSkyElements(palette: TextilePalette): {
  skyGroup: THREE.Group;
  clouds: Array<{ mesh: THREE.Group; speed: number; baseY: number; phase: number }>;
  sunOrb: THREE.Object3D | null;
  lintPoints: THREE.Points;
} {
  const skyGroup = new THREE.Group();
  skyGroup.name = 'WoolSkyElements';

  // 1. Soft diagonal volumetric sunlit wool-dust shafts descending from the sky-dome sun direction
  const rayTargets: Array<[number, number, number, number]> = [
    [16, 48, -112, 16],
    [-64, 30, 12, 11],
    [98, 28, -4, 11],
    [4, 26, 76, 13],
  ];
  const sunDir = new THREE.Vector3(48, 66, -210).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const rayQuat = new THREE.Quaternion().setFromUnitVectors(up, sunDir);

  for (const [rx, ry, rz, radius] of rayTargets) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.5, radius * 1.2, 90, 16, 1, true),
      palette.godRayMat
    );
    shaft.position.set(rx, ry, rz);
    shaft.quaternion.copy(rayQuat);
    skyGroup.add(shaft);
  }

  // 2. Floating sunlit wool lint / golden pollen motes drifting softly in the sunset air
  const rng = seededRand(8899);
  const lintCount = 720;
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

  return { skyGroup, clouds: [], sunOrb: null, lintPoints };
}
