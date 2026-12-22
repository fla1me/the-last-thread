import * as THREE from 'three';

export type TextileTextureKind =
  | 'knit'
  | 'cable'
  | 'woven'
  | 'felt'
  | 'stitched'
  | 'barkYarn'
  | 'petal';

export interface TextileTextureSet {
  albedo: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export type TextileTextureLibrary = Record<TextileTextureKind, TextileTextureSet>;

export interface BakeTextileOptions {
  resolution?: number;
  maxAnisotropy?: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function periodicHash(ix: number, iy: number, px: number, py: number, seed: number): number {
  const wx = ((ix % px) + px) % px;
  const wy = ((iy % py) + py) % py;
  let n = Math.imul(wx, 374761393) + Math.imul(wy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function periodicNoise(u: number, v: number, freqX: number, freqY: number, seed: number): number {
  const x = u * freqX;
  const y = v * freqY;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const n00 = periodicHash(ix, iy, freqX, freqY, seed);
  const n10 = periodicHash(ix + 1, iy, freqX, freqY, seed);
  const n01 = periodicHash(ix, iy + 1, freqX, freqY, seed);
  const n11 = periodicHash(ix + 1, iy + 1, freqX, freqY, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function periodicFbm(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * periodicNoise(u, v, freq, freq, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function nextFrameYield(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function createCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

interface RawFieldMaps {
  height: Float32Array;
  ao: Float32Array;
  albedoTint: Float32Array;
  roughness: Float32Array;
}

function allocateFields(size: number): RawFieldMaps {
  const count = size * size;
  return {
    height: new Float32Array(count),
    ao: new Float32Array(count),
    albedoTint: new Float32Array(count * 3),
    roughness: new Float32Array(count),
  };
}

function addSeamlessMicrofibers(
  size: number,
  fields: RawFieldMaps,
  fiberCount: number,
  seed: number,
  heightBoost: number,
  brightnessBoost: number
): void {
  const rng = mulberry32(seed);
  const { height, albedoTint, roughness } = fields;

  for (let i = 0; i < fiberCount; i++) {
    let x = rng() * size;
    let y = rng() * size;
    let angle = rng() * Math.PI * 2;
    const steps = 6 + Math.floor(rng() * 14);
    const curvature = (rng() - 0.5) * 0.36;
    const toneShift = (rng() - 0.45) * brightnessBoost;
    const hAmp = heightBoost * (0.45 + rng() * 0.55);

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const envelope = Math.sin(t * Math.PI);
      const px = ((Math.round(x) % size) + size) % size;
      const py = ((Math.round(y) % size) + size) % size;
      const idx = py * size + px;

      height[idx] = clamp01(height[idx] + hAmp * envelope);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(albedoTint[rgb] + toneShift * envelope);
      albedoTint[rgb + 1] = clamp01(albedoTint[rgb + 1] + toneShift * 0.97 * envelope);
      albedoTint[rgb + 2] = clamp01(albedoTint[rgb + 2] + toneShift * 0.93 * envelope);
      roughness[idx] = clamp01(roughness[idx] - 0.03 * envelope);

      angle += curvature + (rng() - 0.5) * 0.16;
      x += Math.cos(angle) * 1.1;
      y += Math.sin(angle) * 1.1;
    }
  }
}

// 1. CLEAN ROUNDED HORIZONTAL AMIGURUMI CROCHET LOOPS (Zero muddy black blotches!)
function generateKnit(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const cols = 10;
  const rows = 8;
  const { height, ao, albedoTint, roughness } = fields;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      const wobU = (periodicNoise(u, v, 4, 4, 17) - 0.5) * 0.012;
      const wobV = (periodicNoise(u, v, 4, 4, 29) - 0.5) * 0.012;
      const su = (u + wobU + 1) % 1;
      const sv = (v + wobV + 1) % 1;

      const rowF = sv * rows;
      const rowIdx = Math.floor(rowF);
      const cellY = rowF - rowIdx;

      // Spiral half-stitch stagger like genuine hand-crocheted amigurumi!
      const colShift = (rowIdx & 1) * 0.5;
      const colF = su * cols + colShift;
      const colIdx = Math.floor(colF);
      const cellX = colF - colIdx;

      // Soft pillowy rounded yarn stitch bead
      const dxBead = (cellX - 0.5) / 0.48;
      const dyBead = (cellY - 0.52) / 0.44;
      const r2Bead = dxBead * dxBead * 0.92 + dyBead * dyBead * 1.08;
      const beadArch = r2Bead < 1.0 ? Math.pow(1.0 - r2Bead, 0.58) : 0.0;

      // Clean interlocking crochet diagonal V/X yarn loop
      const slashDist = Math.abs((cellX - 0.5) * 0.85 - (cellY - 0.52) * 0.65);
      const backSlashDist = Math.abs((cellX - 0.5) * 0.85 + (cellY - 0.48) * 0.72);
      const frontStrand = slashDist < 0.25 ? Math.sqrt(Math.max(0, 1 - (slashDist / 0.25) ** 2)) : 0;
      const backStrand = backSlashDist < 0.22 ? Math.sqrt(Math.max(0, 1 - (backSlashDist / 0.22) ** 2)) : 0;

      // Horizontal top chain bar linking adjacent stitches smoothly
      const chainY = Math.abs(cellY - 0.16) / 0.18;
      const chainArch =
        chainY < 1.0
          ? Math.sqrt(Math.max(0, 1 - chainY * chainY)) * (0.68 + 0.32 * Math.sin(cellX * Math.PI))
          : 0;

      // Fine spun 3-ply yarn ridges along the loop
      const plyFront = Math.sin((cellX * 26.0 + cellY * 22.0) * 1.05) * 0.11;
      const plyChain = Math.sin((cellX * 30.0 - cellY * 14.0) * 1.0) * 0.08;

      const stitchCore = Math.max(
        beadArch * 0.76 + frontStrand * (0.30 + plyFront * 0.8),
        beadArch * 0.66 + backStrand * (0.22 - plyFront * 0.45),
        chainArch * (0.66 + plyChain)
      );

      const rowValley = smoothstep(0.02, 0.20, cellY) * smoothstep(0.99, 0.80, cellY);
      const colValley = smoothstep(0.02, 0.18, cellX) * smoothstep(0.98, 0.82, cellX);
      const cavityMask = Math.max(rowValley * colValley, chainArch * 0.68);

      const microGrain = (periodicFbm(u, v, 32, 3, 103) - 0.5) * 0.05;
      const h = clamp01(0.12 + stitchCore * 0.84 + microGrain);

      // Clean luminous valley AO (min ~0.52 so crimson stays clean & vibrant, never muddy black blotches!)
      const occ = clamp01(0.46 + 0.28 * cavityMask + 0.26 * smoothstep(0.12, 0.86, stitchCore));

      height[idx] = h;
      ao[idx] = occ;

      const beadVar = (periodicHash(colIdx, rowIdx, cols, rows, 43) - 0.5) * 0.04;
      const val = clamp01(0.58 + occ * 0.30 + h * 0.10 + beadVar);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(val * 1.01);
      albedoTint[rgb + 1] = clamp01(val * 0.99);
      albedoTint[rgb + 2] = clamp01(val * 0.96);
      roughness[idx] = clamp01(0.96 - h * 0.10);
    }
  }

  addSeamlessMicrofibers(size, fields, 1100, 773, 0.036, 0.045);
  return fields;
}

// 2. SCULPTURAL BRAIDED CABLE-KNIT (Cliffs, Boulders, Mountain Ridges)
function generateCable(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const braids = 3;
  const twistCycles = 4;
  const { height, ao, albedoTint, roughness } = fields;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    const phaseY = v * twistCycles * Math.PI * 2;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      const bx = (u * braids) % 1;
      let bestH = 0.16;
      let bestOcc = 0.52;

      const distFromEdge = Math.min(bx, 1 - bx);
      if (distFromEdge < 0.20) {
        const purlWave = 0.5 + 0.5 * Math.sin(v * 20 * Math.PI * 2);
        const ribRidge =
          smoothstep(0.0, 0.09, distFromEdge) * (1 - smoothstep(0.12, 0.20, distFromEdge));
        const purlH = 0.24 + ribRidge * (0.28 + 0.14 * purlWave);
        bestH = Math.max(bestH, purlH);
        bestOcc = Math.max(bestOcc, 0.58 + ribRidge * 0.24 * purlWave);
      }

      const strandWidth = 0.155;
      for (let s = 0; s < 3; s++) {
        const sPhase = phaseY + (s * Math.PI * 2) / 3;
        const center = 0.5 + Math.sin(sPhase) * 0.21;
        const zDepth = Math.cos(sPhase);
        const d = Math.abs(bx - center);
        if (d < strandWidth) {
          const normD = d / strandWidth;
          const profile = Math.sqrt(Math.max(0, 1 - normD * normD));
          const tangent = Math.cos(sPhase) * 0.21 * twistCycles * 2.4;
          const plyCoord = v * 46.0 + (bx - center) * (18.0 - tangent * 4.0);
          const plyRidge = Math.sin(plyCoord * Math.PI) * 0.09;
          const elevation = 0.56 + 0.26 * zDepth;
          const strandH = profile * elevation + plyRidge * profile;

          if (strandH > bestH) {
            bestH = strandH;
            bestOcc = clamp01(0.58 + 0.22 * (zDepth * 0.5 + 0.5) + 0.20 * profile);
          }
        }
      }

      const grain = (periodicFbm(u, v, 28, 3, 211) - 0.5) * 0.06;
      const h = clamp01(bestH + grain);
      const occ = clamp01(bestOcc);

      height[idx] = h;
      ao[idx] = occ;

      const tweed = (periodicFbm(u, v, 10, 2, 223) - 0.5) * 0.06;
      const val = clamp01(0.56 + occ * 0.34 + h * 0.08 + tweed);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(val * 1.005);
      albedoTint[rgb + 1] = clamp01(val * 0.99);
      albedoTint[rgb + 2] = clamp01(val * 0.96);
      roughness[idx] = clamp01(0.96 - h * 0.09);
    }
  }

  addSeamlessMicrofibers(size, fields, 1100, 883, 0.036, 0.045);
  return fields;
}

// 3. SOFT ORGANIC WOOL-FELT / MOSS-FLEECE MICRO-WEAVE (Terrain Ground — ZERO dot/dimple grid!)
function generateWoven(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const { height, ao, albedoTint, roughness } = fields;

  // Pure non-periodic organic felted wool-fleece grain (no sin*sin dimple grid!).
  // Subtle wispy carded wool tufts + directional brushed fiber layers so hills look like soft velvety moss!
  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      // Multi-octave organic domain-warped wool fleece (zero repeating geometric lattice!)
      const warpU = (periodicFbm(u, v, 4, 3, 313) - 0.5) * 0.10;
      const warpV = (periodicFbm(u, v, 4, 3, 337) - 0.5) * 0.10;
      const su = (u + warpU + 1) % 1;
      const sv = (v + warpV + 1) % 1;

      const fleeceMacro = periodicFbm(su, sv, 6, 4, 353);
      const fleeceMid = periodicFbm(u, v, 14, 3, 367);
      const fleeceFine = periodicFbm(su, sv, 32, 3, 383);
      const fleeceMicro = periodicNoise(u, v, 64, 64, 397);

      // Gentle soft wool-fleece heightfield (tight low-contrast range prevents harsh grazing-angle shadow dots)
      const h = clamp01(
        0.38 + fleeceMacro * 0.18 + fleeceMid * 0.18 + fleeceFine * 0.16 + fleeceMicro * 0.10
      );
      const occ = clamp01(0.86 + fleeceMacro * 0.08 + fleeceMid * 0.06);

      height[idx] = h;
      ao[idx] = occ;

      // Smooth velvety albedo multiplier in [0.84, 1.00]
      const subtleVar = (fleeceMacro - 0.5) * 0.08 + (fleeceMid - 0.5) * 0.06 + (fleeceFine - 0.5) * 0.04;
      const val = clamp01(0.91 + subtleVar);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(val * 1.004);
      albedoTint[rgb + 1] = clamp01(val);
      albedoTint[rgb + 2] = clamp01(val * 0.99);
      roughness[idx] = clamp01(0.97 - fleeceFine * 0.05);
    }
  }

  // Soft criss-crossing needle-felted moss-wool microfibers
  addSeamlessMicrofibers(size, fields, 2600, 929, 0.032, 0.028);
  return fields;
}

// 4. PLUSH MOTTLED NEEDLE-FELTED WOOL (Moss Cushions, Foliage, Boulders, Villagers)
function generateFelt(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const { height, ao, albedoTint, roughness } = fields;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      const clouds = periodicFbm(u, v, 6, 4, 401);
      const tufts = periodicFbm(u, v, 20, 3, 419);
      const fine = periodicFbm(u, v, 48, 2, 431);
      const dimple = Math.pow(periodicNoise(u, v, 14, 14, 443), 2.5) * 0.16;

      const h = clamp01(0.32 + clouds * 0.32 + tufts * 0.24 + fine * 0.14 - dimple);
      const occ = clamp01(0.72 + clouds * 0.16 + tufts * 0.12 - dimple * 0.45);

      height[idx] = h;
      ao[idx] = occ;

      const mottle = (clouds - 0.5) * 0.12 + (tufts - 0.5) * 0.06;
      const val = clamp01(0.80 + mottle + (h - 0.5) * 0.12);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(val * 1.005);
      albedoTint[rgb + 1] = clamp01(val * 0.992);
      albedoTint[rgb + 2] = clamp01(val * 0.965);
      roughness[idx] = clamp01(0.96 - fine * 0.06);
    }
  }

