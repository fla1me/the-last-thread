import * as THREE from 'three';
import type { TerrainQuery } from '../types';
import type { TextileTextureLibrary } from '../materials/TextileTextures';
import {
  addWoolFuzzShells,
  createButtonMaterial,
  createKnitMaterial,
  createYarnHeroMaterial,
  type WoolFuzzOptions,
} from '../materials/TextileMaterials';
import type { StitchAnimTarget, StitchRig } from './StitchAnimator';

const SCARF_NODES = 12;
const SCARF_SEG_LEN_A = 0.118; // Upper longer billowing scarf tail (~1.30m)
const SCARF_SEG_LEN_B = 0.095; // Lower playful split scarf tail (~1.05m)
const SCARF_MESH_SAMPLES = 24;
const SCARF_RADIAL_SEGS = 8;

const TRAIL_NODES = 22;
const TRAIL_SEG_LEN = 0.185; // ~3.9m thick fuzzy yarn cord across mossy hills
const TRAIL_RADIAL_SEGS = 8;

const _tmpV0 = new THREE.Vector3();
const _tmpV1 = new THREE.Vector3();
const _tmpV2 = new THREE.Vector3();
const _tmpTan = new THREE.Vector3();
const _tmpUp = new THREE.Vector3(0, 1, 0);
const _tmpSide = new THREE.Vector3();
const _tmpNorm = new THREE.Vector3();
const _tmpTorsoCenter = new THREE.Vector3();
const _tmpDelta = new THREE.Vector3();
const _tmpQ = new THREE.Quaternion();

const HERO_FUZZ_OPTS: WoolFuzzOptions = {
  color: '#be221c',
  rimColor: '#ffd478',
  length: 0.052,
  layers: 4,
  density: 1.05,
  opacity: 0.78,
  colorChannel: 'always',
  windAmplitude: 0.007,
};

const SCARF_FUZZ_OPTS: WoolFuzzOptions = {
  color: '#cc2820',
  rimColor: '#ffda82',
  length: 0.056,
  layers: 4,
  density: 1.0,
  opacity: 0.8,
  colorChannel: 'always',
  windAmplitude: 0.011,
};

const CORD_FUZZ_OPTS: WoolFuzzOptions = {
  color: '#c4241e',
  rimColor: '#ffd87c',
  length: 0.058,
  layers: 4,
  density: 0.95,
  opacity: 0.82,
  colorChannel: 'always',
  windAmplitude: 0.009,
};

/**
 * Evaluates a piecewise-linear [radius, y] profile at normalized t in [0..1].
 */
function sampleProfile(profile: Array<[number, number]>, t: number): [number, number] {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const scaled = clamped * (profile.length - 1);
  const i0 = Math.min(profile.length - 2, Math.floor(scaled));
  const f = scaled - i0;
  const r = THREE.MathUtils.lerp(profile[i0][0], profile[i0 + 1][0], f);
  const y = THREE.MathUtils.lerp(profile[i0][1], profile[i0 + 1][1], f);
  return [r, y];
}

/**
 * Builds physically sculpted horizontal amigurumi crochet-ribbed geometry.
 * Every horizontal yarn row bulges smoothly out in silhouette and carries
 * staggered single-crochet stitch beads so directional light and fuzz shells
 * read as genuine hand-crocheted wool rather than smooth primitives!
 */
