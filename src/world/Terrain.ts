import * as THREE from 'three';
import type { BiomeId, TerrainQuery } from '../types';

export const WORLD_SIZE = 320;
export const WORLD_HALF = WORLD_SIZE / 2;
export const WATER_LEVEL_VALLEY = 2.85;
export const WATER_LEVEL_COAST = 3.2;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}

function fbm(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * (noise2D(x * freq, z * freq) * 2 - 1);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return value / norm;
}

function ridgeFbm(x: number, z: number, octaves = 3): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1.0 - Math.abs(noise2D(x * freq, z * freq) * 2 - 1);
    value += amp * n * n;
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return value / norm;
}

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / lenSq, 0, 1);
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

/** Stitched road polylines connecting all 6 biomes */
const ROAD_SEGMENTS: Array<[number, number, number, number, number]> = [
  // Elevated spawn overlook -> canyon bridge -> Red Shrine -> Amber Village
  [0, 102, 0, 88, 3.8],
  [0, 74, 0, 63, 4.0],
  [0, 63, -2, 46, 3.8],
  [-2, 46, 0, 28, 4.2],
  [0, 28, 0, 12, 5.0],
  // Amber Village -> Emerald Forest (West)
  [0, 12, -24, 14, 3.6],
  [-24, 14, -44, 18, 3.4],
  [-44, 18, -62, 16, 3.4],
  [-62, 16, -76, 12, 3.8],
  [-76, 12, -88, 28, 3.0],
  // Amber Village -> Azure Coast (East)
  [0, 12, 24, 16, 3.6],
  [24, 16, 48, 20, 3.5],
  [48, 20, 62, 20, 3.4],
  // Amber Village -> Unraveled Mountains -> Great Tree Summit
  [0, 12, 0, -14, 4.2],
  [0, -14, 0, -34, 3.8],
  [0, -34, 0, -56, 3.6],
  [0, -56, 0, -76, 3.8],
  [0, -76, 0, -90, 4.8],
];

/** Flat landmark pads: [cx, cz, innerR, outerR, targetY] */
const LANDMARK_PADS: Array<[number, number, number, number, number]> = [
  // Elevated Spawn Overlook Ridge looking across the misty gorge toward the Great Tree!
  [0, 98, 7.5, 16.5, 11.4],
  // South & North canyon bridge abutments so suspension bridge sits flush on rocky cliffs
  [0, 89.2, 4.0, 8.0, 11.2],
  [0, 72.8, 4.2, 8.2, 10.6],
  // Red Shrine scenic knoll right past the gorge bridge
  [0, 63, 6.2, 14.0, 10.5],
  // Amber Village Town Square (Yellow Shrine)
  [0, 12, 11.0, 22.0, 9.2],
  // 6 Amber Village Cottage pads
  [-18, 24, 5.2, 11.0, 9.4],
  [18, 24, 5.2, 11.0, 9.4],
  [-22, 8, 5.2, 11.0, 9.5],
  [22, 8, 5.2, 11.0, 9.5],
  [-15, -6, 5.2, 11.0, 9.8],
  [16, -6, 5.2, 11.0, 9.8],
  // Emerald Forest Green Shrine sanctuary
  [-76, 12, 8.5, 18.0, 10.2],
  // Emerald Forest mushroom overlook
  [-92, 32, 6.0, 13.0, 12.6],
  // Azure Coast Blue Shrine Island
  [78, 18, 8.0, 15.0, 5.8],
  // Azure Coast stepping islands
  [68, 32, 4.5, 9.5, 4.8],
  [92, 36, 5.5, 11.0, 5.2],
  [94, 2, 5.5, 11.5, 6.2],
  // Mountain approach plateau before chasm
  [0, -28, 7.0, 14.0, 13.2],
  // Mountain mid-terrace between bridge and stairs
  [0, -54, 7.5, 15.0, 17.5],
  // Great Tree of Threads grand summit hill!
  [0, -102, 21.5, 36.0, 26.0],
];