  addSeamlessMicrofibers(size, fields, 2400, 991, 0.055, 0.055);
  return fields;
}

// 5. STITCHED FABRIC PATCHWORK WITH BLANKET & CROSS-STITCH SEAMS (Houses, Roofs)
function generateStitched(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const { height, ao, albedoTint, roughness } = fields;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      const patchX = Math.floor(u * 2);
      const patchY = Math.floor(v * 2);
      const lx = (u * 2) % 1;
      const ly = (v * 2) % 1;

      const patchShade = ((patchX + patchY) & 1) === 0 ? 0.038 : -0.042;
      const weaveU = Math.sin(u * 56 * Math.PI * 2);
      const weaveV = Math.sin(v * 56 * Math.PI * 2);
      const fineWeave = 0.04 * (weaveU * weaveV);
      const feltBase = periodicFbm(u, v, 10, 3, 509) * 0.14;

      const distSeamX = Math.min(lx, 1 - lx);
      const distSeamY = Math.min(ly, 1 - ly);
      const minSeam = Math.min(distSeamX, distSeamY);

      const seamGroove = 1 - smoothstep(0.0, 0.045, minSeam);
      const pillowPuff = smoothstep(0.02, 0.16, minSeam) * 0.16;

      let h = 0.44 + feltBase + fineWeave + pillowPuff - seamGroove * 0.28;
      let occ = 0.86 - seamGroove * 0.30;
      let stitchBoost = 0;

      const stitchCount = 12;
      if (distSeamX < 0.095) {
        const sy = (v * stitchCount) % 1;
        const dCross1 = Math.abs((lx < 0.5 ? lx : lx - 1) - (sy - 0.5) * 0.16);
        const dCross2 = Math.abs((lx < 0.5 ? lx : lx - 1) + (sy - 0.5) * 0.16);
        const dCross = Math.min(dCross1, dCross2);
        const withinLen = smoothstep(0.088, 0.068, distSeamX);
        if (dCross < 0.022 && withinLen > 0.01) {
          const tube = Math.sqrt(Math.max(0, 1 - (dCross / 0.022) ** 2)) * withinLen;
          const stitchH = 0.54 + tube * 0.42;
          if (stitchH > h) {
            h = stitchH;
            stitchBoost = tube;
            occ = Math.max(occ, 0.82 + tube * 0.18);
          }
        }
      }
      if (distSeamY < 0.095) {
        const sx = (u * stitchCount) % 1;
        const dCross1 = Math.abs((ly < 0.5 ? ly : ly - 1) - (sx - 0.5) * 0.16);
        const dCross2 = Math.abs((ly < 0.5 ? ly : ly - 1) + (sx - 0.5) * 0.16);
        const dCross = Math.min(dCross1, dCross2);
        const withinLen = smoothstep(0.088, 0.068, distSeamY);
        if (dCross < 0.022 && withinLen > 0.01) {
          const tube = Math.sqrt(Math.max(0, 1 - (dCross / 0.022) ** 2)) * withinLen;
          const stitchH = 0.54 + tube * 0.42;
          if (stitchH > h) {
            h = stitchH;
            stitchBoost = Math.max(stitchBoost, tube);
            occ = Math.max(occ, 0.82 + tube * 0.18);
          }
        }
      }

      height[idx] = clamp01(h);
      ao[idx] = clamp01(occ);

      const baseVal = clamp01(0.66 + occ * 0.22 + patchShade + fineWeave * 0.4);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(baseVal * 1.01 + stitchBoost * 0.14);
      albedoTint[rgb + 1] = clamp01(baseVal * 0.99 + stitchBoost * 0.12);
      albedoTint[rgb + 2] = clamp01(baseVal * 0.95 + stitchBoost * 0.08);
      roughness[idx] = clamp01(0.95 - stitchBoost * 0.10 - fineWeave * 0.03);
    }
  }

  addSeamlessMicrofibers(size, fields, 1100, 1031, 0.038, 0.045);
  return fields;
}

