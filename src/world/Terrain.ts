import * as THREE from 'three';
import type { BiomeId, TerrainQuery } from '../types';

export const WORLD_SIZE = 320;
export const WORLD_HALF = WORLD_SIZE / 2;
export const WATER_LEVEL_VALLEY = 2.65;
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

function ridgeFbm(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.52;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1.0 - Math.abs(noise2D(x * freq, z * freq) * 2 - 1);
    value += amp * n * n;
    norm += amp;
    amp *= 0.48;
    freq *= 2.06;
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

/** Stitched earth pathways connecting all 6 biomes */
const ROAD_SEGMENTS: Array<[number, number, number, number, number]> = [
  // Elevated spawn overlook -> gently descending to scenic angled gorge bridge -> Red Shrine -> Amber Village
  [0, 100, 4.5, 87.5, 3.2],
  [-6.5, 70.5, -2, 60, 3.6],
  [-2, 60, 0, 44, 3.6],
  [0, 44, 0, 26, 4.0],
  [0, 26, 0, 12, 4.8],
  // Amber Village -> Emerald Forest (West)
  [0, 12, -24, 14, 3.4],
  [-24, 14, -44, 18, 3.2],
  [-44, 18, -62, 16, 3.2],
  [-62, 16, -76, 12, 3.6],
  [-76, 12, -88, 28, 2.8],
  // Amber Village -> Azure Coast (East)
  [0, 12, 24, 16, 3.4],
  [24, 16, 48, 20, 3.2],
  [48, 20, 62, 20, 3.2],
  // Amber Village -> Unraveled Mountains -> Great Tree Summit
  [0, 12, 0, -14, 4.0],
  [0, -14, 0, -34, 3.6],
  [0, -34, 0, -56, 3.4],
  [0, -56, 0, -76, 3.6],
  [0, -76, 0, -90, 4.6],
];

/** Smoothly graded landmark pads: [cx, cz, innerR, outerR, targetY] */
const LANDMARK_PADS: Array<[number, number, number, number, number]> = [
  // Elevated sloping Spawn Overlook Ridge looking DOWN across the misty canyon & bridge toward the Great Tree!
  [0, 99.5, 5.5, 13.5, 13.8],
  // Angled Gorge Bridge South-East & North-West rocky cliff abutments (revealing full sagging side-profile!)
  [5.2, 87.2, 3.8, 7.6, 11.4],
  [-6.8, 70.2, 4.2, 8.0, 10.6],
  // Red Shrine scenic overlook knoll beyond the canyon bridge
  [-1, 59, 6.0, 13.5, 10.5],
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
  [-92, 32, 6.0, 13.0, 12.6],
  // Azure Coast Blue Shrine Island & stepping islands
  [78, 18, 8.0, 15.0, 5.8],
  [68, 32, 4.5, 9.5, 4.8],
  [92, 36, 5.5, 11.0, 5.2],
  [94, 2, 5.5, 11.5, 6.2],
  // Mountain approach plateau & mid-terrace
  [0, -28, 7.0, 14.0, 13.2],
  [0, -54, 7.5, 15.0, 17.5],
  // Great Tree of Threads grand hilltop sanctuary!
  [0, -102, 22.0, 38.0, 26.5],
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
      if (d < w + 2.0) {
        const weight = 1 - smoothstep(w * 0.45, w + 1.6, d);
        if (weight > best) best = weight;
      }
    }
    return best;
  }

  /** Center Z of the dramatic misty canyon gorge river flowing East -> West */
  public getValleyStreamZ(x: number): number {
    return 79.0 + Math.sin(x * 0.055) * 3.8 + Math.cos(x * 0.025) * 1.2;
  }

  public getWaterDepth(x: number, z: number): number {
    const h = this.getHeightAt(x, z);
    const waterLevel = x > 36 ? WATER_LEVEL_COAST : WATER_LEVEL_VALLEY;
    const inValleyStream =
      x > -72 && x < 74 && Math.abs(z - this.getValleyStreamZ(x)) < 13.0;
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

  /** Analytical height function with dramatic canyon overlook & rolling foothills */
  public getHeightAt(x: number, z: number): number {
    // 1. Base rolling mossy wool hills
    let h = 8.5;
    const hillBroad = fbm(x * 0.015 + 3.1, z * 0.015 - 1.7, 3) * 5.2;
    const hillDetail = fbm(x * 0.045 - 7.4, z * 0.045 + 4.2, 2) * 0.95;
    h += hillBroad + hillDetail;

    // 2. Elevated Foreground Overlook Ridge (South) — rises smoothly behind spawn so player looks DOWN into the misty canyon!
    if (z > 64) {
      const southRise = smoothstep(64, 96, z);
      const ridgeSlope = smoothstep(86, 108, z) * 3.8;
      const sideHills = smoothstep(16, 56, Math.abs(x)) * 5.8 * southRise;
      h = lerp(h, 11.8 + ridgeSlope + hillDetail * 0.7, southRise * 0.75) + sideHills;
    }

    // 3. West: Emerald Forest rolling evergreen hills & mossy ravine at x ≈ -54
    const forestMask = smoothstep(-28, -56, x) * (1 - smoothstep(48, 80, Math.abs(z - 12)));
    if (forestMask > 0.001) {
      const forestHills = (fbm(x * 0.025 + 11.2, z * 0.025 + 2.3, 3) * 0.5 + 0.5) * 6.8;
      h += forestHills * forestMask;

      const ravineCenter = -54 + Math.sin(z * 0.07) * 3.5;
      const ravineDist = Math.abs(x - ravineCenter);
      const ravineLenMask = 1 - smoothstep(26, 44, Math.abs(z - 16));
      if (ravineDist < 11 && ravineLenMask > 0.001) {
        const carve = (1 - smoothstep(2.4, 10.2, ravineDist)) * ravineLenMask;
        h = lerp(h, 3.6, carve * 0.86);
      }
    }

    // 4. East: Azure Coast lagoon + waterfall amphitheater cliff
    const coastLagoonCenter = 80 + Math.sin(z * 0.05) * 8;
    const distCoastX = Math.abs(x - coastLagoonCenter);
    const distCoastZ = Math.abs(z - 22);
    const lagoonFactor =
      (1 - smoothstep(14, 34, distCoastX)) * (1 - smoothstep(24, 44, distCoastZ));
    if (lagoonFactor > 0.001) {
      h = lerp(h, 1.35, lagoonFactor * 0.94);
    }

    const wfDist = Math.hypot((x - 115) * 0.72, (z + 18) * 0.85);
    const wfCliff = (1 - smoothstep(10, 34, wfDist)) * 27.0;
    const coveDist = Math.hypot((x - 101) * 0.85, (z + 3) * 0.9);
    const coveMask = 1 - smoothstep(4, 15, coveDist);
    const wfTerraced =
      wfCliff > 0.5
        ? Math.floor(wfCliff / 3.8) * 3.8 + smoothstep(0.12, 0.88, (wfCliff % 3.8) / 3.8) * 3.8
        : 0;
    h += wfTerraced * (1 - coveMask * 0.78);
    if (coveMask > 0.05) {
      h = lerp(h, 1.5, coveMask * 0.7);
    }

    // 5. North: Unraveled Mountains terraced ascent toward Great Tree Summit (26.5m)
    if (z < -12) {
      const mtnRise = smoothstep(-12, -96, z);
      const centralPass = 1 - smoothstep(14, 54, Math.abs(x));
      const flankRidges = smoothstep(14, 52, Math.abs(x)) * mtnRise * 16.5;
      const passElevation = mtnRise * 18.4;
      h = lerp(
        h,
        8.6 + passElevation + hillDetail * 0.5,
        mtnRise * 0.88 * centralPass + mtnRise * 0.35
      );
      h += flankRidges * (1 - smoothstep(16, 42, Math.hypot(x, z + 102)));

      // Mountain Chasm at z ≈ -42
      const chasmZ = -42 + Math.sin(x * 0.08) * 2.2;
      const chasmDist = Math.abs(z - chasmZ);
      const chasmWidthMask = 1 - smoothstep(16, 36, Math.abs(x));
      if (chasmDist < 9.5 && chasmWidthMask > 0.001) {
        const carve = (1 - smoothstep(2.4, 8.8, chasmDist)) * chasmWidthMask;
        h = lerp(h, 6.0, carve * 0.92);
      }

      // Stepped climb at z ≈ -66
      const stepFactor = smoothstep(-60, -72, z);
      const stairMask = 1 - smoothstep(14, 34, Math.abs(x));
      h += stepFactor * 4.5 * stairMask;
    }

    // 6. DRAMATIC WIDE MISTY CANYON GORGE directly ahead of Spawn (z ≈ 79)!
    // Deep sheer-walled rocky canyon (11m cliffs plunging down to 1.6m river bed) visible from the Main Menu!
    const streamZ = this.getValleyStreamZ(x);
    const streamDist = Math.abs(z - streamZ);
    const streamLenMask = smoothstep(-78, -42, x) * (1 - smoothstep(55, 82, x));
    if (streamDist < 12.2 && streamLenMask > 0.001) {
      // Dramatic gorge widening right in front of the overlook (-16 < x < +10) so the canyon & waterfall read clearly!
      const vistaWiden = 1 - smoothstep(6, 22, Math.abs(x + 3));
      const cliffEdge = 8.4 + vistaWiden * 2.2;
      const cliffCarve = (1 - smoothstep(3.4, cliffEdge, streamDist)) * streamLenMask;
      h = lerp(h, 1.65, cliffCarve * 0.97);
    }

    // Connector creek from Lagoon into Gorge river
    const creekDist = distToSegment(x, z, 68, 42, 54, 79);
    if (creekDist < 10.5) {
      const carve = 1 - smoothstep(2.6, 9.5, creekDist);
      h = lerp(h, 1.75, carve * 0.88);
    }

    // 7. Blend Landmark Pads cleanly
    for (let i = 0; i < LANDMARK_PADS.length; i++) {
      const [cx, cz, innerR, outerR, targetY] = LANDMARK_PADS[i];
      const d = Math.hypot(x - cx, z - cz);
      if (d < outerR) {
        const w = 1 - smoothstep(innerR, outerR, d);
        h = lerp(h, targetY, w);
      }
    }

    // 8. Gentle rolling forested perimeter hills at edge of playable 320x320 map
    // (The monumental snow-capped Alpine peaks are sculpted smoothly in the outer 360° horizon ring!)
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));
    if (edgeDist > 124) {
      const rim = smoothstep(124, 159, edgeDist);
      const softRidge = ridgeFbm(x * 0.018 + 1.4, z * 0.018 - 2.1, 3);
      h += rim * (14.0 + softRidge * 14.0);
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

  /** Builds the playable velvety mossy-wool terrain mesh */
  public buildMesh(material: THREE.Material): THREE.Mesh {
    const segs = this.segments;
    const geom = new THREE.PlaneGeometry(this.size, this.size, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position as THREE.BufferAttribute;
    const uv = geom.attributes.uv as THREE.BufferAttribute;
    const count = pos.count;
    const colors = new Float32Array(count * 3);

    // Velvety painterly stop-motion wool-moss palette (rich sunlit olive-moss, cool pine turf, rocky canyon stone!)
    const cValleyMoss = new THREE.Color('#4a6e2e');
    const cValleySun = new THREE.Color('#788c38');
    const cForest = new THREE.Color('#234c31');
    const cForestDeep = new THREE.Color('#193825');
    const cCoastSand = new THREE.Color('#b59f74');
    const cCoastMeadow = new THREE.Color('#3b6d54');
    const cVillage = new THREE.Color('#5d7f39');
    const cCliffStone = new THREE.Color('#5c6066'); // Cool slate-wool canyon cliff rock!
    const cSummit = new THREE.Color('#5d7a39');
    const cPath = new THREE.Color('#a8906a');
    const cRiverbed = new THREE.Color('#27485c');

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
      const wSummit = 1 - smoothstep(18, 36, Math.hypot(x, z + 102));

      const mossPatch = clamp(fbm(x * 0.05 + 2.1, z * 0.05 - 1.4, 2) * 0.5 + 0.5, 0, 1);
      tmp.copy(cValleyMoss).lerp(cValleySun, mossPatch * 0.5);

      tmp.lerp(cVillage, wVillage * 0.85);
      tmp.lerp(cForest, wForest * 0.92);
      if (wForest > 0.2) {
        tmp.lerp(cForestDeep, wForest * (1 - mossPatch) * 0.45);
      }
      tmp.lerp(cCoastMeadow, wCoast * 0.72);

      const waterSurface = this.getWaterSurfaceY(x);
      const nearWater = 1 - smoothstep(0.0, 2.0, Math.abs(y - waterSurface));
      if (y < waterSurface + 2.0 && (x > 36 || Math.abs(z - this.getValleyStreamZ(x)) < 13)) {
        tmp.lerp(cCoastSand, nearWater * 0.55);
      }
      if (y < waterSurface - 0.15) {
        tmp.lerp(cRiverbed, smoothstep(waterSurface, waterSurface - 1.2, y) * 0.88);
      }

      tmp.lerp(cSummit, wSummit * 0.9);

      // Canyon gorge cliffs & steep rocky faces read as cool slate-stone wool!
      this.getNormalAt(x, z, norm);
      const steepness = 1 - clamp(norm.y, 0, 1);
      if (steepness > 0.12) {
        tmp.lerp(cCliffStone, smoothstep(0.12, 0.36, steepness) * 0.88);
      }

      const pathW = this.getPathWeight(x, z);
      if (pathW > 0.01 && y > waterSurface + 0.4 && steepness < 0.24) {
        tmp.lerp(cPath, pathW * 0.65);
      }

      const woolMottle = fbm(x * 0.1 + 5.2, z * 0.1 - 3.7, 2) * 0.045;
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

  /**
   * Builds a continuous, sweeping 360° sculpted Alpine Horizon Mountain Range
   * surrounding the entire world (r = 148..320m) — wide asymmetrical alpine ridges
   * with smooth height+slope snow caps and cool misty blue-lavender aerial depth!
   * Permanently replaces standalone striped cones!
   */
  public buildAlpineHorizonRing(material: THREE.Material): THREE.Mesh {
    const angularSegs = 192;
    const radialSegs = 28;
    const innerR = 144;
    const outerR = 325;

    const positions: number[] = [];
    const uvs: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const cFoothill = new THREE.Color('#47626e'); // Misty cool spruce-slate foothills
    const cAlpineMid = new THREE.Color('#667b94'); // Painterly blue-slate alpine slopes
    const cSnow = new THREE.Color('#eef2f8');     // Crisp soft knitted snow caps
    const tmp = new THREE.Color();

    // Precompute vertices on concentric organic rings with deeply sealed inner/outer skirts
    for (let rIdx = 0; rIdx <= radialSegs; rIdx++) {
      const rt = rIdx / radialSegs;
      const radius = lerp(innerR, outerR, rt);

      for (let aIdx = 0; aIdx <= angularSegs; aIdx++) {
        // Clamp final seam vertex identically to aIdx=0 so the 0..2π ring closes watertight!
        const seamIdx = aIdx === angularSegs ? 0 : aIdx;
        const at = seamIdx / angularSegs;
        const theta = at * Math.PI * 2;
        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius;

        // Multi-scale sweeping asymmetrical alpine ridges
        const broadRidge = ridgeFbm(x * 0.0085 + 4.3, z * 0.0085 - 2.7, 4);
        const midRidge = ridgeFbm(x * 0.019 - 8.1, z * 0.019 + 5.4, 3);
        const detail = fbm(x * 0.045, z * 0.045, 2) * 3.5;

        // Keep a serene golden sunset valley pass right behind-right of Great Tree
        const sunAz = Math.atan2(-210, 48);
        const dSun = Math.abs(Math.atan2(Math.sin(theta - sunAz), Math.cos(theta - sunAz)));
        const sunsetPass = 1.0 - 0.52 * (1.0 - smoothstep(0.08, 0.34, dSun));

        const northSweep = 0.72 + 0.58 * smoothstep(0.2, -0.85, Math.sin(theta));
        const neRange = 1.0 + 0.45 * Math.exp(-Math.pow(theta + 0.62, 2) / 0.14);

        const radialEnvelope = Math.sin(Math.pow(rt, 0.78) * Math.PI * 0.92);
        const baseY = lerp(-4.0, -10.0, rt);
        let y =
          baseY +
          radialEnvelope * (28.0 + broadRidge * 56.0 + midRidge * 22.0) * northSweep * neRange * sunsetPass +
          detail * radialEnvelope;

        // Sink inner skirt -14m below terrain perimeter and outer skirt -28m below horizon (ZERO floating gaps!)
        if (rIdx === 0) y = -14.0;
        else if (rIdx === 1) y = Math.min(y, 2.0);
        if (rIdx === radialSegs) y = -28.0;

        positions.push(x, y, z);
        uvs.push((aIdx / angularSegs) * 28.0, rt * 7.0);

        // Height + ridge-based snow dusting (organic alpine snowline around y = 44..66m!)
        const snowNoise = fbm(x * 0.028 + 1.1, z * 0.028 - 3.3, 3) * 9.5;
        const snowLine = 42.0 + snowNoise;
        const snowAmount = smoothstep(snowLine, snowLine + 16.0, y);

        tmp.copy(cFoothill).lerp(cAlpineMid, smoothstep(14.0, 42.0, y));
        tmp.lerp(cSnow, clamp(snowAmount, 0, 0.95));
        colors.push(tmp.r, tmp.g, tmp.b);
      }
    }

    const rowLen = angularSegs + 1;
    for (let rIdx = 0; rIdx < radialSegs; rIdx++) {
      for (let aIdx = 0; aIdx < angularSegs; aIdx++) {
        const a = rIdx * rowLen + aIdx;
        const b = a + 1;
        const c = a + rowLen;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    // Refine snow dusting by vertex normal slope (steep alpine crag faces stay dark slate while ridges hold crisp snow!)
    const normAttr = geom.attributes.normal as THREE.BufferAttribute;
    const colAttr = geom.attributes.color as THREE.BufferAttribute;
    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const ny = normAttr.getY(i);
      const snowNoise = fbm(x * 0.028 + 1.1, z * 0.028 - 3.3, 3) * 9.5;
      const snowLine = 40.0 + snowNoise;
      const snowW = smoothstep(snowLine, snowLine + 14.0, y) * smoothstep(0.45, 0.82, ny);
      tmp.copy(cFoothill).lerp(cAlpineMid, smoothstep(14.0, 42.0, y));
      tmp.lerp(cSnow, clamp(snowW, 0, 0.96));
      colAttr.setXYZ(i, tmp.r, tmp.g, tmp.b);
    }
    colAttr.needsUpdate = true;

    const mesh = new THREE.Mesh(geom, material);
    mesh.name = 'AlpineHorizonRange';
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    mesh.frustumCulled = false;
    return mesh;
  }
}