export class Terrain implements TerrainQuery {
  public readonly size = WORLD_SIZE;
  public readonly halfSize = WORLD_HALF;
  public readonly segments = 240;
  public mesh: THREE.Mesh | null = null;
  public geometry: THREE.BufferGeometry | null = null;

  public getPathWeight(x: number, z: number): number {
    let best = 0;
    for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
      const [ax, az, bx, bz, w] = ROAD_SEGMENTS[i];
      const d = distToSegment(x, z, ax, az, bx, bz);
      if (d < w + 2.2) {
        const weight = 1 - smoothstep(w * 0.45, w + 1.8, d);
        if (weight > best) best = weight;
      }
    }
    return best;
  }

  public getValleyStreamZ(x: number): number {
    return 81.0 + Math.sin(x * 0.06) * 3.4 + Math.cos(x * 0.028) * 1.1;
  }

  public getWaterDepth(x: number, z: number): number {
    const h = this.getHeightAt(x, z);
    const waterLevel = x > 36 ? WATER_LEVEL_COAST : WATER_LEVEL_VALLEY;
    const inValleyStream =
      x > -68 && x < 72 && Math.abs(z - this.getValleyStreamZ(x)) < 11.5;
    const inCoastLagoon =
      x > 46 && x < 128 && z > -24 && z < 66;
    if ((inValleyStream || inCoastLagoon) && h < waterLevel) {
      return waterLevel - h;
    }
    return 0;
  }

  public isWaterAt(x: number, z: number): boolean {
    return this.getWaterDepth(x, z) > 0.14;
  }

  public getWaterSurfaceY(x: number): number {
    return x > 36 ? WATER_LEVEL_COAST : WATER_LEVEL_VALLEY;
  }

  public getBiomeAt(x: number, z: number): BiomeId {
    const distTree = Math.hypot(x, z + 102);
    if (distTree < 34 || z < -82) return 'tree';
    if (z < -18 && Math.abs(x) < 62) return 'mountains';
    if (z > 48 && Math.abs(x) < 68) return 'valley';
    if (x < -34) return 'forest';
    if (x > 34) return 'coast';
    if (z >= -18 && z <= 48 && Math.abs(x) <= 36) return 'village';
    return z < 0 ? 'mountains' : 'valley';
  }

  /** Analytical continuous height function with real canyon verticality & alpine horizon peaks */
  public getHeightAt(x: number, z: number): number {
    // 1. Base rolling knitted wool meadow elevation
    let h = 8.4;
    const hillBroad = fbm(x * 0.015 + 3.1, z * 0.015 - 1.7, 3) * 5.6;
    const hillDetail = fbm(x * 0.048 - 7.4, z * 0.048 + 4.2, 2) * 1.1;
    h += hillBroad + hillDetail;

    // 2. Elevated Colorless Valley Overlook Ridge (South) framing the iconic misty gorge!
    if (z > 52) {
      const southRise = smoothstep(52, 92, z);
      const sideRidge = smoothstep(14, 54, Math.abs(x)) * 7.5 * southRise;
      h = lerp(h, 11.2 + hillDetail * 0.8, southRise * 0.65) + sideRidge;
    }

    // 3. West: Emerald Forest rolling spruce hills & mossy ravine at x ≈ -54
    const forestMask = smoothstep(-28, -56, x) * (1 - smoothstep(48, 80, Math.abs(z - 12)));
    if (forestMask > 0.001) {
      const forestHills = (fbm(x * 0.025 + 11.2, z * 0.025 + 2.3, 3) * 0.5 + 0.5) * 7.2;
      h += forestHills * forestMask;

      const ravineCenter = -54 + Math.sin(z * 0.07) * 3.5;
      const ravineDist = Math.abs(x - ravineCenter);
      const ravineLenMask = 1 - smoothstep(26, 44, Math.abs(z - 16));
      if (ravineDist < 11 && ravineLenMask > 0.001) {
        const carve = (1 - smoothstep(2.4, 10.2, ravineDist)) * ravineLenMask;
        h = lerp(h, 3.6, carve * 0.86);
      }
    }

    // 4. East: Azure Coast lagoon + open waterfall amphitheater cliff at (115, -18)
    const coastLagoonCenter = 80 + Math.sin(z * 0.05) * 8;
    const distCoastX = Math.abs(x - coastLagoonCenter);
    const distCoastZ = Math.abs(z - 22);
    const lagoonFactor =
      (1 - smoothstep(14, 34, distCoastX)) * (1 - smoothstep(24, 44, distCoastZ));
    if (lagoonFactor > 0.001) {
      h = lerp(h, 1.35, lagoonFactor * 0.94);
    }

    const wfDist = Math.hypot((x - 115) * 0.72, (z + 18) * 0.85);
    const wfCliff = (1 - smoothstep(10, 34, wfDist)) * 27.5;
    const coveDist = Math.hypot((x - 101) * 0.85, (z + 3) * 0.9);
    const coveMask = 1 - smoothstep(4, 15, coveDist);
    const wfTerraced =
      wfCliff > 0.5
        ? Math.floor(wfCliff / 3.6) * 3.6 + smoothstep(0.12, 0.88, (wfCliff % 3.6) / 3.6) * 3.6
        : 0;
    h += wfTerraced * (1 - coveMask * 0.78);
    if (coveMask > 0.05) {
      h = lerp(h, 1.5, coveMask * 0.7);
    }

    // 5. North: Unraveled Mountains terraced ascent toward Great Tree Summit (26m)
    if (z < -12) {
      const mtnRise = smoothstep(-12, -96, z);
      const centralPass = 1 - smoothstep(14, 54, Math.abs(x));
      const flankCrags = smoothstep(12, 48, Math.abs(x)) * mtnRise * 19.5;
      const terracedFlank =
        flankCrags > 0.2
          ? Math.floor(flankCrags / 4.0) * 4.0 +
            smoothstep(0.15, 0.85, (flankCrags % 4.0) / 4.0) * 4.0
          : 0;
      const passElevation = mtnRise * 18.2;
      h = lerp(
        h,
        8.6 + passElevation + hillDetail * 0.5,
        mtnRise * 0.88 * centralPass + mtnRise * 0.35
      );
      h += terracedFlank * (1 - smoothstep(16, 42, Math.hypot(x, z + 102)));

      // Dramatic Mountain Chasm at z ≈ -42
      const chasmZ = -42 + Math.sin(x * 0.08) * 2.2;
      const chasmDist = Math.abs(z - chasmZ);
      const chasmWidthMask = 1 - smoothstep(16, 36, Math.abs(x));
      if (chasmDist < 9.5 && chasmWidthMask > 0.001) {
        const carve = (1 - smoothstep(2.4, 8.8, chasmDist)) * chasmWidthMask;
        h = lerp(h, 6.2, carve * 0.92);
      }

      // Stepped cliff face at z ≈ -66 (climbed via stitchable Summit Stairs)
      const stepFactor = smoothstep(-60, -72, z);
      const stairMask = 1 - smoothstep(14, 34, Math.abs(x));
      h += stepFactor * 4.5 * stairMask;
    }

    // 6. Dramatic Misty Canyon Gorge across Colorless Valley (z ≈ 81)!
    // Steep rocky cliff walls dropping from ~11m down to ~1.9m stream bed!
    const streamZ = this.getValleyStreamZ(x);
    const streamDist = Math.abs(z - streamZ);
    const streamLenMask = smoothstep(-74, -42, x) * (1 - smoothstep(55, 82, x));
    if (streamDist < 10.5 && streamLenMask > 0.001) {
      // Crisp cliff walls near center, gentler outward
      const cliffCarve = (1 - smoothstep(2.8, 8.4, streamDist)) * streamLenMask;
      h = lerp(h, 1.85, cliffCarve * 0.96);
    }

    // Connector creek from Azure Lagoon (68, 42) into Valley Gorge (54, 80)
    const creekDist = distToSegment(x, z, 68, 42, 54, 80);
    if (creekDist < 10.5) {
      const carve = 1 - smoothstep(2.6, 9.5, creekDist);
      h = lerp(h, 1.75, carve * 0.88);
    }

    // 7. Blend Landmark Pads cleanly (overlook, bridge cliffs, cottages, shrines, Great Tree summit)
    for (let i = 0; i < LANDMARK_PADS.length; i++) {
      const [cx, cz, innerR, outerR, targetY] = LANDMARK_PADS[i];
      const d = Math.hypot(x - cx, z - cz);
      if (d < outerR) {
        const w = 1 - smoothstep(innerR, outerR, d);
        h = lerp(h, targetY, w);
      }
    }

    // 8. Sculpted Snow-Capped Knitted Alpine Mountain Ranges ringing the horizon!
    // Especially dramatic along North, Northeast & Northwest horizon framing the Great Tree!
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));
    if (edgeDist > 114) {
      const rim = smoothstep(114, 158, edgeDist);
      // Keep a subtle golden sunset saddle right behind-right of Great Tree (x ~ +38, z ~ -150)
      const sunsetNotch = 1 - 0.35 * (1 - smoothstep(14, 48, Math.hypot(x - 36, z + 150)));
      const northBoost = z < -40 ? 1.38 : 0.95;
      const alpineRidges = ridgeFbm(x * 0.024 + 2.5, z * 0.024 - 1.3, 3);
      const peakHeight = rim * (22.0 + alpineRidges * 34.0) * northBoost * sunsetNotch;
      h += peakHeight;
    }

    return h;
  }

  public getNormalAt(x: number, z: number, target = new THREE.Vector3()): THREE.Vector3 {
    const eps = 0.55;
    const hL = this.getHeightAt(x - eps, z);
    const hR = this.getHeightAt(x + eps, z);
    const hD = this.getHeightAt(x, z - eps);
    const hU = this.getHeightAt(x, z + eps);
    return target.set(hL - hR, 2 * eps, hD - hU).normalize();
  }

  /** Builds the vertex-colored crocheted moss/wool/snow-alpine terrain mesh */
  public buildMesh(material: THREE.Material): THREE.Mesh {
    const segs = this.segments;
    const geom = new THREE.PlaneGeometry(this.size, this.size, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position as THREE.BufferAttribute;
    const uv = geom.attributes.uv as THREE.BufferAttribute;
    const count = pos.count;
    const colors = new Float32Array(count * 3);

    // Rich stop-motion diorama wool palette inspired directly by the reference!
    const cValleyMoss = new THREE.Color('#4d7335');      // Lush sunlit olive-moss ridge
    const cValleyGold = new THREE.Color('#7a8737');      // Warm sunlit moss highlights
    const cForest = new THREE.Color('#224d31');          // Deep knitted evergreen pine turf
    const cForestShadow = new THREE.Color('#183824');    // Rich mossy spruce floor
    const cCoastSand = new THREE.Color('#b89e6e');       // Warm knitted sandy shore
    const cCoastMeadow = new THREE.Color('#3e7054');     // Coastal sage-spruce meadow
    const cVillage = new THREE.Color('#64823b');         // Cozy sunlit village meadow
    const cCliffStone = new THREE.Color('#5d5a58');      // Sculpted knitted canyon cliff rock
    const cAlpineSlate = new THREE.Color('#596c7d');     // Distant cool slate-blue alpine wool
    const cAlpineSnow = new THREE.Color('#eef2f6');      // Crisp snow-capped knitted mountain peaks!
    const cSummit = new THREE.Color('#627d3b');          // Great Tree mossy sanctuary knoll
    const cPath = new THREE.Color('#ab8f66');            // Warm woven-earth stitched trail
    const cRiverbed = new THREE.Color('#294b5e');        // Deep blue-slate canyon stream bed

    const tmp = new THREE.Color();
    const norm = new THREE.Vector3();

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this.getHeightAt(x, z);
      pos.setY(i, y);

      uv.setXY(i, (x + this.halfSize) / this.size, (z + this.halfSize) / this.size);

      const wForest = smoothstep(-26, -54, x) * (1 - smoothstep(55, 85, Math.abs(z - 12)));
      const wCoast = smoothstep(28, 56, x) * (1 - smoothstep(55, 85, Math.abs(z - 16)));
      const wVillage =
        (1 - smoothstep(20, 42, Math.abs(x))) * (1 - smoothstep(22, 46, Math.abs(z - 14)));
      const wMountain = smoothstep(-14, -46, z);
      const wSummit = 1 - smoothstep(18, 34, Math.hypot(x, z + 102));

      // Warm olive-moss base with subtle golden sunlit moss patches
      const mossPatch = clamp(fbm(x * 0.055 + 2.1, z * 0.055 - 1.4, 2) * 0.5 + 0.5, 0, 1);
      tmp.copy(cValleyMoss).lerp(cValleyGold, mossPatch * 0.45);

      tmp.lerp(cVillage, wVillage * 0.85);
      tmp.lerp(cForest, wForest * 0.92);
      if (wForest > 0.2) {
        tmp.lerp(cForestShadow, wForest * (1 - mossPatch) * 0.45);
      }
      tmp.lerp(cCoastMeadow, wCoast * 0.72);

      // Sandy knitted shoreline near water
      const waterSurface = this.getWaterSurfaceY(x);
      const nearWater = 1 - smoothstep(0.0, 2.0, Math.abs(y - waterSurface));
      if (y < waterSurface + 2.0 && (x > 36 || Math.abs(z - this.getValleyStreamZ(x)) < 12)) {
        tmp.lerp(cCoastSand, nearWater * 0.65);
      }
      if (y < waterSurface - 0.15) {
        tmp.lerp(cRiverbed, smoothstep(waterSurface, waterSurface - 1.2, y) * 0.88);
      }

      // Northern mountains & Great Tree summit
      tmp.lerp(cAlpineSlate, wMountain * 0.48);
      tmp.lerp(cSummit, wSummit * 0.9);

      // Steep canyon gorge cliffs & mountain faces show sculpted knitted rock-wool!
      this.getNormalAt(x, z, norm);
      const steepness = 1 - clamp(norm.y, 0, 1);
      if (steepness > 0.11) {
        tmp.lerp(cCliffStone, smoothstep(0.11, 0.36, steepness) * 0.86);
      }

      // Distant perimeter alpine mountains: cool blue-slate ridges + crisp knitted SNOW CAPS!
      const edgeDist = Math.max(Math.abs(x), Math.abs(z));
      if (edgeDist > 112) {
        const alpineFactor = smoothstep(112, 134, edgeDist);
        tmp.lerp(cAlpineSlate, alpineFactor * 0.75);
        const snowNoise = fbm(x * 0.07, z * 0.07, 2) * 4.5;
        const snowLine = 33.0 + snowNoise;
        if (y > snowLine) {
          const snowW = smoothstep(snowLine, snowLine + 7.5, y) * smoothstep(0.35, 0.72, norm.y);
          tmp.lerp(cAlpineSnow, clamp(snowW, 0, 0.96));
        }
      }

      // Woven earth pathways (only on walkable non-water terrain)
      const pathW = this.getPathWeight(x, z);
      if (pathW > 0.01 && y > waterSurface + 0.35 && steepness < 0.25) {
        tmp.lerp(cPath, pathW * 0.72);
      }

      // Subtle mottled wool tonal depth
      const woolMottle = fbm(x * 0.12 + 5.2, z * 0.12 - 3.7, 2) * 0.055;
      tmp.offsetHSL(0, 0, woolMottle);

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    geom.computeBoundingSphere();
    geom.computeBoundingBox();

    const mesh = new THREE.Mesh(geom, material);
    mesh.name = 'WoolTerrain';
    mesh.receiveShadow = true;
    mesh.castShadow = false;

    this.geometry = geom;
    this.mesh = mesh;
    return mesh;
  }
}