// 6. TWISTED MULTI-STRAND CORDAGE (Tree Trunks, Gnarled Roots, Bridge Ropes)
function generateBarkYarn(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const cords = 6;
  const { height, ao, albedoTint, roughness } = fields;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      const sway =
        Math.sin(v * Math.PI * 2 * 2) * 0.022 + (periodicNoise(u, v, 4, 4, 601) - 0.5) * 0.026;
      const su = (u + sway + 1) % 1;

      const cx = (su * cords) % 1;
      const cordIdx = Math.floor(su * cords);
      const dist = Math.abs(cx - 0.5) * 2;
      const cordArch = dist < 0.96 ? Math.sqrt(Math.max(0, 1 - (dist / 0.96) ** 2)) : 0;

      const twistDir = (cordIdx & 1) === 0 ? 1 : -1;
      const plyWave = Math.sin(v * 18.0 * Math.PI * 2 + cx * twistDir * Math.PI * 6.0);
      const fineFiber = Math.sin(v * 42.0 * Math.PI * 2 + cx * twistDir * Math.PI * 14.0) * 0.045;

      const plyMod = 0.78 + 0.22 * (plyWave * 0.5 + 0.5);
      const grain = (periodicFbm(u, v, 24, 3, 617) - 0.5) * 0.07;

      const h = clamp01(0.10 + cordArch * plyMod * 0.82 + fineFiber * cordArch + grain);
      const occ = clamp01(0.42 + cordArch * 0.48 + plyWave * 0.08 * cordArch);

      height[idx] = h;
      ao[idx] = occ;

      const cordTone = (periodicHash(cordIdx, 0, cords, 1, 631) - 0.5) * 0.08;
      const val = clamp01(0.52 + occ * 0.38 + h * 0.08 + cordTone);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(val * 1.015);
      albedoTint[rgb + 1] = clamp01(val * 0.98);
      albedoTint[rgb + 2] = clamp01(val * 0.93);
      roughness[idx] = clamp01(0.96 - h * 0.09);
    }
  }

  addSeamlessMicrofibers(size, fields, 1000, 1103, 0.04, 0.048);
  return fields;
}