function buildCrochetedLathe(
  profile: Array<[number, number]>,
  options: {
    rows: number;
    ribDepth: number;
    stitchesPerRow: number;
    beadDepth?: number;
    radialSegs?: number;
    stepsPerRow?: number;
    uvScaleX?: number;
    uvScaleY?: number;
  },
): THREE.BufferGeometry {
  const {
    rows,
    ribDepth,
    stitchesPerRow,
    beadDepth = ribDepth * 0.36,
    radialSegs = 36,
    stepsPerRow = 4,
    uvScaleX = 3.0,
    uvScaleY = Math.max(1.5, rows * 0.32),
  } = options;

  const vSteps = Math.max(12, Math.round(rows * stepsPerRow));
  const ringVerts = radialSegs + 1;
  const vertCount = (vSteps + 1) * ringVerts;

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let iv = 0; iv <= vSteps; iv++) {
    const v = iv / vSteps;
    const [baseR, y] = sampleProfile(profile, v);

    // Taper ribbing smoothly near poles so top/bottom close cleanly
    const poleMask = Math.sin(v * Math.PI);
    const rowFloat = v * rows;
    const rowIdx = Math.floor(rowFloat);
    const rowFrac = rowFloat - rowIdx;
    // Rounded convex yarn-row cross-section with crisp stitch crevice
    const rowBulge = Math.pow(Math.sin(rowFrac * Math.PI), 0.68) * ribDepth * poleMask;

    for (let ir = 0; ir <= radialSegs; ir++) {
      const u = ir / radialSegs;
      const theta = u * Math.PI * 2;

      // Staggered single-crochet stitch beads along each horizontal row
      const stagger = (rowIdx % 2) * Math.PI;
      const beadWave = 0.5 + 0.5 * Math.cos(theta * stitchesPerRow + stagger);
      const bead = Math.pow(beadWave, 1.35) * beadDepth * poleMask * Math.sin(rowFrac * Math.PI);

      // Tiny organic handmade wool irregularity
      const handWarp = Math.sin(theta * 3.0 + y * 9.0) * 0.0025 * poleMask;
      const r = Math.max(0.001, baseR + rowBulge + bead + handWarp);

      const idx = iv * ringVerts + ir;
      positions[idx * 3] = Math.sin(theta) * r;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = Math.cos(theta) * r;

      uvs[idx * 2] = u * uvScaleX;
      uvs[idx * 2 + 1] = v * uvScaleY;
    }
  }

  for (let iv = 0; iv < vSteps; iv++) {
    for (let ir = 0; ir < radialSegs; ir++) {
      const a = iv * ringVerts + ir;
      const b = (iv + 1) * ringVerts + ir;
      const c = (iv + 1) * ringVerts + (ir + 1);
      const d = iv * ringVerts + (ir + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Adds helical multi-ply yarn twist relief to any TubeGeometry or TorusGeometry.
 */
function applyYarnTwistDisplacement(
  geo: THREE.BufferGeometry,
  amp = 0.0045,
  twistFreq = 26.0,
): THREE.BufferGeometry {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = uv ? uv.getX(i) : 0;
    const v = uv ? uv.getY(i) : 0;
    const twist = Math.sin(u * twistFreq + v * Math.PI * 6.0) * amp;
    pos.setXYZ(
      i,
      pos.getX(i) + norm.getX(i) * twist,
      pos.getY(i) + norm.getY(i) * twist,
      pos.getZ(i) + norm.getZ(i) * twist,
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a reusable zero-allocation tubular/ribbon BufferGeometry updated in-place each frame.
 */
function createDynamicTubeGeometry(
  sampleCount: number,
  radialSegments: number,
  uvRepeatV: number,
  includeVertexColors = false,
): THREE.BufferGeometry {
  const ringVerts = radialSegments + 1;
  const vertCount = sampleCount * ringVerts;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const colors = includeVertexColors ? new Float32Array(vertCount * 3) : null;

  for (let i = 0; i < sampleCount; i++) {
    const v = i / (sampleCount - 1);
    for (let j = 0; j <= radialSegments; j++) {
      const idx = i * ringVerts + j;
      uvs[idx * 2] = j / radialSegments;
      uvs[idx * 2 + 1] = v * uvRepeatV;
      if (colors) {
        const tailFade = 1.0 - Math.pow(v, 2.2) * 0.28;
        colors[idx * 3] = tailFade;
        colors[idx * 3 + 1] = tailFade;
        colors[idx * 3 + 2] = tailFade;
      }
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < sampleCount - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringVerts + j;
      const b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) {
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  geo.setIndex(indices);
  return geo;
}

interface ScarfChain {
  nodes: THREE.Vector3[];
  prev: THREE.Vector3[];
  smooth: THREE.Vector3[];
  geo: THREE.BufferGeometry;
  mesh: THREE.Mesh;
  segLen: number;
  widthStart: number;
  widthEnd: number;
  phaseOffset: number;
  liftBias: number;
  sideBias: number;
}

export class StitchModel implements StitchAnimTarget {
  readonly root: THREE.Group;
  readonly worldEffects: THREE.Group;
  readonly rig: StitchRig;

  // Materials
  private readonly bodyMat: THREE.MeshPhysicalMaterial;
  private readonly trimMat: THREE.MeshPhysicalMaterial;
  private readonly scarfMat: THREE.MeshPhysicalMaterial;
  private readonly goldStitchMat: THREE.MeshPhysicalMaterial;
  private readonly eyeMat: THREE.MeshPhysicalMaterial;
  private readonly trailMat: THREE.MeshPhysicalMaterial;
  private readonly glowMat: THREE.MeshBasicMaterial;
  private readonly unravelStrandMat: THREE.MeshStandardMaterial;

  // Eyelids for natural blinking
  private readonly leftEyelid: THREE.Mesh;
  private readonly rightEyelid: THREE.Mesh;

  // Stitching hand glow orb
  private readonly stitchGlowMesh: THREE.Mesh;

  // Dual billowing split Verlet scarf tails + 4 soft knitted tip tassels
  private readonly scarfChains: ScarfChain[] = [];
  private readonly scarfTassels: THREE.Mesh[] = [];

  // Thick fuzzy twisted trailing red yarn cord (22 nodes)
  private readonly trailNodes: THREE.Vector3[] = [];
  private readonly trailPrev: THREE.Vector3[] = [];
  private readonly trailGeo: THREE.BufferGeometry;
  private readonly trailMesh: THREE.Mesh;

  // Finale unravel ascending yarn ribbon
  private readonly unravelGroup: THREE.Group;
  private readonly unravelSpiralMesh: THREE.Mesh;
  private readonly unravelHaloMesh: THREE.Mesh;
  private unravelProgress = 0;

  // Part groups for smooth bottom-to-top unraveling
  private readonly torsoGroupMesh: THREE.Group;
  private readonly headGroupMesh: THREE.Group;
  private readonly collarMesh: THREE.Object3D;

  private simInitialized = false;
  private simTime = 0;

  constructor(textures: TextileTextureLibrary, parentScene?: THREE.Object3D) {
    this.root = new THREE.Group();
    this.root.name = 'StitchRoot';

    this.worldEffects = new THREE.Group();
    this.worldEffects.name = 'StitchWorldEffects';

    // Deep stop-motion ruby amigurumi crochet wool materials
    this.bodyMat = createYarnHeroMaterial(textures, {
      color: '#b6201c',
      sheenColor: '#ffad7a',
      sheen: 0.96,
      sheenRoughness: 0.68,
      roughness: 0.89,
      normalScale: 1.65,
      bumpScale: 0.068,
      repeat: [2, 2],
      colorChannel: 'always',
      fuzzStrength: 1.15,
    });

    this.trimMat = createKnitMaterial(textures, {
      color: '#881614',
      sheenColor: '#f08e68',
      sheen: 0.92,
      sheenRoughness: 0.72,
      roughness: 0.91,
      normalScale: 1.55,
      repeat: [2, 2],
      colorChannel: 'always',
      fuzzStrength: 1.05,
    });

    this.scarfMat = createYarnHeroMaterial(textures, {
      color: '#c4261f',
      sheenColor: '#ffba82',
      sheen: 0.98,
      sheenRoughness: 0.65,
      roughness: 0.87,
      normalScale: 1.55,
      bumpScale: 0.06,
      repeat: [2, 5],
      colorChannel: 'always',
      fuzzStrength: 1.2,
      side: THREE.DoubleSide,
    });

    this.goldStitchMat = createKnitMaterial(textures, {
      color: '#f2c138',
      sheenColor: '#fff1b0',
      sheen: 0.95,
      roughness: 0.84,
      normalScale: 1.15,
      repeat: [1, 1],
      colorChannel: 'always',
      emissive: '#593b08',
      emissiveIntensity: 0.22,
      fuzzStrength: 0.95,
    });

    this.eyeMat = createButtonMaterial({
      color: '#0e0a09',
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });

    this.trailMat = createYarnHeroMaterial(textures, {
      color: '#be221c',
      sheenColor: '#ffb57c',
      sheen: 0.96,
      roughness: 0.88,
      normalScale: 1.5,
      repeat: [1, 14],
      colorChannel: 'always',
      vertexColors: true,
      fuzzStrength: 1.22,
    });

    this.glowMat = new THREE.MeshBasicMaterial({
      color: '#ff7a48',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.unravelStrandMat = new THREE.MeshStandardMaterial({
      color: '#e83428',
      emissive: '#ff5c38',
      emissiveIntensity: 1.5,
      roughness: 0.55,
      metalness: 0.0,
      transparent: true,
      opacity: 0.96,
    });

    // =========================================================================
    // AMIGURUMI RIG HIERARCHY (matching reference proportions: ~1.36m body + curls)
    // Local +Z = forward, +Y = up, +X = Stitch's left, -X = Stitch's right
    // =========================================================================
    const visualRoot = new THREE.Group();
    this.root.add(visualRoot);

    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.36, 0);
    visualRoot.add(pelvis);

    const torso = new THREE.Group();
    torso.position.set(0, 0.01, 0);
    pelvis.add(torso);

    this.torsoGroupMesh = new THREE.Group();
    torso.add(this.torsoGroupMesh);

    // 1. Physically Sculpted Horizontal-Ribbed Amigurumi Torso (8 chunky crochet rows)
    const torsoGeo = buildCrochetedLathe(
      [
        [0.01, 0.0],
        [0.145, 0.018],
        [0.215, 0.07],
        [0.228, 0.145],
        [0.218, 0.225],
        [0.202, 0.305],
        [0.175, 0.365],
        [0.135, 0.40],
        [0.01, 0.41],
      ],
      {
        rows: 8,
        ribDepth: 0.014,
        stitchesPerRow: 18,
        radialSegs: 36,
        stepsPerRow: 4,
        uvScaleX: 3.0,
        uvScaleY: 2.5,
      },
    );
    const torsoMesh = new THREE.Mesh(torsoGeo, this.bodyMat);
    torsoMesh.name = 'StitchTorso';
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    addWoolFuzzShells(torsoMesh, HERO_FUZZ_OPTS);
    this.torsoGroupMesh.add(torsoMesh);

    // 2. Thick Coiled 2-Ring Knitted Neck Collar + Stitched Golden-Yellow 'X' Brooch!
    const collarGroup = new THREE.Group();
    collarGroup.position.set(0, 0.395, 0);

    const lowerCoilGeo = new THREE.TorusGeometry(0.188, 0.056, 14, 34);
    applyYarnTwistDisplacement(lowerCoilGeo, 0.0085, 32.0);
    const lowerCoil = new THREE.Mesh(lowerCoilGeo, this.scarfMat);
    lowerCoil.name = 'StitchCollarLower';
    lowerCoil.rotation.x = Math.PI * 0.5;
    lowerCoil.scale.set(1.06, 1.04, 0.88);
    lowerCoil.castShadow = true;
    lowerCoil.receiveShadow = true;
    addWoolFuzzShells(lowerCoil, SCARF_FUZZ_OPTS);
    collarGroup.add(lowerCoil);

    const upperCoilGeo = new THREE.TorusGeometry(0.186, 0.054, 14, 34);
    applyYarnTwistDisplacement(upperCoilGeo, 0.0085, 30.0);
    const upperCoil = new THREE.Mesh(upperCoilGeo, this.scarfMat);
    upperCoil.name = 'StitchCollarUpper';
    upperCoil.rotation.x = Math.PI * 0.51;
    upperCoil.rotation.y = 0.14;
    upperCoil.position.set(0, 0.068, 0.006);
    upperCoil.scale.set(1.04, 1.02, 0.86);
    upperCoil.castShadow = true;
    upperCoil.receiveShadow = true;
    addWoolFuzzShells(upperCoil, SCARF_FUZZ_OPTS);
    collarGroup.add(upperCoil);

    // Iconic Golden-Yellow 'X' Cross-Stitch Brooch on the scarf collar (prominent on side-front!)
    const stitchBarGeo = new THREE.CapsuleGeometry(0.0125, 0.064, 5, 10);
    const addCollarXBrooch = (x: number, y: number, z: number, rotY: number) => {
      const xGroup = new THREE.Group();
      xGroup.position.set(x, y, z);
      xGroup.rotation.y = rotY;
      const bar1 = new THREE.Mesh(stitchBarGeo, this.goldStitchMat);
      bar1.rotation.z = Math.PI * 0.25;
      const bar2 = new THREE.Mesh(stitchBarGeo, this.goldStitchMat);
      bar2.rotation.z = -Math.PI * 0.25;
      bar2.position.z = 0.008;
      xGroup.add(bar1, bar2);
      collarGroup.add(xGroup);
    };
    // Visible both in 3/4 left-rear hero menu view (+X side -> world -X) and right/front views!
    addCollarXBrooch(0.236, 0.036, -0.02, Math.PI * 0.54);
    addCollarXBrooch(-0.236, 0.036, 0.04, -Math.PI * 0.44);

    // Back-right collar scarf knot where the TWO billowing scarf tails emerge
    const knotGeo = new THREE.SphereGeometry(0.068, 14, 12);
    const knotMesh = new THREE.Mesh(knotGeo, this.scarfMat);
    knotMesh.position.set(-0.08, 0.025, -0.195);
    knotMesh.scale.set(1.2, 0.92, 1.0);
    knotMesh.castShadow = true;
    collarGroup.add(knotMesh);

    torso.add(collarGroup);
    this.collarMesh = collarGroup;

    // 3. Iconic Oversized Sculpted Horizontal-Ribbed Amigurumi Head (12 crochet rows!)
    const head = new THREE.Group();
    head.position.set(0, 0.465, 0);
    torso.add(head);

    this.headGroupMesh = new THREE.Group();
    head.add(this.headGroupMesh);

    const headGeo = buildCrochetedLathe(
      [
        [0.01, -0.02],
        [0.145, 0.005],
        [0.245, 0.065],
        [0.296, 0.145],
        [0.312, 0.24],
        [0.304, 0.335],
        [0.268, 0.425],
        [0.195, 0.495],
        [0.105, 0.54],
        [0.01, 0.558],
      ],
      {
        rows: 12,
        ribDepth: 0.0155,
        stitchesPerRow: 22,
        radialSegs: 40,
        stepsPerRow: 4,
        uvScaleX: 3.5,
        uvScaleY: 3.5,
      },
    );
    const headMesh = new THREE.Mesh(headGeo, this.bodyMat);
    headMesh.name = 'StitchHead';
    headMesh.scale.set(1.02, 1.0, 1.01);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    addWoolFuzzShells(headMesh, HERO_FUZZ_OPTS);
    this.headGroupMesh.add(headMesh);

    // 3 Prominent Playful Curving Twisted-Yarn Crown Loops (signature silhouette from reference!)
    const crownTuft = new THREE.Group();
    crownTuft.position.set(0, 0.545, -0.015);
    this.headGroupMesh.add(crownTuft);

    const tuftSpecs: Array<{ pts: THREE.Vector3[]; radius: number }> = [
      // Left-upper curling heart loop
      {
        radius: 0.024,
        pts: [
          new THREE.Vector3(0, -0.025, 0),
          new THREE.Vector3(-0.025, 0.11, 0.055),
          new THREE.Vector3(-0.075, 0.215, 0.02),
          new THREE.Vector3(-0.015, 0.245, -0.045),
          new THREE.Vector3(0.028, 0.13, -0.04),
          new THREE.Vector3(0.005, -0.015, 0),
        ],
      },
      // Center-back sweeping taller curl
      {
        radius: 0.023,
        pts: [
          new THREE.Vector3(0, -0.025, 0),
          new THREE.Vector3(0.035, 0.105, -0.03),
          new THREE.Vector3(0.045, 0.21, -0.105),
          new THREE.Vector3(-0.015, 0.175, -0.155),
          new THREE.Vector3(-0.01, 0.07, -0.085),
          new THREE.Vector3(0, -0.015, 0),
        ],
      },
      // Playful lower-back curling tendril tip
      {
        radius: 0.020,
        pts: [
          new THREE.Vector3(0, -0.02, -0.01),
          new THREE.Vector3(0.055, 0.075, -0.085),
          new THREE.Vector3(0.065, 0.125, -0.165),
          new THREE.Vector3(0.025, 0.085, -0.195),
          new THREE.Vector3(0.015, 0.04, -0.165),
        ],
      },
    ];

    for (let i = 0; i < tuftSpecs.length; i++) {
      const curve = new THREE.CatmullRomCurve3(tuftSpecs[i].pts);
      const loopGeo = new THREE.TubeGeometry(curve, 24, tuftSpecs[i].radius, 10, false);
      applyYarnTwistDisplacement(loopGeo, 0.0045, 34.0);
      const loopMesh = new THREE.Mesh(loopGeo, i === 1 ? this.scarfMat : this.bodyMat);
      loopMesh.name = `StitchCrownLoop_${i}`;
      loopMesh.castShadow = true;
      addWoolFuzzShells(loopMesh, {
        ...SCARF_FUZZ_OPTS,
        length: 0.042,
        layers: 3,
      });
      crownTuft.add(loopMesh);
    }

    // Two Prominent Glossy Black Glass-Bead Amigurumi Eyes + Dual Catchlights + Blinking Lids
    // STRICTLY NO MOUTH!
    const eyeBeadGeo = new THREE.SphereGeometry(0.050, 20, 16);
    const catchlightMainGeo = new THREE.SphereGeometry(0.0125, 10, 8);
    const catchlightSubGeo = new THREE.SphereGeometry(0.006, 8, 6);
    const catchlightMat = new THREE.MeshBasicMaterial({ color: '#fff8ea' });
    const eyelidGeo = new THREE.SphereGeometry(
      0.054,
      16,
      10,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.56,
    );

    const buildEye = (sideSign: number): THREE.Mesh => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(sideSign * 0.116, 0.272, 0.286);
      eyeGroup.rotation.y = sideSign * 0.34;
      eyeGroup.rotation.x = -0.06;

      // Glossy obsidian amigurumi safety-doll bead eye
      const bead = new THREE.Mesh(eyeBeadGeo, this.eyeMat);
      bead.scale.set(1.0, 1.04, 0.84);
      bead.castShadow = true;
      eyeGroup.add(bead);

      // Warm golden-cream specular catchlights
      const catch1 = new THREE.Mesh(catchlightMainGeo, catchlightMat);
      catch1.position.set(0.014, 0.018, 0.036);
      eyeGroup.add(catch1);

      const catch2 = new THREE.Mesh(catchlightSubGeo, catchlightMat);
      catch2.position.set(-0.014, -0.015, 0.035);
      eyeGroup.add(catch2);

      // Knitted crimson eyelid tucked inside until blink
      const lid = new THREE.Mesh(eyelidGeo, this.bodyMat);
      lid.scale.set(1.04, 1.06, 0.88);
      lid.rotation.x = -Math.PI * 0.62;
      eyeGroup.add(lid);

      this.headGroupMesh.add(eyeGroup);
      return lid;
    };

    this.leftEyelid = buildEye(1);
    this.rightEyelid = buildEye(-1);

    // 4. Chunky Crocheted Stubby Arms with Horizontal Ribs & Knitted Mittens
    const buildArm = (sideSign: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(sideSign * 0.215, 0.315, 0.01);
      torso.add(shoulder);

      const upperGeo = buildCrochetedLathe(
        [
          [0.01, -0.18],
          [0.058, -0.165],
          [0.066, -0.09],
          [0.072, -0.02],
          [0.058, 0.025],
          [0.01, 0.045],
        ],
        {
          rows: 4,
          ribDepth: 0.0085,
          stitchesPerRow: 12,
          radialSegs: 20,
          stepsPerRow: 3,
          uvScaleX: 2.0,
          uvScaleY: 1.5,
        },
      );
      const upperMesh = new THREE.Mesh(upperGeo, this.bodyMat);
      upperMesh.name = sideSign > 0 ? 'StitchLeftUpperArm' : 'StitchRightUpperArm';
      upperMesh.castShadow = true;
      upperMesh.receiveShadow = true;
      addWoolFuzzShells(upperMesh, { ...HERO_FUZZ_OPTS, layers: 3, length: 0.042 });
      shoulder.add(upperMesh);

      const forearm = new THREE.Group();
      forearm.position.set(0, -0.155, 0);
      shoulder.add(forearm);

      const lowerGeo = buildCrochetedLathe(
        [
          [0.01, -0.175],
          [0.062, -0.155],
          [0.066, -0.10],
          [0.058, -0.03],
          [0.052, 0.015],
          [0.01, 0.03],
        ],
        {
          rows: 4,
          ribDepth: 0.008,
          stitchesPerRow: 12,
          radialSegs: 20,
          stepsPerRow: 3,
          uvScaleX: 2.0,
          uvScaleY: 1.5,
        },
      );
      const lowerMesh = new THREE.Mesh(lowerGeo, this.bodyMat);
      lowerMesh.name = sideSign > 0 ? 'StitchLeftForearm' : 'StitchRightForearm';
      lowerMesh.castShadow = true;
      lowerMesh.receiveShadow = true;
      addWoolFuzzShells(lowerMesh, { ...HERO_FUZZ_OPTS, layers: 3, length: 0.042 });
      forearm.add(lowerMesh);

      // Cute thumb puff on mitten
      const thumbGeo = new THREE.SphereGeometry(0.027, 10, 8);
      const thumb = new THREE.Mesh(thumbGeo, this.bodyMat);
      thumb.position.set(-sideSign * 0.044, -0.135, 0.032);
      thumb.scale.set(0.92, 1.15, 0.95);
      forearm.add(thumb);

      return { shoulder, forearm };
    };

    const leftArmBuilt = buildArm(1);
    const rightArmBuilt = buildArm(-1);

    // Anchor at right mitten tip for stitching thread + warm glow orb
    const stitchHandAnchor = new THREE.Object3D();
    stitchHandAnchor.position.set(0, -0.185, 0.045);
    rightArmBuilt.forearm.add(stitchHandAnchor);

    this.stitchGlowMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 10),
      this.glowMat,
    );
    stitchHandAnchor.add(this.stitchGlowMesh);

    // 5. Chunky Crocheted Amigurumi Legs & Planted Boots (sole touches y = 0.0)
    const buildLeg = (sideSign: number) => {
      const hip = new THREE.Group();
      hip.position.set(sideSign * 0.128, 0.0, 0.0);
      pelvis.add(hip);

      const legGeo = buildCrochetedLathe(
        [
          [0.01, -0.24],
          [0.074, -0.22],
          [0.078, -0.13],
          [0.086, -0.04],
          [0.076, 0.02],
          [0.01, 0.045],
        ],
        {
          rows: 5,
          ribDepth: 0.009,
          stitchesPerRow: 13,
          radialSegs: 22,
          stepsPerRow: 3,
          uvScaleX: 2.0,
          uvScaleY: 1.8,
        },
      );
      const legMesh = new THREE.Mesh(legGeo, this.bodyMat);
      legMesh.name = sideSign > 0 ? 'StitchLeftLeg' : 'StitchRightLeg';
      legMesh.castShadow = true;
      legMesh.receiveShadow = true;
      addWoolFuzzShells(legMesh, { ...HERO_FUZZ_OPTS, layers: 3, length: 0.044 });
      hip.add(legMesh);

      const foot = new THREE.Group();
      foot.position.set(0, -0.23, 0);
      hip.add(foot);

      // Chunky knitted amigurumi boot (bottom rests at y = -0.13 relative to foot -> world y = 0.0)
      const bootGeo = buildCrochetedLathe(
        [
          [0.01, -0.13],
          [0.085, -0.122],
          [0.095, -0.085],
          [0.088, -0.035],
          [0.075, 0.005],
          [0.01, 0.02],
        ],
        {
          rows: 3,
          ribDepth: 0.008,
          stitchesPerRow: 12,
          radialSegs: 20,
          stepsPerRow: 3,
          uvScaleX: 2.0,
          uvScaleY: 1.2,
        },
      );
      const boot = new THREE.Mesh(bootGeo, this.bodyMat);
      boot.name = sideSign > 0 ? 'StitchLeftBoot' : 'StitchRightBoot';
      boot.position.set(0, 0.0, 0.022);
      boot.scale.set(0.98, 1.0, 1.24);
      boot.castShadow = true;
      boot.receiveShadow = true;
      addWoolFuzzShells(boot, { ...HERO_FUZZ_OPTS, layers: 3, length: 0.038 });
      foot.add(boot);

      return { hip, foot };
    };

    const leftLegBuilt = buildLeg(1);
    const rightLegBuilt = buildLeg(-1);

    // World attachment anchors for dual billowing scarf & trailing yarn cord
    const scarfAttach = new THREE.Object3D();
    scarfAttach.position.set(-0.08, 0.415, -0.195);
    torso.add(scarfAttach);

    const tailThreadAttach = new THREE.Object3D();
    tailThreadAttach.position.set(0.04, -0.22, -0.16); // Trails organically from lower back/heel across the moss!
    torso.add(tailThreadAttach);

    this.rig = {
      root: this.root,
      visualRoot,
      pelvis,
      torso,
      head,
      leftArm: leftArmBuilt.shoulder,
      leftForearm: leftArmBuilt.forearm,
      rightArm: rightArmBuilt.shoulder,
      rightForearm: rightArmBuilt.forearm,
      leftLeg: leftLegBuilt.hip,
      leftFoot: leftLegBuilt.foot,
      rightLeg: rightLegBuilt.hip,
      rightFoot: rightLegBuilt.foot,
      crownTuft,
      scarfAttach,
      tailThreadAttach,
      stitchHandAnchor,
    };

    // =========================================================================
    // 6. DUAL BILLOWING SPLIT KNITTED SCARF TAILS (2 independent Verlet chains + Fuzz!)
    // =========================================================================
    const buildScarfChain = (
      name: string,
      segLen: number,
      widthStart: number,
      widthEnd: number,
      phaseOffset: number,
      liftBias: number,
      sideBias: number,
    ): ScarfChain => {
      const nodes: THREE.Vector3[] = [];
      const prev: THREE.Vector3[] = [];
      const smooth: THREE.Vector3[] = [];
      for (let i = 0; i < SCARF_NODES; i++) {
        nodes.push(new THREE.Vector3(0, 0.85, -i * segLen));
        prev.push(new THREE.Vector3(0, 0.85, -i * segLen));
      }
      for (let i = 0; i < SCARF_MESH_SAMPLES; i++) {
        smooth.push(new THREE.Vector3());
      }
      const geo = createDynamicTubeGeometry(SCARF_MESH_SAMPLES, SCARF_RADIAL_SEGS, 4.5, false);
      const mesh = new THREE.Mesh(geo, this.scarfMat);
      mesh.name = name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      addWoolFuzzShells(mesh, SCARF_FUZZ_OPTS);
      this.worldEffects.add(mesh);

      return {
        nodes,
        prev,
        smooth,
        geo,
        mesh,
        segLen,
        widthStart,
        widthEnd,
        phaseOffset,
        liftBias,
        sideBias,
      };
    };

    // Upper longer billowing tail + lower playful fluttering tail (plush chunky knitted ribbons!)
    this.scarfChains.push(
      buildScarfChain('StitchScarfUpper', SCARF_SEG_LEN_A, 0.098, 0.155, 0.0, 2.0, -0.35),
      buildScarfChain('StitchScarfLower', SCARF_SEG_LEN_B, 0.082, 0.122, 2.1, -1.2, 0.45),
    );

    // 4 chunky knitted yarn-fringe tassels (2 per scarf tail tip)
    const tasselGeo = new THREE.CapsuleGeometry(0.015, 0.062, 4, 8);
    tasselGeo.translate(0, -0.034, 0);
    for (let t = 0; t < 4; t++) {
      const tassel = new THREE.Mesh(tasselGeo, t % 2 === 0 ? this.scarfMat : this.trimMat);
      tassel.castShadow = true;
      tassel.frustumCulled = false;
      this.scarfTassels.push(tassel);
      this.worldEffects.add(tassel);
    }

    // =========================================================================
    // 7. THICK FUZZY TWISTED TRAILING RED YARN CORD (22 nodes + golden backlit fuzz!)
    // =========================================================================
    for (let i = 0; i < TRAIL_NODES; i++) {
      this.trailNodes.push(new THREE.Vector3(0, 0.2, -i * TRAIL_SEG_LEN));
      this.trailPrev.push(new THREE.Vector3(0, 0.2, -i * TRAIL_SEG_LEN));
    }

    this.trailGeo = createDynamicTubeGeometry(TRAIL_NODES, TRAIL_RADIAL_SEGS, 12.0, true);
    this.trailMesh = new THREE.Mesh(this.trailGeo, this.trailMat);
    this.trailMesh.name = 'StitchTrailingYarnCord';
    this.trailMesh.castShadow = true;
    this.trailMesh.receiveShadow = true;
    this.trailMesh.frustumCulled = false;
    addWoolFuzzShells(this.trailMesh, CORD_FUZZ_OPTS);
    this.worldEffects.add(this.trailMesh);

    // =========================================================================
    // 8. FINALE ASCENDING UNRAVEL YARN STRAND
    // =========================================================================
    this.unravelGroup = new THREE.Group();
    this.unravelGroup.visible = false;
    this.root.add(this.unravelGroup);

    const spiralPts: THREE.Vector3[] = [];
    const spiralSteps = 72;
    for (let i = 0; i <= spiralSteps; i++) {
      const f = i / spiralSteps;
      const angle = f * Math.PI * 10.0;
      const radius = THREE.MathUtils.lerp(0.28, 0.95, Math.pow(f, 1.3)) * (1.0 - f * 0.25);
      const y = f * 14.0;
      spiralPts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
    const spiralGeo = new THREE.TubeGeometry(spiralCurve, 96, 0.034, 8, false);
    this.unravelSpiralMesh = new THREE.Mesh(spiralGeo, this.unravelStrandMat);
    this.unravelGroup.add(this.unravelSpiralMesh);

    const haloGeo = new THREE.TorusGeometry(0.34, 0.026, 10, 28);
    this.unravelHaloMesh = new THREE.Mesh(haloGeo, this.unravelStrandMat);
    this.unravelHaloMesh.rotation.x = Math.PI * 0.5;
    this.unravelGroup.add(this.unravelHaloMesh);

    if (parentScene) {
      parentScene.add(this.root);
      parentScene.add(this.worldEffects);
    }
  }

  /** World position of Stitch's right stitching hand (for MechanicsManager glowing thread). */
  getStitchHandWorldPosition(out = new THREE.Vector3()): THREE.Vector3 {
    this.root.updateMatrixWorld(true);
    return this.rig.stitchHandAnchor.getWorldPosition(out);
  }

  /** World position of Stitch's waist/chest center. */
  getChestWorldPosition(out = new THREE.Vector3()): THREE.Vector3 {
    this.root.updateMatrixWorld(true);
    return out.set(this.root.position.x, this.root.position.y + 0.72, this.root.position.z);
  }

  /** Blink control: 0 = wide open glossy glass-bead eyes, 1 = gently closed knitted eyelids. */
  setBlink(amount: number): void {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    const angle = THREE.MathUtils.lerp(-Math.PI * 0.62, 0.05, t);
    this.leftEyelid.rotation.x = angle;
    this.rightEyelid.rotation.x = angle;
  }

  /** Soft glowing crimson ember on Stitch's weaving mitten during stitching & finale. */
  setStitchGlow(intensity: number): void {
    const clamped = THREE.MathUtils.clamp(intensity, 0, 1.5);
    this.glowMat.opacity = clamped * 0.58;
    const s = 0.65 + clamped * 0.55;
    this.stitchGlowMesh.scale.setScalar(s);
    this.stitchGlowMesh.visible = clamped > 0.02;
  }

  /**
   * Finale Unraveling Visual State (t: 0..1).
   * Gradually unravels Stitch from boots upward into a luminous ascending crimson yarn strand!
   */
  setUnravelProgress(t: number): void {
    const p = THREE.MathUtils.clamp(t, 0, 1);
    this.unravelProgress = p;

    const partFade = (start: number, end: number): number => {
      return 1.0 - THREE.MathUtils.smoothstep(p, start, end);
    };

    const legScale = partFade(0.0, 0.32);
    const torsoScale = partFade(0.2, 0.66);
    const armScale = partFade(0.32, 0.74);
    const scarfScale = partFade(0.38, 0.8);
    const headScale = partFade(0.58, 0.96);

    const applyPartScale = (obj: THREE.Object3D, s: number) => {
      obj.visible = s > 0.02;
      if (obj.visible) {
        obj.scale.setScalar(Math.max(0.01, s));
      }
    };

    applyPartScale(this.rig.leftLeg, legScale);
    applyPartScale(this.rig.rightLeg, legScale);
    applyPartScale(this.torsoGroupMesh, torsoScale);
    applyPartScale(this.rig.leftArm, armScale);
    applyPartScale(this.rig.rightArm, armScale);
    applyPartScale(this.collarMesh, scarfScale);
    applyPartScale(this.headGroupMesh, headScale);

    for (let c = 0; c < this.scarfChains.length; c++) {
      this.scarfChains[c].mesh.visible = scarfScale > 0.05;
    }
    for (let i = 0; i < this.scarfTassels.length; i++) {
      this.scarfTassels[i].visible = scarfScale > 0.05;
    }
    this.trailMesh.visible = p < 0.88;

    const showUnravel = p > 0.015;
    this.unravelGroup.visible = showUnravel;
    if (showUnravel) {
      const unravelHeight = p * 1.45;
      this.unravelHaloMesh.position.y = unravelHeight;
      const haloScale = Math.sin(Math.min(1, p / 0.95) * Math.PI) * 1.15;
      this.unravelHaloMesh.scale.setScalar(Math.max(0.05, haloScale));
      this.unravelHaloMesh.rotation.z = p * Math.PI * 6;

      this.unravelSpiralMesh.position.y = unravelHeight * 0.65;
      const riseScale = THREE.MathUtils.smoothstep(p, 0.01, 0.85);
      this.unravelSpiralMesh.scale.set(
        0.55 + riseScale * 0.65,
        Math.max(0.08, riseScale * 1.25),
        0.55 + riseScale * 0.65,
      );
      this.unravelSpiralMesh.rotation.y = p * Math.PI * 5.2;
      this.unravelStrandMat.emissiveIntensity = 1.2 + Math.sin(p * Math.PI) * 1.4;
      this.unravelStrandMat.opacity = p > 0.96 ? (1.0 - p) * 25.0 : 0.95;
    }
  }

  getUnravelProgress(): number {
    return this.unravelProgress;
  }

  /**
   * Snaps both billowing scarf tails and the foreground S-curved trailing red yarn cord
   * cleanly to Stitch's current world pose (call on spawn/teleport).
   */
  resetSimulation(terrain?: TerrainQuery | null): void {
    this.root.updateMatrixWorld(true);
    const scarfStart = this.rig.scarfAttach.getWorldPosition(_tmpV0);
    const trailStart = this.rig.tailThreadAttach.getWorldPosition(_tmpV1);

    const yaw = this.root.rotation.y;
    // Back direction (-local Z) & Left/Right directions in world space
    const backX = -Math.sin(yaw);
    const backZ = -Math.cos(yaw);
    const leftX = Math.cos(yaw);
    const leftZ = -Math.sin(yaw);

    // Ridge breeze direction: sweeps heroically to the right-back (+X, +Z) so split scarf silhouettes cleanly!
    const scarfDirX = backX * 0.42 - leftX * 0.90;
    const scarfDirZ = backZ * 0.42 - leftZ * 0.90;

    for (let c = 0; c < this.scarfChains.length; c++) {
      const chain = this.scarfChains[c];
      for (let i = 0; i < SCARF_NODES; i++) {
        const f = i / (SCARF_NODES - 1);
        const sWaveY =
          c === 0
            ? Math.sin(f * Math.PI * 1.9) * 0.16 + f * 0.18
            : Math.sin(f * Math.PI * 1.6 + 1.4) * 0.11 - f * 0.14;
        const sWaveLat = Math.cos(f * Math.PI * 1.7 + chain.phaseOffset) * 0.11 * f;
        const wx = scarfStart.x + (scarfDirX + backX * sWaveLat) * i * chain.segLen;
        const wz = scarfStart.z + (scarfDirZ + backZ * sWaveLat) * i * chain.segLen;
        let wy = scarfStart.y + sWaveY;
        if (terrain) {
          wy = Math.max(wy, terrain.getHeightAt(wx, wz) + 0.14);
        }
        chain.nodes[i].set(wx, wy, wz);
        chain.prev[i].copy(chain.nodes[i]);
      }
    }

    // Lay trailing thick red yarn cord in an organic sweeping S-curve across the foreground mossy ridge!
    for (let i = 0; i < TRAIL_NODES; i++) {
      const f = i / (TRAIL_NODES - 1);
      const dist = i * TRAIL_SEG_LEN;
      const sCurve = Math.sin(f * Math.PI * 1.85) * 0.48 + f * 1.95;
      const wx = trailStart.x + backX * dist * 0.55 + leftX * sCurve;
      const wz = trailStart.z + backZ * dist * 0.55 + leftZ * sCurve;
      const wy = terrain
        ? terrain.getHeightAt(wx, wz) + 0.055 + (1 - Math.min(1, f * 4)) * 0.12
        : trailStart.y - Math.min(0.22, f * 0.45);
      this.trailNodes[i].set(wx, wy, wz);
      this.trailPrev[i].copy(this.trailNodes[i]);
    }

    // If called without terrain (e.g. during teleport), re-snap cleanly on the very first physics frame with terrain
    this.simInitialized = Boolean(terrain);
    this.rebuildAllScarfMeshes(terrain);
    this.rebuildTrailMesh();
  }

  /**
   * Advances Verlet physics for the dual billowing knitted scarf tails & thick fuzzy
   * trailing red yarn cord. Call once per frame after Stitch's root & animation update.
   */
  updatePhysics(
    dt: number,
    playerVelocity: THREE.Vector3,
    terrain?: TerrainQuery | null,
  ): void {
    if (this.root.parent && this.worldEffects.parent !== this.root.parent) {
      this.root.parent.add(this.worldEffects);
    }

    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
    this.simTime += safeDt;

    this.root.updateMatrixWorld(true);
    if (!this.simInitialized) {
      this.resetSimulation(terrain);
      return;
    }

    const scarfAnchor = this.rig.scarfAttach.getWorldPosition(_tmpV0);
    const trailAnchor = this.rig.tailThreadAttach.getWorldPosition(_tmpV1);

    if (scarfAnchor.distanceToSquared(this.scarfChains[0].nodes[0]) > 36) {
      this.resetSimulation(terrain);
      return;
    }

    _tmpTorsoCenter.set(this.root.position.x, this.root.position.y + 0.62, this.root.position.z);

    // Steady golden-hour mountain ridge breeze billowing Stitch's split scarf heroically to the right-back!
    const yaw = this.root.rotation.y;
    const backX = -Math.sin(yaw);
    const backZ = -Math.cos(yaw);
    const leftX = Math.cos(yaw);
    const leftZ = -Math.sin(yaw);

    const speed = playerVelocity.length();
    const idleMix = 1.0 - THREE.MathUtils.clamp(speed / 3.5, 0, 1);
    const dirX = backX * (0.45 + 0.55 * (1 - idleMix)) - leftX * 0.92 * idleMix;
    const dirZ = backZ * (0.45 + 0.55 * (1 - idleMix)) - leftZ * 0.92 * idleMix;

    const breezeX = dirX * 5.2 + Math.sin(this.simTime * 1.75) * 1.9;
    const breezeZ = dirZ * 5.2 + Math.cos(this.simTime * 1.35) * 1.7;

    const subSteps = 2;
    const subDt = safeDt / subSteps;
    const subDtSq = subDt * subDt;

    for (let step = 0; step < subSteps; step++) {
      // --- Dual Billowing Split Scarf Chains ---
      for (let c = 0; c < this.scarfChains.length; c++) {
        const chain = this.scarfChains[c];
        chain.nodes[0].copy(scarfAnchor);
        chain.prev[0].copy(scarfAnchor);

        for (let i = 1; i < SCARF_NODES; i++) {
          const cur = chain.nodes[i];
          const prev = chain.prev[i];
          const t = i / (SCARF_NODES - 1);

          const drag = 0.915 - t * 0.02;
          const vx = (cur.x - prev.x) * drag;
          const vy = (cur.y - prev.y) * drag;
          const vz = (cur.z - prev.z) * drag;
          prev.copy(cur);

          const wave = Math.sin(this.simTime * 4.4 - i * 0.72 + chain.phaseOffset);
          const waveVert = Math.cos(this.simTime * 3.8 - i * 0.68 + chain.phaseOffset);
          const flutter = (2.8 + speed * 0.45) * Math.pow(t, 0.8);
          const sidePush = chain.sideBias * (1.2 + t * 1.4);

          const ax =
            breezeX * (0.62 + t * 0.75) +
            leftX * sidePush +
            wave * flutter * 0.9 -
            playerVelocity.x * 0.55;
          const ay =
            -4.4 +
            chain.liftBias * (0.75 + t * 0.7) +
            Math.min(4.2, speed * 0.48) * t +
            waveVert * (3.6 + speed * 0.35) * t;
          const az =
            breezeZ * (0.62 + t * 0.75) +
            leftZ * sidePush +
            Math.cos(this.simTime * 4.1 - i * 0.62 + chain.phaseOffset) * flutter * 0.75 -
            playerVelocity.z * 0.55;

          cur.x += vx + ax * subDtSq;
          cur.y += vy + ay * subDtSq;
          cur.z += vz + az * subDtSq;
        }

        // Distance, gentle wool flexibility & collision constraints
        for (let iter = 0; iter < 5; iter++) {
          chain.nodes[0].copy(scarfAnchor);
          for (let i = 1; i < SCARF_NODES; i++) {
            const a = chain.nodes[i - 1];
            const b = chain.nodes[i];
            _tmpDelta.subVectors(b, a);
            const dist = _tmpDelta.length();
            if (dist > 1e-5) {
              const diff = (dist - chain.segLen) / dist;
              if (i === 1) {
                b.addScaledVector(_tmpDelta, -diff);
              } else {
                a.addScaledVector(_tmpDelta, diff * 0.38);
                b.addScaledVector(_tmpDelta, -diff * 0.62);
              }
            }

            // Gentle smoothing keeps organic S-waves supple instead of straightening into a stick
            if (i < SCARF_NODES - 1) {
              const nextN = chain.nodes[i + 1];
              b.x += ((a.x + nextN.x) * 0.5 - b.x) * 0.045;
              b.y += ((a.y + nextN.y) * 0.5 - b.y) * 0.045;
              b.z += ((a.z + nextN.z) * 0.5 - b.z) * 0.045;
            }

            // Keep scarf outside Stitch's torso plush sphere
            _tmpDelta.subVectors(b, _tmpTorsoCenter);
            const bodyDist = _tmpDelta.length();
            const minBodyR = 0.295;
            if (bodyDist < minBodyR && bodyDist > 1e-4) {
              b.addScaledVector(_tmpDelta, (minBodyR - bodyDist) / bodyDist);
            }

            // Smooth ground clearance (>= terrainY + 0.14)
            if (terrain) {
              const minY = terrain.getHeightAt(b.x, b.z) + 0.14;
              if (b.y < minY) b.y = minY;
            }
          }
        }
      }

      // --- 22-node Thick Trailing Loose Red Yarn Cord (rests organically on mossy ground) ---
      this.trailNodes[0].copy(trailAnchor);
      this.trailPrev[0].copy(trailAnchor);

      for (let i = 1; i < TRAIL_NODES; i++) {
        const cur = this.trailNodes[i];
        const prev = this.trailPrev[i];
        const t = i / (TRAIL_NODES - 1);

        // Ground friction slows cord softly when resting on wool moss
        const groundY = terrain ? terrain.getHeightAt(cur.x, cur.z) + 0.055 : 0;
        const onGround = cur.y <= groundY + 0.04;
        const drag = onGround ? 0.78 : 0.91;

        const vx = (cur.x - prev.x) * drag;
        const vy = (cur.y - prev.y) * drag;
        const vz = (cur.z - prev.z) * drag;
        prev.copy(cur);

        const breezeAmp = onGround ? 0.25 : 1.0;
        const swirl = Math.sin(this.simTime * 3.2 - i * 0.42);
        const ax = swirl * 0.65 * breezeAmp * t;
        const ay = -11.5;
        const az = Math.cos(this.simTime * 2.8 - i * 0.45) * 0.65 * breezeAmp * t;

        cur.x += vx + ax * subDtSq;
        cur.y += vy + ay * subDtSq;
        cur.z += vz + az * subDtSq;
      }

      for (let iter = 0; iter < 5; iter++) {
        this.trailNodes[0].copy(trailAnchor);
        for (let i = 1; i < TRAIL_NODES; i++) {
          const a = this.trailNodes[i - 1];
          const b = this.trailNodes[i];
          _tmpDelta.subVectors(b, a);
          const dist = _tmpDelta.length();
          if (dist > 1e-5) {
            const diff = (dist - TRAIL_SEG_LEN) / dist;
            if (i === 1) {
              b.addScaledVector(_tmpDelta, -diff);
            } else {
              a.addScaledVector(_tmpDelta, diff * 0.35);
              b.addScaledVector(_tmpDelta, -diff * 0.65);
            }
          }
          if (terrain) {
            const minY = terrain.getHeightAt(b.x, b.z) + 0.055;
            if (b.y < minY) b.y = minY;
          }
        }
      }
    }

    if (this.unravelGroup.visible) {
      this.unravelSpiralMesh.rotation.y += safeDt * 1.1;
    }

    this.rebuildAllScarfMeshes(terrain);
    this.rebuildTrailMesh();
  }

  private rebuildAllScarfMeshes(terrain?: TerrainQuery | null): void {
    let tasselIdx = 0;
    for (let c = 0; c < this.scarfChains.length; c++) {
      const chain = this.scarfChains[c];
      this.rebuildScarfChainMesh(chain, tasselIdx, c, terrain);
      tasselIdx += 2;
    }
  }

  private rebuildScarfChainMesh(
    chain: ScarfChain,
    tasselOffset: number,
    chainIdx: number,
    terrain?: TerrainQuery | null,
  ): void {
    // Evaluate smooth 24-sample Catmull-Rom curve from the 12 Verlet nodes,
    // layered with supple billowing vertical + lateral cloth S-waves!
    const maxSeg = SCARF_NODES - 1;
    const isUpper = chainIdx === 0;
    for (let s = 0; s < SCARF_MESH_SAMPLES; s++) {
      const frac = s / (SCARF_MESH_SAMPLES - 1);
      const f = frac * maxSeg;
      const i1 = Math.min(maxSeg - 1, Math.floor(f));
      const t = f - i1;
      const i0 = Math.max(0, i1 - 1);
      const i2 = Math.min(maxSeg, i1 + 1);
      const i3 = Math.min(maxSeg, i1 + 2);

      const p0 = chain.nodes[i0];
      const p1 = chain.nodes[i1];
      const p2 = chain.nodes[i2];
      const p3 = chain.nodes[i3];

      const t2 = t * t;
      const t3 = t2 * t;
      const out = chain.smooth[s];
      out.x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      out.y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      out.z =
        0.5 *
        (2 * p1.z +
          (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);

      // Supple traveling S-wave billow (0 at neck collar, lush wave along flowing ribbon!)
      const env = Math.sin(Math.min(1, frac * 1.15) * Math.PI * 0.5) * frac;
      const sWaveY =
        Math.sin(frac * Math.PI * 2.15 - this.simTime * 3.4 + chain.phaseOffset) * 0.145 * env +
        (isUpper ? Math.sin(frac * Math.PI) * 0.12 : -Math.sin(frac * Math.PI * 0.9) * 0.08);
      const sWaveZ =
        Math.cos(frac * Math.PI * 1.85 - this.simTime * 2.8 + chain.phaseOffset) * 0.11 * env;
      out.y += sWaveY;
      out.z += sWaveZ;
      if (terrain) {
        const minY = terrain.getHeightAt(out.x, out.z) + 0.12;
        if (out.y < minY) out.y = minY;
      }
    }

    const posAttr = chain.geo.attributes.position as THREE.BufferAttribute;
    const normAttr = chain.geo.attributes.normal as THREE.BufferAttribute;
    const ringVerts = SCARF_RADIAL_SEGS + 1;

    let lastSideX = 1;
    let lastSideY = 0;
    let lastSideZ = 0;

    for (let i = 0; i < SCARF_MESH_SAMPLES; i++) {
      const node = chain.smooth[i];
      if (i === 0) {
        _tmpTan.subVectors(chain.smooth[1], node);
      } else if (i === SCARF_MESH_SAMPLES - 1) {
        _tmpTan.subVectors(node, chain.smooth[i - 1]);
      } else {
        _tmpTan.subVectors(chain.smooth[i + 1], chain.smooth[i - 1]);
      }
      if (_tmpTan.lengthSq() < 1e-7) _tmpTan.set(0, 0, -1);
      else _tmpTan.normalize();

      _tmpSide.crossVectors(_tmpTan, _tmpUp);
      if (_tmpSide.lengthSq() < 1e-4) {
        _tmpSide.set(lastSideX, lastSideY, lastSideZ);
      } else {
        _tmpSide.normalize();
        lastSideX = _tmpSide.x;
        lastSideY = _tmpSide.y;
        lastSideZ = _tmpSide.z;
      }
      _tmpNorm.crossVectors(_tmpSide, _tmpTan).normalize();

      const frac = i / (SCARF_MESH_SAMPLES - 1);
      // Roll the ribbon face organically (~55°..85° tilted toward vertical!) so the broad
      // plush knitted scarf face & scalloped yarn edges read unmistakably from behind AND side views!
      const rollAngle =
        (isUpper ? 1.15 : 0.95) +
        Math.sin(frac * Math.PI * 1.7 - this.simTime * 2.3 + chain.phaseOffset) * 0.42;
      const cosR = Math.cos(rollAngle);
      const sinR = Math.sin(rollAngle);
      const bx = _tmpSide.x * cosR + _tmpNorm.x * sinR;
      const by = _tmpSide.y * cosR + _tmpNorm.y * sinR;
      const bz = _tmpSide.z * cosR + _tmpNorm.z * sinR;
      const nxAxis = -_tmpSide.x * sinR + _tmpNorm.x * cosR;
      const nyAxis = -_tmpSide.y * sinR + _tmpNorm.y * cosR;
      const nzAxis = -_tmpSide.z * sinR + _tmpNorm.z * cosR;

      // Chunky hand-knitted scalloped stitch ribbon profile
      const scallop = 1.0 + Math.sin(frac * Math.PI * 13.0) * 0.16;
      const tipRound = frac > 0.88 ? THREE.MathUtils.lerp(1.0, 0.74, (frac - 0.88) / 0.12) : 1.0;
      const halfWidth =
        THREE.MathUtils.lerp(chain.widthStart, chain.widthEnd, Math.pow(frac, 0.72)) *
        scallop *
        tipRound;
      const halfThick = THREE.MathUtils.lerp(0.036, 0.028, frac);

      for (let j = 0; j <= SCARF_RADIAL_SEGS; j++) {
        const theta = (j / SCARF_RADIAL_SEGS) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const ox = bx * (cosT * halfWidth) + nxAxis * (sinT * halfThick);
        const oy = by * (cosT * halfWidth) + nyAxis * (sinT * halfThick);
        const oz = bz * (cosT * halfWidth) + nzAxis * (sinT * halfThick);

        const idx = i * ringVerts + j;
        posAttr.setXYZ(idx, node.x + ox, node.y + oy, node.z + oz);

        const nx = bx * cosT + nxAxis * sinT;
        const ny = by * cosT + nyAxis * sinT;
        const nz = bz * cosT + nzAxis * sinT;
        const nl = Math.hypot(nx, ny, nz) || 1;
        normAttr.setXYZ(idx, nx / nl, ny / nl, nz / nl);
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;

    // Position 2 chunky tassels along the rolled tip edge
    const tip = chain.smooth[SCARF_MESH_SAMPLES - 1];
    const prevTip = chain.smooth[SCARF_MESH_SAMPLES - 2];
    _tmpTan.subVectors(tip, prevTip).normalize();
    _tmpSide.set(lastSideX, lastSideY, lastSideZ).normalize();
    _tmpNorm.crossVectors(_tmpSide, _tmpTan).normalize();

    const tipRoll = (isUpper ? 1.15 : 0.95) + Math.sin(Math.PI * 1.7 - this.simTime * 2.3 + chain.phaseOffset) * 0.42;
    const tipEdgeX = _tmpSide.x * Math.cos(tipRoll) + _tmpNorm.x * Math.sin(tipRoll);
    const tipEdgeY = _tmpSide.y * Math.cos(tipRoll) + _tmpNorm.y * Math.sin(tipRoll);
    const tipEdgeZ = _tmpSide.z * Math.cos(tipRoll) + _tmpNorm.z * Math.sin(tipRoll);

    _tmpV2.copy(_tmpTan).add(new THREE.Vector3(0, -0.22, 0)).normalize();
    _tmpQ.setFromUnitVectors(new THREE.Vector3(0, -1, 0), _tmpV2);

    for (let k = 0; k < 2; k++) {
      const tassel = this.scarfTassels[tasselOffset + k];
      if (!tassel) continue;
      const sideSign = k === 0 ? -0.52 : 0.52;
      const off = sideSign * chain.widthEnd * 0.65;
      tassel.position.set(tip.x + tipEdgeX * off, tip.y + tipEdgeY * off, tip.z + tipEdgeZ * off);
      tassel.quaternion.copy(_tmpQ);
      tassel.rotateZ(Math.sin(this.simTime * 5.2 + (tasselOffset + k) * 1.4) * 0.14);
    }
  }

  private rebuildTrailMesh(): void {
    const posAttr = this.trailGeo.attributes.position as THREE.BufferAttribute;
    const normAttr = this.trailGeo.attributes.normal as THREE.BufferAttribute;
    const ringVerts = TRAIL_RADIAL_SEGS + 1;

    for (let i = 0; i < TRAIL_NODES; i++) {
      const node = this.trailNodes[i];
      if (i === 0) {
        _tmpTan.subVectors(this.trailNodes[1], node);
      } else if (i === TRAIL_NODES - 1) {
        _tmpTan.subVectors(node, this.trailNodes[i - 1]);
      } else {
        _tmpTan.subVectors(this.trailNodes[i + 1], this.trailNodes[i - 1]);
      }
      if (_tmpTan.lengthSq() < 1e-7) _tmpTan.set(0, 0, -1);
      else _tmpTan.normalize();

      _tmpSide.crossVectors(_tmpTan, _tmpUp);
      if (_tmpSide.lengthSq() < 1e-4) _tmpSide.set(1, 0, 0);
      else _tmpSide.normalize();
      _tmpNorm.crossVectors(_tmpSide, _tmpTan).normalize();

      const frac = i / (TRAIL_NODES - 1);
      // Chunky twisted wool yarn cord (clearly visible foreground thread like the reference!)
      const plyWave = 1.0 + Math.sin(i * 1.9) * 0.08;
      const radius = THREE.MathUtils.lerp(0.036, 0.018, Math.pow(frac, 1.1)) * plyWave;

      for (let j = 0; j <= TRAIL_RADIAL_SEGS; j++) {
        const theta = (j / TRAIL_RADIAL_SEGS) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const nx = _tmpSide.x * cosT + _tmpNorm.x * sinT;
        const ny = _tmpSide.y * cosT + _tmpNorm.y * sinT;
        const nz = _tmpSide.z * cosT + _tmpNorm.z * sinT;

        const idx = i * ringVerts + j;
        posAttr.setXYZ(idx, node.x + nx * radius, node.y + ny * radius, node.z + nz * radius);
        normAttr.setXYZ(idx, nx, ny, nz);
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  }

  dispose(): void {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();

    const collectDispose = (rootObj: THREE.Object3D) => {
      rootObj.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry && !disposedGeos.has(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          }
        }
      });
    };

    collectDispose(this.root);
    collectDispose(this.worldEffects);

    this.worldEffects.removeFromParent();
    this.root.removeFromParent();
  }
}