// 7. RADIAL EMBROIDERED SATIN-STITCH PATTERN (Delicate Daisies, Marigolds, Ferns)
function generatePetal(size: number): RawFieldMaps {
  const fields = allocateFields(size);
  const { height, ao, albedoTint, roughness } = fields;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const idx = py * size + px;

      const centeredU = u - 0.5;
      const fanU = centeredU * (1.0 - 0.35 * v);
      const threadCount = 30;
      const threadPhase = (fanU * threadCount) % 1;
      const tNorm = Math.abs(((threadPhase + 1) % 1) - 0.5) * 2;
      const satinTube = Math.sqrt(Math.max(0, 1 - tNorm * tNorm * 0.86));

      const vein = Math.exp(-Math.pow(centeredU * 8.5, 2.0)) * 0.16;
      const stitchWave = 0.5 + 0.5 * Math.sin(v * 24 * Math.PI * 2 + fanU * 14);
      const borderEdge = smoothstep(0.41, 0.49, Math.abs(centeredU)) + smoothstep(0.85, 0.96, v);
      const chainBorder =
        clamp01(borderEdge) * (0.5 + 0.5 * Math.sin((u + v) * 34 * Math.PI * 2)) * 0.24;

      const h = clamp01(0.28 + satinTube * 0.46 + vein + chainBorder + stitchWave * 0.05);
      const occ = clamp01(0.68 + satinTube * 0.26 + vein * 0.35);

      height[idx] = h;
      ao[idx] = occ;

      const gradient = 0.86 + 0.14 * v;
      const val = clamp01((0.72 + occ * 0.22 + chainBorder * 0.10) * gradient);
      const rgb = idx * 3;
      albedoTint[rgb] = clamp01(val * 1.01);
      albedoTint[rgb + 1] = clamp01(val * 0.995);
      albedoTint[rgb + 2] = clamp01(val * 0.97);
      roughness[idx] = clamp01(0.88 - satinTube * 0.12 - chainBorder * 0.04);
    }
  }

  addSeamlessMicrofibers(size, fields, 520, 1217, 0.028, 0.036);
  return fields;
}

function buildTextureSet(
  size: number,
  fields: RawFieldMaps,
  normalStrength: number,
  anisotropy: number
): TextileTextureSet {
  const { height, albedoTint, roughness } = fields;

  const albedoCanvas = createCanvas(size);
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoImg = albedoCtx.createImageData(size, size);
  const aData = albedoImg.data;

  const bumpCanvas = createCanvas(size);
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(size, size);
  const bData = bumpImg.data;

  const roughCanvas = createCanvas(size);
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(size, size);
  const rData = roughImg.data;

  const normalCanvas = createCanvas(size);
  const normalCtx = normalCanvas.getContext('2d')!;
  const normalImg = normalCtx.createImageData(size, size);
  const nData = normalImg.data;

  const mask = size - 1;
  const isPow2 = (size & mask) === 0;
  const wrap = isPow2
    ? (c: number) => c & mask
    : (c: number) => ((c % size) + size) % size;

  for (let y = 0; y < size; y++) {
    const ym1 = wrap(y - 1) * size;
    const y0 = y * size;
    const yp1 = wrap(y + 1) * size;

    for (let x = 0; x < size; x++) {
      const idx = y0 + x;
      const p4 = idx * 4;
      const rgb = idx * 3;

      aData[p4] = Math.round(clamp01(albedoTint[rgb]) * 255);
      aData[p4 + 1] = Math.round(clamp01(albedoTint[rgb + 1]) * 255);
      aData[p4 + 2] = Math.round(clamp01(albedoTint[rgb + 2]) * 255);
      aData[p4 + 3] = 255;

      const bv = Math.round(clamp01(height[idx]) * 255);
      bData[p4] = bv;
      bData[p4 + 1] = bv;
      bData[p4 + 2] = bv;
      bData[p4 + 3] = 255;

      const rv = Math.round(clamp01(roughness[idx]) * 255);
      rData[p4] = rv;
      rData[p4 + 1] = rv;
      rData[p4 + 2] = rv;
      rData[p4 + 3] = 255;

      const xm1 = wrap(x - 1);
      const xp1 = wrap(x + 1);

      const tl = height[ym1 + xm1];
      const tc = height[ym1 + x];
      const tr = height[ym1 + xp1];
      const ml = height[y0 + xm1];
      const mr = height[y0 + xp1];
      const bl = height[yp1 + xm1];
      const bc = height[yp1 + x];
      const br = height[yp1 + xp1];

      const gx = tr + 2 * mr + br - (tl + 2 * ml + bl);
      const gy = bl + 2 * bc + br - (tl + 2 * tc + tr);

      const nx = -gx * normalStrength;
      const ny = gy * normalStrength;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      nData[p4] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      nData[p4 + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      nData[p4 + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      nData[p4 + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  normalCtx.putImageData(normalImg, 0, 0);

  const configure = (canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = anisotropy;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    albedo: configure(albedoCanvas, true),
    normalMap: configure(normalCanvas, false),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
}

const tiledCache = new WeakMap<TextileTextureSet, Map<string, TextileTextureSet>>();

export function getTiledTextureSet(
  source: TextileTextureSet,
  repeatX: number,
  repeatY: number = repeatX
): TextileTextureSet {
  if (repeatX === 1 && repeatY === 1) {
    return source;
  }
  let map = tiledCache.get(source);
  if (!map) {
    map = new Map();
    tiledCache.set(source, map);
  }
  const key = `${repeatX.toFixed(3)}x${repeatY.toFixed(3)}`;
  const existing = map.get(key);
  if (existing) {
    return existing;
  }

  const cloneWithRepeat = (tex: THREE.CanvasTexture): THREE.CanvasTexture => {
    const c = tex.clone();
    c.repeat.set(repeatX, repeatY);
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.colorSpace = tex.colorSpace;
    c.anisotropy = tex.anisotropy;
    c.needsUpdate = true;
    return c;
  };

  const cloned: TextileTextureSet = {
    albedo: cloneWithRepeat(source.albedo),
    normalMap: cloneWithRepeat(source.normalMap),
    bumpMap: cloneWithRepeat(source.bumpMap),
    roughnessMap: cloneWithRepeat(source.roughnessMap),
  };
  map.set(key, cloned);
  return cloned;
}

interface BakeStageDef {
  kind: TextileTextureKind;
  label: string;
  normalStrength: number;
  generate: (size: number) => RawFieldMaps;
}

const BAKE_STAGES: BakeStageDef[] = [
  { kind: 'knit', label: 'Crocheting amigurumi wool loops...', normalStrength: 3.4, generate: generateKnit },
  { kind: 'cable', label: 'Braiding alpine wool ridges...', normalStrength: 3.5, generate: generateCable },
  { kind: 'woven', label: 'Weaving soft mossy wool hills...', normalStrength: 1.4, generate: generateWoven },
  { kind: 'felt', label: 'Needle-felting plush wool fibers...', normalStrength: 2.4, generate: generateFelt },
  { kind: 'stitched', label: 'Stitching patchwork cottage seams...', normalStrength: 3.0, generate: generateStitched },
  { kind: 'barkYarn', label: 'Twisting ancient gnarled roots...', normalStrength: 3.4, generate: generateBarkYarn },
  { kind: 'petal', label: 'Embroidering daisies and marigolds...', normalStrength: 2.5, generate: generatePetal },
];

export async function bakeTextileTextures(
  onProgress?: (progress: number, stage: string) => void,
  options?: BakeTextileOptions
): Promise<TextileTextureLibrary> {
  const size = options?.resolution ?? 512;
  const anisotropy = Math.max(1, Math.min(16, options?.maxAnisotropy ?? 8));

  const result = {} as TextileTextureLibrary;
  const total = BAKE_STAGES.length;

  for (let i = 0; i < total; i++) {
    const stage = BAKE_STAGES[i];
    onProgress?.(i / total, stage.label);
    await nextFrameYield();

    const fields = stage.generate(size);
    result[stage.kind] = buildTextureSet(size, fields, stage.normalStrength, anisotropy);

    onProgress?.((i + 1) / total, stage.label);
  }

  return result;
}

export const bakeAllTextileTextures = bakeTextileTextures;
