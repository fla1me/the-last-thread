import * as THREE from 'three';
import {
  PRESET_CONFIGS,
  type BiomeId,
  type CollectibleSkein,
  type ColorWaveState,
  type GraphicsPreset,
  type GrapplePoint,
  type StitchableObject,
  type UnravelPuzzle,
  type VillagerNPC,
  type WorldCollider,
} from '../types';
import type { TextileTextureLibrary } from '../materials/TextileTextures';
import { Terrain, WATER_LEVEL_COAST, WATER_LEVEL_VALLEY } from './Terrain';
import {
  buildCollectibleSkeinMesh,
  buildColorShrine,
  buildCrochetedFern,
  buildCrochetLantern,
  buildForegroundFramingBough,
  buildGrappleAnchorMesh,
  buildGrappleHookStand,
  buildGreatTreeOfThreads,
  buildInstancedSpruceForest,
  buildKnittedCottage,
  buildKnittedMushroom,
  buildMossCushion,
  buildSkyElements,
  buildValleyMistRibbon,
  buildVillagerNPC,
  buildWelcomeArch,
  buildWoolFlower,
  buildWoolGrassField,
  buildWoolTree,
  buildWoolWaterfallSplash,
  buildWoundYarnRock,
  buildWovenPathRunner,
  buildYarnStreamRibbon,
  buildYarnWaterfall,
  createTextilePalette,
  seededRand,
  type BloomFlowerHandle,
  type BuiltGreatTree,
  type ExcludeCircle,
  type PinePlacement,
  type TextilePalette,
} from './BiomeProps';

export interface BuiltWorld {
  root: THREE.Group;
  terrain: Terrain;
  palette: TextilePalette;
  colliders: WorldCollider[];
  stitchables: StitchableObject[];
  grapplePoints: GrapplePoint[];
  unravelPuzzles: UnravelPuzzle[];
  skeins: CollectibleSkein[];
  villagers: VillagerNPC[];
  greatTree: BuiltGreatTree;
  greatTreePosition: THREE.Vector3;
  finaleAltarPosition: THREE.Vector3;
  spawnPosition: THREE.Vector3;
  waterfallPosition: THREE.Vector3;
  epilogueVillagerPosition: THREE.Vector3;
  update: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    colorWaveState: ColorWaveState,
    graphicsPreset: GraphicsPreset,
    microfiberDensity?: number
  ) => void;
}

interface BridgeBuildSpec {
  id: string;
  label: string;
  biome: BiomeId;
  start: THREE.Vector3;
  end: THREE.Vector3;
  width: number;
  archLift: number;
  plankCount: number;
  radius?: number;
  showGuideCables?: boolean;
}

interface StairsBuildSpec {
  id: string;
  label: string;
  biome: BiomeId;
  start: THREE.Vector3;
  end: THREE.Vector3;
  width: number;
  stepCount: number;
  radius?: number;
}

interface UnravelBuildSpec {
  id: string;
  label: string;
  biome: BiomeId;
  position: THREE.Vector3;
  yaw: number;
  width: number;
  height: number;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function addSolidCollider(
  colliders: WorldCollider[],
  center: THREE.Vector3,
  halfExtents: THREE.Vector3,
  options: Partial<WorldCollider> = {}
): WorldCollider {
  const box = new THREE.Box3(
    new THREE.Vector3(center.x - halfExtents.x, center.y - halfExtents.y, center.z - halfExtents.z),
    new THREE.Vector3(center.x + halfExtents.x, center.y + halfExtents.y, center.z + halfExtents.z)
  );
  const col: WorldCollider = {
    box,
    active: options.active ?? true,
    id: options.id,
    climbable: options.climbable ?? false,
    walkable: options.walkable ?? false,
    surface: options.surface ?? 'wool',
  };
  colliders.push(col);
  return col;
}

/** Builds a progressive 0->1 stitchable sagging rope-and-plank suspension bridge */
function createStitchableBridge(
  parent: THREE.Group,
  palette: TextilePalette,
  colliders: WorldCollider[],
  spec: BridgeBuildSpec
): StitchableObject {
  const group = new THREE.Group();
  group.name = `Bridge_${spec.id}`;
  parent.add(group);

  const dir = spec.end.clone().sub(spec.start);
  const length = dir.length();
  const flatDir = new THREE.Vector3(dir.x, 0, dir.z).normalize();
  const yaw = Math.atan2(flatDir.x, flatDir.z);
  const right = new THREE.Vector3(flatDir.z, 0, -flatDir.x).normalize();

  for (let endIdx = 0; endIdx < 2; endIdx++) {
    const endPt = endIdx === 0 ? spec.start : spec.end;
    const inward = endIdx === 0 ? 1 : -1;

    const abutment = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.8, 2.6, 1.5),
      palette.cliffCable
    );
    abutment.position.copy(endPt).addScaledVector(flatDir, -inward * 0.45);
    abutment.position.y -= 1.18;
    abutment.rotation.y = yaw;
    abutment.receiveShadow = true;
    abutment.castShadow = true;
    group.add(abutment);

    const threshold = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.15, 0.28, 0.95),
      palette.bridgePlank
    );
    threshold.position.copy(endPt).addScaledVector(flatDir, -inward * 0.15);
    threshold.rotation.y = yaw;
    threshold.receiveShadow = true;
    group.add(threshold);

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 2.7, 10),
        palette.barkVillage
      );
      post.position.copy(endPt).addScaledVector(right, side * (spec.width * 0.5 + 0.16));
      post.position.y += 0.28;
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);

      const capBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14),
        palette.goldButton
      );
      capBtn.position.copy(post.position);
      capBtn.position.y += 1.38;
      group.add(capBtn);

      if (!spec.showGuideCables) {
        const stubCurve = new THREE.CatmullRomCurve3([
          post.position.clone().add(new THREE.Vector3(0, 0.85, 0)),
          post.position
            .clone()
            .addScaledVector(flatDir, inward * 0.8)
            .add(new THREE.Vector3(0, 0.45, 0)),
          post.position
            .clone()
            .addScaledVector(flatDir, inward * 1.2)
            .add(new THREE.Vector3(0, -0.3, 0)),
        ]);
        const stub = new THREE.Mesh(
          new THREE.TubeGeometry(stubCurve, 8, 0.06, 6, false),
          palette.bridgeRope
        );
        group.add(stub);
      }
    }
  }

  // Graceful always-visible sagging suspension guide cables (iconic canyon silhouette on Menu!)
  if (spec.showGuideCables) {
    for (const side of [-1, 1]) {
      const guidePts: THREE.Vector3[] = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const p = spec.start.clone().lerp(spec.end, t);
        p.addScaledVector(right, side * (spec.width * 0.5 + 0.15));
        p.y += 1.25 + Math.sin(t * Math.PI) * (spec.archLift * 1.08);
        guidePts.push(p);
      }
      const guideRope = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(guidePts), 30, 0.08, 8, false),
        palette.bridgeRopeNatural
      );
      guideRope.castShadow = true;
      group.add(guideRope);
    }
  }

  const planks: THREE.Mesh[] = [];
  const balusters: THREE.Mesh[] = [];
  const plankDepth = (length / spec.plankCount) * 0.82;
  const anchorPoints: THREE.Vector3[] = [];
  const bridgeColliders: WorldCollider[] = [];

  for (let i = 0; i < spec.plankCount; i++) {
    const t = (i + 0.5) / spec.plankCount;
    const p = spec.start.clone().lerp(spec.end, t);
    p.y += Math.sin(t * Math.PI) * spec.archLift;

    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, 0.24, plankDepth),
      palette.bridgePlank
    );
    plank.position.copy(p);
    plank.rotation.y = yaw;
    plank.castShadow = true;
    plank.receiveShadow = true;

    const isStarter = Boolean(spec.showGuideCables && (i === 0 || i === spec.plankCount - 1));
    plank.userData.isStarter = isStarter;
    plank.scale.setScalar(isStarter ? 1 : 0.001);
    plank.visible = isStarter;
    group.add(plank);
    planks.push(plank);

    if (i % 2 === 0) {
      const railH = 1.22;
      for (const side of [-1, 1]) {
        const bal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.048, 0.048, railH, 7),
          palette.bridgeRopeNatural
        );
        bal.position.copy(p).addScaledVector(right, side * (spec.width * 0.5 + 0.14));
        bal.position.y += railH * 0.5;
        bal.visible = isStarter;
        bal.scale.setScalar(isStarter ? 1 : 0.001);
        bal.userData.isStarter = isStarter;
        group.add(bal);
        balusters.push(bal);
      }
    }

    if (i % 2 === 0 || i === spec.plankCount - 1) {
      anchorPoints.push(p.clone().add(new THREE.Vector3(0, 0.35, 0)));
    }
  }

  const ropeMeshes: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    for (const hOff of [1.24, 0.62]) {
      const rPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const p = spec.start.clone().lerp(spec.end, t);
        p.addScaledVector(right, side * (spec.width * 0.5 + 0.14));
        p.y += hOff + Math.sin(t * Math.PI) * spec.archLift;
        rPts.push(p);
      }
      const rope = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 30, hOff > 1.0 ? 0.095 : 0.055, 8, false),
        hOff > 1.0 ? palette.bridgeRope : palette.whipStitch
      );
      rope.castShadow = true;
      rope.visible = false;
      rope.scale.setScalar(0.001);
      group.add(rope);
      ropeMeshes.push(rope);
    }
  }

  const colSegs = 7;
  for (let c = 0; c < colSegs; c++) {
    const t0 = c / colSegs;
    const t1 = (c + 1) / colSegs;
    const tm = (t0 + t1) * 0.5;
    const p0 = spec.start.clone().lerp(spec.end, t0);
    const p1 = spec.start.clone().lerp(spec.end, t1);
    const pm = spec.start.clone().lerp(spec.end, tm);
    pm.y += Math.sin(tm * Math.PI) * spec.archLift;

    const minX = Math.min(p0.x, p1.x) - spec.width * 0.58;
    const maxX = Math.max(p0.x, p1.x) + spec.width * 0.58;
    const minZ = Math.min(p0.z, p1.z) - spec.width * 0.58;
    const maxZ = Math.max(p0.z, p1.z) + spec.width * 0.58;

    const box = new THREE.Box3(
      new THREE.Vector3(minX, pm.y - 0.55, minZ),
      new THREE.Vector3(maxX, pm.y + 0.16, maxZ)
    );
    const wc: WorldCollider = {
      box,
      active: false,
      id: `${spec.id}_col_${c}`,
      walkable: true,
      surface: 'wood',
    };
    colliders.push(wc);
    bridgeColliders.push(wc);
  }

  const center = spec.start.clone().lerp(spec.end, 0.5);
  center.y += spec.archLift * 0.5;

  const stitchable: StitchableObject = {
    id: spec.id,
    type: 'bridge',
    label: spec.label,
    biome: spec.biome,
    position: center,
    radius: spec.radius ?? length * 0.5 + 5.6,
    anchorPoints,
    restored: false,
    progress: 0,
    colliderBoxes: bridgeColliders.map((c) => c.box),
    worldColliders: bridgeColliders,
    onProgress: (t: number) => {
      const clamped = Math.max(0, Math.min(1, t));
      const count = planks.length;
      for (let i = 0; i < count; i++) {
        if (planks[i].userData.isStarter) {
          planks[i].visible = true;
          planks[i].scale.setScalar(1);
          continue;
        }
        const segStart = (i / count) * 0.82;
        const localT = Math.max(0, Math.min(1, (clamped - segStart) / 0.22));
        if (localT > 0.01) {
          planks[i].visible = true;
          const s = easeOutBack(localT);
          planks[i].scale.set(s, Math.min(1, localT * 1.4), s);
        } else {
          planks[i].visible = false;
        }
      }
      const ropeT = Math.max(0, Math.min(1, (clamped - 0.22) / 0.72));
      for (const rope of ropeMeshes) {
        rope.visible = ropeT > 0.02;
        rope.scale.setScalar(Math.max(0.01, ropeT));
      }
      for (let b = 0; b < balusters.length; b++) {
        if (balusters[b].userData.isStarter) {
          balusters[b].visible = true;
          balusters[b].scale.setScalar(1);
          continue;
        }
        const bStart = (b / Math.max(1, balusters.length)) * 0.72 + 0.14;
        const bt = Math.max(0, Math.min(1, (clamped - bStart) / 0.22));
        balusters[b].visible = bt > 0.02;
        balusters[b].scale.set(1, Math.max(0.01, bt), 1);
      }
    },
    onComplete: () => {
      stitchable.onProgress?.(1);
      for (const wc of bridgeColliders) wc.active = true;
    },
  };

  return stitchable;
}

/** Builds progressive 0->1 stitchable knitted stairs */
function createStitchableStairs(
  parent: THREE.Group,
  palette: TextilePalette,
  colliders: WorldCollider[],
  spec: StairsBuildSpec,
  useMushroomCaps = false
): StitchableObject {
  const group = new THREE.Group();
  group.name = `Stairs_${spec.id}`;
  parent.add(group);

  const dir = spec.end.clone().sub(spec.start);
  const flatDir = new THREE.Vector3(dir.x, 0, dir.z).normalize();
  const yaw = Math.atan2(flatDir.x, flatDir.z);
  const horizLen = Math.hypot(dir.x, dir.z);

  const steps: THREE.Object3D[] = [];
  const anchorPoints: THREE.Vector3[] = [];
  const stairColliders: WorldCollider[] = [];

  for (let i = 0; i < spec.stepCount; i++) {
    const t = (i + 0.5) / spec.stepCount;
    const p = spec.start.clone().lerp(spec.end, t);

    let stepObj: THREE.Object3D;
    if (useMushroomCaps) {
      const m = buildKnittedMushroom(
        palette,
        1.4,
        spec.width * 0.54,
        i % 2 === 0 ? palette.mushroomCapTeal : palette.mushroomCapAmber,
        500 + i * 17
      );
      m.position.set(p.x, p.y - 1.55, p.z);
      stepObj = m;
    } else {
      const treadD = (horizLen / spec.stepCount) * 1.18;
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(spec.width, 0.52, treadD),
        palette.bridgePlank
      );
      stepMesh.position.copy(p);
      stepMesh.rotation.y = yaw;
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      stepObj = stepMesh;
    }

    stepObj.visible = false;
    stepObj.scale.setScalar(0.001);
    group.add(stepObj);
    steps.push(stepObj);

    if (i % 2 === 0 || i === spec.stepCount - 1) {
      anchorPoints.push(p.clone().add(new THREE.Vector3(0, 0.4, 0)));
    }

    const halfW = spec.width * 0.55;
    const halfD = Math.max(0.95, (horizLen / spec.stepCount) * 0.72);
    const box = new THREE.Box3(
      new THREE.Vector3(p.x - halfW, p.y - 0.55, p.z - halfD),
      new THREE.Vector3(p.x + halfW, p.y + 0.28, p.z + halfD)
    );
    const wc: WorldCollider = {
      box,
      active: false,
      id: `${spec.id}_step_${i}`,
      walkable: true,
      surface: useMushroomCaps ? 'wool' : 'wood',
    };
    colliders.push(wc);
    stairColliders.push(wc);
  }

  const guidePost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 1.9, 8),
    palette.barkVillage
  );
  guidePost.position.copy(spec.start).add(new THREE.Vector3(spec.width * 0.55, 0.7, 0));
  group.add(guidePost);

  const stitchable: StitchableObject = {
    id: spec.id,
    type: 'stairs',
    label: spec.label,
    biome: spec.biome,
    position: spec.start.clone().lerp(spec.end, 0.5),
    radius: spec.radius ?? horizLen * 0.5 + 5.0,
    anchorPoints,
    restored: false,
    progress: 0,
    colliderBoxes: stairColliders.map((c) => c.box),
    worldColliders: stairColliders,
    onProgress: (t: number) => {
      const clamped = Math.max(0, Math.min(1, t));
      for (let i = 0; i < steps.length; i++) {
        const s0 = (i / steps.length) * 0.78;
        const localT = Math.max(0, Math.min(1, (clamped - s0) / 0.26));
        if (localT > 0.01) {
          steps[i].visible = true;
          steps[i].scale.setScalar(easeOutBack(localT));
        } else {
          steps[i].visible = false;
        }
      }
    },
    onComplete: () => {
      stitchable.onProgress?.(1);
      for (const wc of stairColliders) wc.active = true;
    },
  };

  return stitchable;
}

/** Builds a spatial Unraveling Puzzle */
function createUnravelBarrier(
  parent: THREE.Group,
  palette: TextilePalette,
  colliders: WorldCollider[],
  spec: UnravelBuildSpec
): UnravelPuzzle {
  const group = new THREE.Group();
  group.position.copy(spec.position);
  group.rotation.y = spec.yaw;
  parent.add(group);

  const rng = seededRand(spec.position.x * 13 + spec.position.z * 29);
  const coils: THREE.Mesh[] = [];

  for (let i = 0; i < 11; i++) {
    const r = 0.65 + rng() * 0.55;
    const mat = i % 3 === 0 ? palette.yarnStrapCrimson : palette.tangleYarn;
    const coil = new THREE.Mesh(
      new THREE.TorusKnotGeometry(r * 0.75, 0.14 + rng() * 0.06, 28, 7, 2, 3),
      mat
    );
    coil.position.set(
      (rng() - 0.5) * (spec.width * 0.72),
      0.7 + rng() * (spec.height * 0.68),
      (rng() - 0.5) * 0.9
    );
    coil.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    coil.castShadow = true;
    coil.receiveShadow = true;
    coil.userData.basePos = coil.position.clone();
    group.add(coil);
    coils.push(coil);
  }

  const halfX = Math.abs(Math.cos(spec.yaw)) * (spec.width * 0.52) + Math.abs(Math.sin(spec.yaw)) * 1.1;
  const halfZ = Math.abs(Math.sin(spec.yaw)) * (spec.width * 0.52) + Math.abs(Math.cos(spec.yaw)) * 1.1;
  const wc = addSolidCollider(
    colliders,
    new THREE.Vector3(spec.position.x, spec.position.y + spec.height * 0.5, spec.position.z),
    new THREE.Vector3(halfX, spec.height * 0.55, halfZ),
    { active: true, id: spec.id, surface: 'wool' }
  );

  const puzzle: UnravelPuzzle = {
    id: spec.id,
    label: spec.label,
    biome: spec.biome,
    position: spec.position.clone().add(new THREE.Vector3(0, 1.4, 0)),
    radius: 6.2,
    unraveled: false,
    progress: 0,
    colliderBox: wc.box,
    worldCollider: wc,
    meshGroup: group,
    onProgress: (t: number) => {
      const clamped = Math.max(0, Math.min(1, t));
      const inv = 1 - clamped;
      for (let i = 0; i < coils.length; i++) {
        const c = coils[i];
        const bp = c.userData.basePos as THREE.Vector3;
        c.rotation.y += 0.14;
        c.rotation.x += 0.09;
        c.position.y = bp.y + clamped * (1.2 + (i % 3) * 0.6);
        const s = Math.max(0.001, inv * inv);
        c.scale.setScalar(s);
      }
      group.visible = clamped < 0.99;
    },
    onComplete: () => {
      puzzle.unraveled = true;
      puzzle.progress = 1;
      wc.active = false;
      group.visible = false;
    },
  };

  return puzzle;
}

/** Builds a slope-hugging climbable knitted tapestry mat pinned flush to the mountain hillside */
function addClimbableCliffMat(
  parent: THREE.Group,
  terrain: Terrain,
  palette: TextilePalette,
  colliders: WorldCollider[],
  x: number,
  z: number,
  width: number,
  length: number
): void {
  const groundY = terrain.getHeightAt(x, z);
  const norm = terrain.getNormalAt(x, z, new THREE.Vector3());
  const group = new THREE.Group();
  group.position.set(x, groundY + 0.12, z);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), norm);
  group.quaternion.copy(q);
  parent.add(group);

  const matMesh = new THREE.Mesh(new THREE.BoxGeometry(width, length, 0.24), palette.climbMat);
  matMesh.castShadow = true;
  matMesh.receiveShadow = true;
  group.add(matMesh);

  for (const sx of [-width * 0.49, width * 0.49]) {
    const border = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, length + 0.1, 8),
      palette.whipStitch
    );
    border.position.set(sx, 0, 0.08);
    group.add(border);
  }

  const rungCount = Math.max(5, Math.floor(length / 1.05));
  for (let i = 0; i < rungCount; i++) {
    const ry = -length * 0.43 + (i / (rungCount - 1)) * length * 0.86;
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, width - 0.15, 8),
      palette.whipStitch
    );
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, ry, 0.15);
    group.add(rung);
  }

  for (const sx of [-width * 0.42, width * 0.42]) {
    for (const sy of [-length * 0.44, length * 0.44]) {
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.14, 14),
        palette.goldButton
      );
      pin.rotation.x = Math.PI / 2;
      pin.position.set(sx, sy, 0.18);
      group.add(pin);
    }
  }

  group.updateMatrixWorld(true);
  const worldBox = new THREE.Box3().setFromObject(matMesh);
  worldBox.expandByScalar(0.35);
  colliders.push({
    box: worldBox,
    active: true,
    climbable: true,
    walkable: true,
    surface: 'wool',
  });
}

// ============================================================================
// MAIN WORLD BUILDER (v3 Cinema-Grade Stop-Motion Crocheted World!)
// ============================================================================

export function buildWorld(scene: THREE.Scene, textures: TextileTextureLibrary): BuiltWorld {
  const root = new THREE.Group();
  root.name = 'TheLastThreadWorld';
  scene.add(root);

  const palette = createTextilePalette(textures);
  const terrain = new Terrain();
  const terrainMesh = terrain.buildMesh(palette.terrain);
  root.add(terrainMesh);

  // Continuous sweeping 360° sculpted snow-capped Alpine Horizon Mountain Range (ZERO striped cones!)
  const alpineRangeMesh = terrain.buildAlpineHorizonRing(palette.alpineRangeMat);
  root.add(alpineRangeMesh);

  const colliders: WorldCollider[] = [];
  const stitchables: StitchableObject[] = [];
  const grapplePoints: GrapplePoint[] = [];
  const unravelPuzzles: UnravelPuzzle[] = [];
  const skeins: CollectibleSkein[] = [];
  const villagers: VillagerNPC[] = [];
  const excludeGrass: ExcludeCircle[] = [];
  const smokePuffs: THREE.Mesh[] = [];
  const shrineSpools: Array<{ mesh: THREE.Group; baseY: number; phase: number }> = [];
  const flowers: BloomFlowerHandle[] = [];
  const floatingRafts: Array<{ mesh: THREE.Group; baseY: number; phase: number }> = [];
  const waterfallFoamPuffs: THREE.Mesh[] = [];
  const mistRibbons: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; phase: number }> = [];
  const cottageLights: THREE.PointLight[] = [];

  const H = (x: number, z: number) => terrain.getHeightAt(x, z);

  // Elevated Spawn Overlook looking DOWN across the dramatic misty canyon, angled sagging bridge & waterfall toward the Great Tree!
  const spawnPosition = new THREE.Vector3(0, H(0, 98.5) + 0.15, 98.5);
  const greatTreePosition = new THREE.Vector3(0, H(0, -102), -102);
  const finaleAltarPosition = new THREE.Vector3(0, H(0, -86), -86);
  const waterfallPosition = new THREE.Vector3(104, 13.0, -10);

  excludeGrass.push({ x: 0, z: 98.5, r: 1.5 });
  excludeGrass.push({ x: 0, z: -86, r: 6.0 });
  excludeGrass.push({ x: 0, z: -102, r: 12.0 });

  // ==========================================================================
  // 1. WOVEN FABRIC TRAIL RUNNERS (subtly guiding exploration beyond the gorge)
  // ==========================================================================
  root.add(
    buildWovenPathRunner(
      terrain,
      [
        [-5, 68],
        [-1, 59],
        [0, 44],
        [0, 26],
        [0, 20],
      ],
      2.5,
      palette.pathRunner
    )
  );
  root.add(
    buildWovenPathRunner(
      terrain,
      [
        [0, -73],
        [0, -82],
        [0, -86],
      ],
      3.0,
      palette.pathRunner
    )
  );

  // ==========================================================================
  // 2. DRAMATIC GORGE WATERFALL, AZURE COAST WATERFALL, RIVERS & CANYON MIST
  // ==========================================================================
  // A) Sparkling Blue-White Gorge Waterfall plunging down the left cliff right beside the sagging bridge!
  const gorgeWaterfall = buildYarnWaterfall(
    new THREE.Vector3(-12.5, 11.4, 73.2),
    new THREE.Vector3(-8.8, WATER_LEVEL_VALLEY - 0.35, 79.4),
    5.4,
    palette.waterFallAlwaysMat
  );
  root.add(gorgeWaterfall);
  const gorgeSplash = buildWoolWaterfallSplash(
    palette,
    new THREE.Vector3(-8.8, WATER_LEVEL_VALLEY + 0.15, 79.6),
    6.4
  );
  root.add(gorgeSplash.group);
  waterfallFoamPuffs.push(...gorgeSplash.puffs);

  // B) Monumental Azure Coast Waterfall amphitheater on the East!
  const waterfallMesh = buildYarnWaterfall(
    new THREE.Vector3(113, 29.0, -16),
    new THREE.Vector3(101.5, WATER_LEVEL_COAST - 0.35, -3.5),
    10.4,
    palette.waterFallMat
  );
  root.add(waterfallMesh);
  const sideCascade = buildYarnWaterfall(
    new THREE.Vector3(117.5, 25.5, -10.5),
    new THREE.Vector3(107.5, WATER_LEVEL_COAST - 0.3, -1.0),
    4.2,
    palette.waterFallMat
  );
  root.add(sideCascade);
  const azureSplash = buildWoolWaterfallSplash(
    palette,
    new THREE.Vector3(102.5, WATER_LEVEL_COAST + 0.1, -3.2),
    11.5
  );
  root.add(azureSplash.group);
  waterfallFoamPuffs.push(...azureSplash.puffs);

  // C) Broad Azure Lagoon & Winding Valley Gorge River
  const lagoonGeo = new THREE.PlaneGeometry(78, 86, 28, 28);
  lagoonGeo.rotateX(-Math.PI / 2);
  const lagoonUv = lagoonGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < lagoonUv.count; i++) {
    lagoonUv.setXY(i, 0.1 + lagoonUv.getX(i) * 0.8, lagoonUv.getY(i) * 5.2);
  }
  const lagoonMesh = new THREE.Mesh(lagoonGeo, palette.waterRiverMat);
  lagoonMesh.position.set(84, WATER_LEVEL_COAST, 20);
  lagoonMesh.name = 'AzureLagoonWater';
  root.add(lagoonMesh);

  const streamPts: THREE.Vector3[] = [];
  const streamWidths: number[] = [];
  for (let x = 68; x >= -68; x -= 6) {
    const z =
      x > 52
        ? THREE.MathUtils.lerp(50, terrain.getValleyStreamZ(x), (68 - x) / 16)
        : terrain.getValleyStreamZ(x);
    streamPts.push(new THREE.Vector3(x, WATER_LEVEL_VALLEY, z));
    streamWidths.push(x > 46 ? 9.5 : 8.8);
  }
  root.add(buildYarnStreamRibbon(streamPts, streamWidths, palette.waterRiverMat, 56));

  // D) Luminous Drifting Cotton-Wool Canyon & Alpine Valley Mist Ribbons
  const mistSpecs: Array<[number, number, number, number, number, number]> = [
    // Deep Canyon Gorge mist swirling beneath the sagging bridge & waterfall!
    [-10, 4.4, 79.2, 30, 18, 0.12],
    [2, 5.2, 79.5, 34, 18, -0.06],
    [-4, 6.8, 78.6, 28, 15, 0.05],
    [18, 5.6, 80.5, 28, 16, -0.14],
    [-26, 5.8, 77.5, 28, 16, 0.16],
    // Midground pine hills mist troughs separating village from Great Tree & alpine peaks!
    [-26, 13.0, -18, 48, 26, 0.18],
    [28, 13.4, -16, 48, 26, -0.15],
    [0, 10.8, -42, 40, 20, 0.0],
    [-54, 6.0, 16, 22, 36, 0.08],
    // Distant alpine valley mist cradling the Great Tree hill & sweeping snowy horizon!
    [-52, 22.5, -112, 74, 34, 0.2],
    [54, 23.0, -110, 74, 34, -0.2],
    [82, 20.5, -62, 60, 30, -0.3],
    [-82, 21.0, -58, 60, 30, 0.28],
    [102, 5.0, -2, 24, 18, 0.4],
  ];
  for (let i = 0; i < mistSpecs.length; i++) {
    const [mx, my, mz, mw, md, yaw] = mistSpecs[i];
    const m = buildValleyMistRibbon(palette, new THREE.Vector3(mx, my, mz), mw, md, yaw);
    root.add(m);
    mistRibbons.push({ mesh: m, baseX: mx, baseY: my, phase: i * 1.37 });
  }

  // Cozy floating rafts in Azure Lagoon
  const raftCoords: Array<[number, number]> = [
    [64, 10],
    [87, 30],
    [76, 39],
  ];
  for (let i = 0; i < raftCoords.length; i++) {
    const [rx, rz] = raftCoords[i];
    const raft = new THREE.Group();
    raft.position.set(rx, WATER_LEVEL_COAST + 0.08, rz);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.8), palette.bridgePlank);
    deck.castShadow = true;
    deck.receiveShadow = true;
    raft.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.6, 6), palette.barkVillage);
    mast.position.set(0, 0.85, 0);
    raft.add(mast);
    const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 3), palette.canopyCrimson);
    pennant.rotation.z = -Math.PI / 2;
    pennant.position.set(0.38, 1.4, 0);
    raft.add(pennant);
    root.add(raft);
    floatingRafts.push({ mesh: raft, baseY: WATER_LEVEL_COAST + 0.08, phase: i * 1.9 });
  }

  // ==========================================================================
  // 3. COLORLESS VALLEY — ICONIC OPENING OVERLOOK + SAGGING BRIDGE + RED SHRINE
  // ==========================================================================
  // Silhouetted dark foreground pine framing the EXTREME LEFT edge (reference composition, never blocking menu!)
  const fgFrame = buildForegroundFramingBough(
    palette,
    new THREE.Vector3(-12.2, H(-12.2, 95.0) - 0.3, 95.0)
  );
  root.add(fgFrame);

  // Subtle low velvety moss mounds tucked cleanly along ridge edges (ZERO giant lump blocking bottom-center!)
  const fgRng = seededRand(1997);
  const fgMossCoords: Array<[number, number, number]> = [
    [-4.8, 95.2, 1.05],
    [3.8, 96.4, 1.1],
    [5.8, 94.0, 1.2],
    [-6.6, 93.4, 1.15],
    [4.6, 100.6, 1.1],
    [-5.8, 100.2, 1.15],
    [7.8, 97.6, 1.25],
    [-8.4, 97.2, 1.2],
  ];
  for (let i = 0; i < fgMossCoords.length; i++) {
    const [mx, mz, mr] = fgMossCoords[i];
    const mc = buildMossCushion(palette, mr, 3000 + i * 17, true, true);
    mc.position.set(mx, H(mx, mz) - 0.12, mz);
    mc.rotation.y = fgRng() * Math.PI * 2;
    root.add(mc);
  }

  // Delicate small arching crocheted ferns tucked naturally around foreground rocks & ridge slope!
  const fgFernCoords: Array<[number, number, number]> = [
    [-2.8, 96.6, 0.45],
    [2.1, 96.2, 0.48],
    [3.1, 98.0, 0.52],
    [-3.8, 97.8, 0.5],
    [1.8, 94.6, 0.44],
    [-2.4, 94.2, 0.46],
    [4.4, 95.4, 0.52],
    [-4.8, 94.8, 0.5],
    [2.6, 100.2, 0.48],
    [-3.0, 100.5, 0.46],
    [5.6, 98.8, 0.54],
    [-5.6, 98.4, 0.52],
    [0.9, 99.8, 0.4],
    [3.8, 93.2, 0.46],
    [-4.2, 92.8, 0.48],
  ];
  for (let i = 0; i < fgFernCoords.length; i++) {
    const [fx, fz, sc] = fgFernCoords[i];
    const fern = buildCrochetedFern(palette, 3400 + i * 23, sc, true);
    fern.position.set(fx, H(fx, fz) - 0.02, fz);
    fern.rotation.y = fgRng() * Math.PI * 2;
    root.add(fern);
  }

  // Delicate knee-high (0.18–0.30m) clusters of 7-petal knitted white daisies & golden marigolds!
  const fgFlowerCoords: Array<[number, number, 'daisy' | 'marigold']> = [
    [1.4, 98.8, 'daisy'],
    [1.75, 98.4, 'marigold'],
    [2.2, 97.5, 'daisy'],
    [2.5, 97.9, 'marigold'],
    [2.9, 96.9, 'daisy'],
    [1.55, 96.3, 'marigold'],
    [0.85, 97.2, 'daisy'],
    [-1.4, 97.8, 'daisy'],
    [-1.85, 97.4, 'marigold'],
    [-2.5, 98.6, 'daisy'],
    [-2.9, 98.1, 'marigold'],
    [-0.95, 99.6, 'daisy'],
    [1.9, 99.9, 'marigold'],
    [2.3, 100.3, 'daisy'],
    [3.4, 99.1, 'marigold'],
    [3.7, 98.5, 'daisy'],
    [-3.4, 96.5, 'daisy'],
    [-3.8, 96.9, 'marigold'],
    [4.1, 96.1, 'marigold'],
    [4.4, 95.7, 'daisy'],
    [-1.6, 95.4, 'daisy'],
    [-2.1, 95.0, 'marigold'],
    [1.2, 95.1, 'daisy'],
    [1.6, 94.7, 'marigold'],
    [3.2, 94.3, 'daisy'],
    [-3.1, 94.0, 'marigold'],
    [5.0, 97.3, 'daisy'],
    [-4.9, 97.6, 'marigold'],
    [0.4, 100.6, 'marigold'],
    [-0.3, 100.9, 'daisy'],
    [2.8, 93.4, 'marigold'],
    [-2.6, 93.2, 'daisy'],
  ];
  for (let i = 0; i < fgFlowerCoords.length; i++) {
    const [fx, fz, kind] = fgFlowerCoords[i];
    const handle = buildWoolFlower(
      palette,
      new THREE.Vector3(fx, H(fx, fz), fz),
      3800 + i * 19,
      kind,
      true
    );
    root.add(handle.group);
    flowers.push(handle);
  }

  // Stitchable #1: Iconic Angled Long Sagging Suspension Bridge across the Misty Gorge!
  // Angled from (5.2, 87.2) -> (-6.8, 70.2) so its full graceful sagging side-silhouette & ropes read cleanly from the Main Menu & Spawn!
  stitchables.push(
    createStitchableBridge(root, palette, colliders, {
      id: 'valley_bridge',
      label: 'Broken Valley Bridge',
      biome: 'valley',
      start: new THREE.Vector3(5.2, H(5.2, 87.2) + 0.15, 87.2),
      end: new THREE.Vector3(-6.8, H(-6.8, 70.2) + 0.15, 70.2),
      width: 3.3,
      archLift: -1.45,
      plankCount: 18,
      radius: 15.0,
      showGuideCables: true,
    })
  );

  // Stitchable #2: Red Thread Awakening Shrine on scenic knoll beyond the canyon bridge!
  const redPos = new THREE.Vector3(-1, H(-1, 59), 59);
  const redShrine = buildColorShrine(palette, 'red', redPos);
  root.add(redShrine.group);
  excludeGrass.push({ x: redPos.x, z: redPos.z, r: 5.5 });
  addSolidCollider(colliders, redPos.clone().add(new THREE.Vector3(0, 0.2, 0)), new THREE.Vector3(2.8, 0.45, 2.8), {
    active: true,
    walkable: true,
    surface: 'wool',
  });
  shrineSpools.push({ mesh: redShrine.spoolMesh, baseY: 2.45, phase: 0.4 });
  stitchables.push({
    id: 'shrine_red',
    type: 'shrine',
    label: 'Red Thread Shrine',
    biome: 'valley',
    position: redPos.clone().add(new THREE.Vector3(0, 1.2, 0)),
    radius: 6.2,
    anchorPoints: [
      redPos.clone().add(new THREE.Vector3(-2.1, 2.2, 2.1)),
      redPos.clone().add(new THREE.Vector3(2.1, 2.2, 2.1)),
      redPos.clone().add(new THREE.Vector3(0, 3.6, 0)),
    ],
    restored: false,
    progress: 0,
    colorChannel: 'red',
    onProgress: redShrine.onProgress,
    onComplete: () => redShrine.onProgress(1),
  });

  // Cozy Crochet Lanterns flanking the trail past the gorge
  for (const [lx, lz, rot] of [
    [-5.6, 64, 0.15],
    [3.8, 64, Math.PI - 0.15],
    [-4.4, 48, 0.2],
    [4.4, 48, Math.PI - 0.2],
  ] as Array<[number, number, number]>) {
    const l = buildCrochetLantern(palette, 3.6);
    l.position.set(lx, H(lx, lz), lz);
    l.rotation.y = rot;
    root.add(l);
  }

  // ==========================================================================
  // 4. EMERALD FOREST (West)
  // ==========================================================================
  const forestArch = buildWelcomeArch(palette, 7.0, 5.6);
  forestArch.position.set(-34, H(-34, 15), 15);
  forestArch.rotation.y = Math.PI / 2;
  root.add(forestArch);

  stitchables.push(
    createStitchableBridge(root, palette, colliders, {
      id: 'forest_root_bridge',
      label: 'Emerald Root Bridge',
      biome: 'forest',
      start: new THREE.Vector3(-46.5, H(-46.5, 18) + 0.15, 18),
      end: new THREE.Vector3(-61.5, H(-61.5, 18) + 0.15, 18),
      width: 3.5,
      archLift: -0.65,
      plankCount: 13,
      radius: 12.6,
    })
  );

  stitchables.push(
    createStitchableStairs(
      root,
      palette,
      colliders,
      {
        id: 'forest_mushroom_stairs',
        label: 'Mushroom Cap Steps',
        biome: 'forest',
        start: new THREE.Vector3(-79, H(-79, 21) + 0.2, 21),
        end: new THREE.Vector3(-90, H(-90, 31) + 0.3, 31),
        width: 3.1,
        stepCount: 7,
        radius: 12.0,
      },
      true
    )
  );

  const greenPos = new THREE.Vector3(-76, H(-76, 12), 12);
  const greenShrine = buildColorShrine(palette, 'green', greenPos);
  root.add(greenShrine.group);
  excludeGrass.push({ x: greenPos.x, z: greenPos.z, r: 6.2 });
  addSolidCollider(colliders, greenPos.clone().add(new THREE.Vector3(0, 0.2, 0)), new THREE.Vector3(2.8, 0.45, 2.8), {
    active: true,
    walkable: true,
    surface: 'wool',
  });
  shrineSpools.push({ mesh: greenShrine.spoolMesh, baseY: 2.45, phase: 1.6 });
  stitchables.push({
    id: 'shrine_green',
    type: 'shrine',
    label: 'Green Thread Shrine',
    biome: 'forest',
    position: greenPos.clone().add(new THREE.Vector3(0, 1.2, 0)),
    radius: 6.5,
    anchorPoints: [
      greenPos.clone().add(new THREE.Vector3(-2.1, 2.2, 2.1)),
      greenPos.clone().add(new THREE.Vector3(2.1, 2.2, -2.1)),
      greenPos.clone().add(new THREE.Vector3(0, 3.8, 0)),
    ],
    restored: false,
    progress: 0,
    colorChannel: 'green',
    onProgress: greenShrine.onProgress,
    onComplete: () => greenShrine.onProgress(1),
  });

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const fx = -76 + Math.cos(a) * 8.5;
    const fz = 12 + Math.sin(a) * 8.5;
    const fern = buildCrochetedFern(palette, 4100 + i * 19, 0.65, false);
    fern.position.set(fx, H(fx, fz), fz);
    fern.rotation.y = a;
    root.add(fern);
  }

  const mushroomSpecs: Array<[number, number, number, number, number]> = [
    [-68, 28, 2.1, 2.1, 0],
    [-73, 33, 3.0, 2.3, 1],
    [-81, 36, 3.4, 2.4, 2],
    [-86, 8, 2.4, 2.0, 0],
    [-92, 16, 2.9, 2.2, 1],
    [-64, 4, 1.8, 1.7, 2],
    [-83, -6, 2.5, 2.1, 0],
  ];
  const capMats = [palette.mushroomCapRed, palette.mushroomCapTeal, palette.mushroomCapAmber];
  for (let i = 0; i < mushroomSpecs.length; i++) {
    const [mx, mz, sh, cr, mIdx] = mushroomSpecs[i];
    const my = H(mx, mz);
    const mush = buildKnittedMushroom(palette, sh, cr, capMats[mIdx], 110 + i * 23);
    mush.position.set(mx, my, mz);
    root.add(mush);
    excludeGrass.push({ x: mx, z: mz, r: cr * 0.85 });
    addSolidCollider(
      colliders,
      new THREE.Vector3(mx, my + sh + cr * 0.24, mz),
      new THREE.Vector3(cr * 0.82, 0.35, cr * 0.82),
      { active: true, walkable: true, surface: 'wool' }
    );
  }

  unravelPuzzles.push(
    createUnravelBarrier(root, palette, colliders, {
      id: 'unravel_forest_bramble',
      label: 'Tangled Bramble Yarn',
      biome: 'forest',
      position: new THREE.Vector3(-64, H(-64, -7), -7),
      yaw: 0.2,
      width: 5.8,
      height: 3.8,
    })
  );

  // ==========================================================================
  // 5. AZURE COAST (East)
  // ==========================================================================
  const coastArch = buildWelcomeArch(palette, 7.0, 5.6);
  coastArch.position.set(36, H(36, 18), 18);
  coastArch.rotation.y = Math.PI / 2;
  root.add(coastArch);

  stitchables.push(
    createStitchableBridge(root, palette, colliders, {
      id: 'coast_suspension_bridge',
      label: 'Azure Suspension Bridge',
      biome: 'coast',
      start: new THREE.Vector3(48, Math.max(H(48, 20) + 0.25, WATER_LEVEL_COAST + 0.75), 20),
      end: new THREE.Vector3(69.5, Math.max(H(69.5, 19) + 0.25, WATER_LEVEL_COAST + 0.75), 19),
      width: 3.6,
      archLift: -0.75,
      plankCount: 16,
      radius: 16.0,
      showGuideCables: true,
    })
  );

  const bluePos = new THREE.Vector3(78, H(78, 18), 18);
  const blueShrine = buildColorShrine(palette, 'blue', bluePos);
  root.add(blueShrine.group);
  excludeGrass.push({ x: bluePos.x, z: bluePos.z, r: 5.8 });
  addSolidCollider(colliders, bluePos.clone().add(new THREE.Vector3(0, 0.2, 0)), new THREE.Vector3(2.8, 0.45, 2.8), {
    active: true,
    walkable: true,
    surface: 'wool',
  });
  shrineSpools.push({ mesh: blueShrine.spoolMesh, baseY: 2.45, phase: 2.9 });
  stitchables.push({
    id: 'shrine_blue',
    type: 'shrine',
    label: 'Blue Thread Shrine',
    biome: 'coast',
    position: bluePos.clone().add(new THREE.Vector3(0, 1.2, 0)),
    radius: 6.5,
    anchorPoints: [
      bluePos.clone().add(new THREE.Vector3(-2.1, 2.2, 2.1)),
      bluePos.clone().add(new THREE.Vector3(2.1, 2.2, -2.1)),
      bluePos.clone().add(new THREE.Vector3(0, 3.8, 0)),
    ],
    restored: false,
    progress: 0,
    colorChannel: 'blue',
    onProgress: blueShrine.onProgress,
    onComplete: () => blueShrine.onProgress(1),
  });

  unravelPuzzles.push(
    createUnravelBarrier(root, palette, colliders, {
      id: 'unravel_coast_driftwood',
      label: 'Tangled Sea-Yarn Barrier',
      biome: 'coast',
      position: new THREE.Vector3(91, H(91, 35), 35),
      yaw: -0.45,
      width: 5.5,
      height: 3.6,
    })
  );

  // ==========================================================================
  // 6. AMBER VILLAGE (Central — Stop-Motion Miniature Cottages + Cozy Warm Glow!)
  // ==========================================================================
  const yellowPos = new THREE.Vector3(0, H(0, 12), 12);
  const yellowShrine = buildColorShrine(palette, 'yellow', yellowPos);
  root.add(yellowShrine.group);
  excludeGrass.push({ x: yellowPos.x, z: yellowPos.z, r: 9.5 });
  addSolidCollider(colliders, yellowPos.clone().add(new THREE.Vector3(0, 0.2, 0)), new THREE.Vector3(2.8, 0.45, 2.8), {
    active: true,
    walkable: true,
    surface: 'wool',
  });
  shrineSpools.push({ mesh: yellowShrine.spoolMesh, baseY: 2.45, phase: 4.1 });

  stitchables.push({
    id: 'shrine_yellow',
    type: 'shrine',
    label: 'Yellow Thread Shrine',
    biome: 'village',
    position: yellowPos.clone().add(new THREE.Vector3(0, 1.2, 0)),
    radius: 6.5,
    anchorPoints: [
      yellowPos.clone().add(new THREE.Vector3(-2.1, 2.2, 2.1)),
      yellowPos.clone().add(new THREE.Vector3(2.1, 2.2, -2.1)),
      yellowPos.clone().add(new THREE.Vector3(0, 3.8, 0)),
    ],
    restored: false,
    progress: 0,
    colorChannel: 'yellow',
    onProgress: yellowShrine.onProgress,
    onComplete: () => yellowShrine.onProgress(1),
  });

  const cottageSpecs: Array<{
    x: number;
    z: number;
    yaw: number;
    wall: THREE.Material;
    roof: THREE.Material;
    damaged?: boolean;
  }> = [
    { x: -18, z: 24, yaw: 0.75, wall: palette.cottageWallCream, roof: palette.roofTerracotta },
    { x: 18, z: 24, yaw: -0.75, wall: palette.cottageWallOchre, roof: palette.roofAmber },
    { x: -22, z: 8, yaw: 1.48, wall: palette.cottageWallSage, roof: palette.roofPlum, damaged: true },
    { x: 22, z: 8, yaw: -1.48, wall: palette.cottageWallCream, roof: palette.roofTeal },
    { x: -15, z: -6, yaw: 2.45, wall: palette.cottageWallOchre, roof: palette.roofTerracotta },
    { x: 16, z: -6, yaw: -2.45, wall: palette.cottageWallCream, roof: palette.roofAmber },
  ];

  for (let i = 0; i < cottageSpecs.length; i++) {
    const cs = cottageSpecs[i];
    const cy = H(cs.x, cs.z);
    const built = buildKnittedCottage(palette, cs.wall, cs.roof, 200 + i * 37);
    built.group.position.set(cs.x, cy, cs.z);
    built.group.rotation.y = cs.yaw;
    root.add(built.group);
    smokePuffs.push(...built.smokePuffs);
    excludeGrass.push({ x: cs.x, z: cs.z, r: 5.4 });

    // Cozy warm amber bounce light outside village square cottages (ramps up when Yellow returns!)
    if (i < 3) {
      const warmLight = new THREE.PointLight('#ffba59', 0.25, 18, 1.8);
      warmLight.position.set(cs.x * 0.78, cy + 2.8, cs.z * 0.85);
      root.add(warmLight);
      cottageLights.push(warmLight);
    }

    addSolidCollider(
      colliders,
      new THREE.Vector3(cs.x, cy + 2.4, cs.z),
      new THREE.Vector3(3.15, 2.5, 2.95),
      { active: true, id: `cottage_${i}`, surface: 'wood' }
    );

    if (cs.damaged) {
      built.porchGroup.scale.setScalar(0.001);
      built.porchGroup.visible = false;
      const porchWorld = new THREE.Vector3(cs.x + 3.4, cy + 1.2, cs.z);
      stitchables.push({
        id: 'village_cottage_porch',
        type: 'cottage',
        label: 'Damaged Cottage Porch',
        biome: 'village',
        position: porchWorld,
        radius: 6.2,
        anchorPoints: [
          porchWorld.clone().add(new THREE.Vector3(0, 0.2, -1.2)),
          porchWorld.clone().add(new THREE.Vector3(0, 1.9, 0)),
          porchWorld.clone().add(new THREE.Vector3(0, 0.2, 1.2)),
        ],
        restored: false,
        progress: 0,
        onProgress: (t: number) => {
          const c = Math.max(0, Math.min(1, t));
          built.porchGroup.visible = c > 0.02;
          built.porchGroup.scale.setScalar(Math.max(0.01, easeOutBack(c)));
        },
        onComplete: () => {
          built.porchGroup.visible = true;
          built.porchGroup.scale.setScalar(1);
        },
      });
    }
  }

  for (const [lx, lz, rot] of [
    [-8, 22, 0.5],
    [8, 22, -2.5],
    [-10, 12, 0.0],
    [10, 12, Math.PI],
    [-8, 2, -0.5],
    [8, 2, 2.5],
  ] as Array<[number, number, number]>) {
    const lan = buildCrochetLantern(palette, 3.9);
    lan.position.set(lx, H(lx, lz), lz);
    lan.rotation.y = rot;
    root.add(lan);
  }

  const villagerSpecs: Array<[number, number, number, number, boolean?]> = [
    [-6.5, 17.5, 0.65, 0],
    [6.8, 16.0, -0.75, 1],
    [-11.5, 19.5, 0.9, 2],
    [11.8, 19.2, -0.95, 3],
    [-12.5, 6.5, 1.2, 4],
    [12.8, 7.2, -1.25, 0],
    [-7.2, 3.2, 2.2, 1],
    [7.4, 2.8, -2.3, 2],
    [4.4, 15.2, -0.55, 3, true],
  ];
  let epilogueVillagerPosition = new THREE.Vector3(4.4, H(4.4, 15.2), 15.2);
  for (let i = 0; i < villagerSpecs.length; i++) {
    const [vx, vz, yaw, tunicIdx, isChild] = villagerSpecs[i];
    const vPos = new THREE.Vector3(vx, H(vx, vz), vz);
    const v = buildVillagerNPC(
      palette,
      isChild ? 'villager_child_epilogue' : `villager_${i + 1}`,
      vPos,
      yaw,
      i * 0.85,
      tunicIdx,
      Boolean(isChild)
    );
    root.add(v.mesh);
    villagers.push(v);
    if (isChild) epilogueVillagerPosition = vPos.clone();
  }

  // ==========================================================================
  // 7. UNRAVELED MOUNTAINS (Chasm Bridge, Summit Stairs, Flush Climb Mats, Unravel Wall)
  // ==========================================================================
  const mountainArch = buildWelcomeArch(palette, 8.0, 6.2);
  mountainArch.position.set(0, H(0, -18), -18);
  root.add(mountainArch);

  stitchables.push(
    createStitchableBridge(root, palette, colliders, {
      id: 'mountain_chasm_bridge',
      label: 'Mountain Chasm Bridge',
      biome: 'mountains',
      start: new THREE.Vector3(0, H(0, -34.5) + 0.2, -34.5),
      end: new THREE.Vector3(0, H(0, -49.5) + 0.2, -49.5),
      width: 3.8,
      archLift: -0.95,
      plankCount: 15,
      radius: 12.6,
      showGuideCables: true,
    })
  );

  stitchables.push(
    createStitchableStairs(root, palette, colliders, {
      id: 'mountain_summit_stairs',
      label: 'Great Tree Summit Stairs',
      biome: 'mountains',
      start: new THREE.Vector3(0, H(0, -59.5) + 0.2, -59.5),
      end: new THREE.Vector3(0, H(0, -73.5) + 0.15, -73.5),
      width: 4.4,
      stepCount: 10,
      radius: 12.5,
    })
  );

  unravelPuzzles.push(
    createUnravelBarrier(root, palette, colliders, {
      id: 'unravel_mountain_wall',
      label: 'Unraveled Wool Wall',
      biome: 'mountains',
      position: new THREE.Vector3(-18, H(-18, -31), -31),
      yaw: 0.3,
      width: 5.8,
      height: 4.0,
    })
  );

  addClimbableCliffMat(root, terrain, palette, colliders, -21, -47, 3.6, 7.0);
  addClimbableCliffMat(root, terrain, palette, colliders, 21, -47, 3.6, 7.0);
  addClimbableCliffMat(root, terrain, palette, colliders, 16, -65, 3.8, 6.8);

  // ==========================================================================
  // 8. COLOSSAL GREAT TREE OF THREADS (Gnarled Oak + 1,650 Lacy Foliage Tufts!)
  // ==========================================================================
  const greatTree = buildGreatTreeOfThreads(palette, greatTreePosition, finaleAltarPosition);
  root.add(greatTree.group);

  addSolidCollider(
    colliders,
    new THREE.Vector3(greatTreePosition.x, greatTreePosition.y + 8.0, greatTreePosition.z),
    new THREE.Vector3(4.6, 8.5, 4.6),
    { active: true, id: 'great_tree_trunk', surface: 'wood' }
  );

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.52;
    const lx = greatTreePosition.x + Math.cos(a) * 19.5;
    const lz = greatTreePosition.z + Math.sin(a) * 19.5;
    const lan = buildCrochetLantern(palette, 4.4);
    lan.position.set(lx, H(lx, lz), lz);
    lan.rotation.y = -a;
    root.add(lan);
  }

  // ==========================================================================
  // 9. GIANT BUTTON GRAPPLE ANCHORS ON CURVED CROCHET HOOK STANDS
  // ==========================================================================
  const grappleSpecs: Array<[string, number, number, number, number, number, BiomeId, string]> = [
    ['grapple_coast_1', 64, 11.4, 25, 67.5, 30.5, 'coast', 'Lagoon Button Anchor'],
    ['grapple_coast_2', 85, 11.8, 24, 81.5, 20.5, 'coast', 'Island Button Anchor'],
    ['grapple_coast_3', 95, 12.6, 10, 94.5, 3.8, 'coast', 'Waterfall Button Anchor'],
    ['grapple_coast_4', 99, 14.5, -1, 95.0, 0.5, 'coast', 'Cascade Cliff Button'],
    ['grapple_forest_1', -54, 13.4, 8, -48.5, 7.5, 'forest', 'Ravine Canopy Button'],
    ['grapple_forest_2', -69, 15.8, 25, -73.0, 27.5, 'forest', 'Emerald Branch Button'],
    ['grapple_forest_3', -84, 16.4, 6, -88.0, 4.5, 'forest', 'Glade Canopy Button'],
    ['grapple_mtn_1', -12, 20.5, -42, -17.5, -42.5, 'mountains', 'West Chasm Button'],
    ['grapple_mtn_2', 12, 20.5, -42, 17.5, -42.5, 'mountains', 'East Chasm Button'],
    ['grapple_mtn_3', -16, 24.4, -64, -22.0, -64.5, 'mountains', 'West Crag Button'],
    ['grapple_mtn_4', 16, 24.4, -64, 22.0, -64.5, 'mountains', 'East Crag Button'],
  ];

  for (const [id, gx, gy, gz, bx, bz, biome, label] of grappleSpecs) {
    const pos = new THREE.Vector3(gx, gy, gz);
    const anchorMesh = buildGrappleAnchorMesh(palette, pos);
    root.add(anchorMesh);

    const basePos = new THREE.Vector3(bx, H(bx, bz), bz);
    const stand = buildGrappleHookStand(palette, pos, basePos);
    root.add(stand);

    grapplePoints.push({
      id,
      position: pos,
      maxRange: 23.5,
      biome,
      label,
    });
  }

  // ==========================================================================
  // 10. 12 COLLECTIBLE GOLDEN YARN SKEINS
  // ==========================================================================
  const skeinSpecs: Array<[string, number, number, number, BiomeId]> = [
    ['skein_valley_overlook', 22, 1.35, 91, 'valley'],
    ['skein_valley_stream', -25, 1.35, 72, 'valley'],
    ['skein_forest_glade', -65, 1.35, 31, 'forest'],
    ['skein_forest_mushroom', -92, 1.5, 32, 'forest'],
    ['skein_forest_secret', -66, 1.35, -14, 'forest'],
    ['skein_coast_island', 68, 1.35, 32, 'coast'],
    ['skein_coast_cove', 96, 1.35, 41, 'coast'],
    ['skein_coast_waterfall', 94, 1.4, 2, 'coast'],
    ['skein_village_garden', 23, 1.35, -10, 'village'],
    ['skein_mountain_shortcut', -22, 1.35, -39, 'mountains'],
    ['skein_mountain_crag', 21, 1.4, -52, 'mountains'],
    ['skein_tree_sanctuary', 0, 1.5, -118, 'tree'],
  ];

  for (const [id, sx, lift, sz, biome] of skeinSpecs) {
    const pos = new THREE.Vector3(sx, H(sx, sz) + lift, sz);
    const mesh = buildCollectibleSkeinMesh(palette, pos);
    mesh.userData.baseY = pos.y;
    root.add(mesh);
    skeins.push({
      id,
      position: pos,
      biome,
      collected: false,
      mesh,
    });
  }

  // ==========================================================================
  // 11. 185+ FULL-BODIED INSTANCED CROCHETED SPRUCE PINES + AUTUMN ACCENT TREES!
  // ==========================================================================
  const pinePlacements: PinePlacement[] = [];
  const pineRng = seededRand(6123);

  // A) Hand-composed vista-framing pines (left dark silhouette grove + gorge cliffs + rolling midground hills!)
  const heroPines: Array<[number, number, number, 'dark' | 'mid' | 'teal']> = [
    // Deep emerald-black left foreground grove framing the opening vista (reference!)
    [-14.5, 91.5, 13.0, 'dark'],
    [-18.8, 86.2, 14.5, 'dark'],
    [-23.5, 95.5, 13.8, 'dark'],
    [-16.8, 102.5, 12.2, 'dark'],
    [-27.5, 88.0, 15.0, 'dark'],
    [-21.0, 78.5, 12.8, 'dark'],
    // North gorge rim pines beside waterfall & bridge (framing the canyon!)
    [-16.5, 67.5, 11.2, 'dark'],
    [-22.0, 64.0, 12.4, 'mid'],
    [-28.0, 58.0, 13.2, 'dark'],
    [-15.5, 53.5, 10.6, 'mid'],
    [14.0, 73.0, 10.2, 'mid'],
    [20.5, 69.5, 11.5, 'teal'],
    [28.5, 65.0, 12.2, 'mid'],
    [17.5, 91.0, 10.8, 'mid'],
    [24.5, 87.5, 12.0, 'dark'],
    [32.5, 80.0, 11.8, 'teal'],
    // Midground rolling foothills framing Amber Village & Great Tree
    [-29.5, 42.0, 11.8, 'mid'],
    [-22.5, 38.0, 10.6, 'dark'],
    [28.0, 40.0, 11.2, 'mid'],
    [35.0, 48.0, 12.4, 'teal'],
    [-34.0, -24.0, 12.2, 'dark'],
    [34.0, -22.0, 11.8, 'mid'],
    [-28.0, -78.0, 12.6, 'teal'],
    [28.0, -76.0, 12.4, 'teal'],
    [-34.0, -96.0, 13.0, 'teal'],
    [34.0, -94.0, 12.8, 'teal'],
  ];

  const pineExcludes: ExcludeCircle[] = [
    ...excludeGrass,
    // Keep the direct opening vista corridor (Spawn -> Gorge Bridge -> Waterfall -> Red Shrine -> Great Tree) crystal-clear!
    { x: 0, z: 96, r: 12.5 },
    { x: 0, z: 79, r: 14.0 },
    { x: -1, z: 59, r: 12.0 },
    { x: 0, z: 14, r: 28.0 }, // Amber Village open square & cottages
    { x: -76, z: 12, r: 11.0 },
    { x: 78, z: 18, r: 12.0 },
    { x: 0, z: -42, r: 15.0 },
    { x: 0, z: -66, r: 15.0 },
    { x: 0, z: -98, r: 24.0 },
  ];

  for (let i = 0; i < heroPines.length; i++) {
    const [px, pz, ph, tone] = heroPines[i];
    const py = H(px, pz);
    pinePlacements.push({ x: px, y: py, z: pz, height: ph, seed: 900 + i * 29, tone });
    excludeGrass.push({ x: px, z: pz, r: ph * 0.12 });
    addSolidCollider(
      colliders,
      new THREE.Vector3(px, py + ph * 0.25, pz),
      new THREE.Vector3(ph * 0.065, ph * 0.28, ph * 0.065),
      { active: true, surface: 'wood' }
    );
  }

  // B) Organically scattered dense rolling spruce forests across Emerald Forest, Coast, Hills & Horizon Foothills (165+ more pines!)
  const forestZones: Array<[number, number, number, number, number, 'dark' | 'mid' | 'teal']> = [
    [-72, 16, 44, 48, 56, 'dark'],    // Emerald Forest dense canopy
    [-46, 72, 32, 26, 26, 'dark'],    // Southwest canyon pine ridge
    [54, 72, 30, 26, 20, 'mid'],      // Southeast pine hills
    [68, 42, 34, 24, 18, 'teal'],     // Azure Coast southern woods
    [-72, -62, 42, 42, 28, 'teal'],   // Northwest misty alpine foothills
    [72, -62, 42, 42, 28, 'teal'],    // Northeast misty alpine foothills
  ];

  let pineSeed = 2100;
  for (const [cx, cz, rx, rz, targetCount, tone] of forestZones) {
    let added = 0;
    let tries = 0;
    while (added < targetCount && tries < targetCount * 8) {
      tries++;
      const px = cx + (pineRng() * 2 - 1) * rx;
      const pz = cz + (pineRng() * 2 - 1) * rz;
      if (Math.abs(px) > 132 || Math.abs(pz) > 132) continue;
      if (terrain.isWaterAt(px, pz) || terrain.getPathWeight(px, pz) > 0.24) continue;
      const py = H(px, pz);
      if (py < terrain.getWaterSurfaceY(px) + 1.1) continue;

      let blocked = false;
      for (let e = 0; e < pineExcludes.length; e++) {
        const ex = pineExcludes[e];
        if ((px - ex.x) ** 2 + (pz - ex.z) ** 2 < ex.r * ex.r) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      // Avoid cramming trunks right on top of each other
      for (let p = 0; p < pinePlacements.length; p++) {
        const other = pinePlacements[p];
        if ((px - other.x) ** 2 + (pz - other.z) ** 2 < 24.0) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      const ph = 9.2 + pineRng() * 6.2;
      const chosenTone = pineRng() < 0.7 ? tone : tone === 'dark' ? 'mid' : 'teal';
      pinePlacements.push({ x: px, y: py, z: pz, height: ph, seed: pineSeed++, tone: chosenTone });
      if (added < 18) {
        addSolidCollider(
          colliders,
          new THREE.Vector3(px, py + ph * 0.25, pz),
          new THREE.Vector3(ph * 0.06, ph * 0.28, ph * 0.06),
          { active: true, surface: 'wood' }
        );
      }
      added++;
    }
  }

  root.add(buildInstancedSpruceForest(palette, pinePlacements));

  // Warm Lacy Autumn-Gold, Burnt-Orange & Crimson Deciduous Accent Trees dotting the hills!
  const autumnTreeSpecs: Array<[number, number, number, string]> = [
    [-27, 31, 9.0, '#e09826'],
    [28, 30, 9.2, '#d45e20'],
    [-29, -4, 9.5, '#bd3624'],
    [29, -3, 9.4, '#e5a32a'],
    [-26, 17, 8.6, '#d96e22'],
    [27, 16, 8.8, '#c23a26'],
    [-19, 48, 8.6, '#e29d28'],
    [19, 52, 8.8, '#d45f20'],
    [-28, -22, 9.8, '#e09624'],
    [28, -22, 9.6, '#d45b20'],
    [-24, -112, 10.5, '#e6a42b'],
    [24, -112, 10.8, '#d96220'],
  ];
  for (let i = 0; i < autumnTreeSpecs.length; i++) {
    const [tx, tz, th, tint] = autumnTreeSpecs[i];
    const ty = H(tx, tz);
    const tree = buildWoolTree(palette, 1900 + i * 37, th, tint, palette.barkVillage);
    tree.position.set(tx, ty, tz);
    tree.rotation.y = (i * 2.1) % (Math.PI * 2);
    root.add(tree);
    excludeGrass.push({ x: tx, z: tz, r: th * 0.14 });
    addSolidCollider(
      colliders,
      new THREE.Vector3(tx, ty + th * 0.28, tz),
      new THREE.Vector3(th * 0.075, th * 0.3, th * 0.075),
      { active: true, surface: 'wood' }
    );
  }

  // Subtle Natural Mossy Stones & Boulders (compact on foreground ridge!)
  const rockSpecs: Array<[number, number, number, boolean]> = [
    [3.5, 96.2, 0.55, false],
    [-4.2, 95.8, 0.62, false],
    [6.2, 93.2, 0.9, false],
    [-10.5, 86.0, 1.8, true],
    [11.2, 85.5, 1.75, true],
    [-14.5, 73.0, 2.0, true],
    [14.2, 72.0, 1.9, true],
    [-42, 24, 2.1, true],
    [-59, 10, 2.3, true],
    [-82, 17, 1.8, false],
    [54, 28, 2.0, false],
    [66, 35, 1.8, false],
    [84, 12, 2.0, true],
    [98, 6, 2.4, true],
    [102, 26, 2.2, false],
    [-12, -26, 2.1, true],
    [13, -27, 2.2, true],
    [-15, -52, 2.3, true],
    [16, -54, 2.2, true],
    [-18, -88, 2.2, true],
    [18, -88, 2.1, true],
  ];
  for (let i = 0; i < rockSpecs.length; i++) {
    const [rx, rz, rad, cable] = rockSpecs[i];
    const ry = H(rx, rz);
    const rock = buildWoundYarnRock(palette, rad, 1400 + i * 19, cable);
    rock.position.set(rx, ry, rz);
    root.add(rock);
    excludeGrass.push({ x: rx, z: rz, r: rad * 1.05 });
    if (rad > 1.2) {
      addSolidCollider(
        colliders,
        new THREE.Vector3(rx, ry + rad * 0.4, rz),
        new THREE.Vector3(rad * 0.78, rad * 0.5, rad * 0.78),
        { active: true, walkable: true, surface: 'wool' }
      );
    }
  }

  // Delicate Wildflowers across all 6 biomes!
  const flowerRng = seededRand(7777);
  const flowerClusters: Array<[number, number, number, number]> = [
    [-1, 59, 16, 16],
    [-76, 12, 26, 28],
    [-58, 28, 18, 14],
    [0, 14, 24, 18],
    [62, 34, 16, 10],
    [0, -96, 18, 12],
  ];
  let flowerIdx = 0;
  for (const [cx, cz, rad, count] of flowerClusters) {
    for (let k = 0; k < count; k++) {
      const a = flowerRng() * Math.PI * 2;
      const d = 2.5 + flowerRng() * rad;
      const fx = cx + Math.cos(a) * d;
      const fz = cz + Math.sin(a) * d;
      if (terrain.isWaterAt(fx, fz) || terrain.getPathWeight(fx, fz) > 0.35) continue;
      const fy = H(fx, fz);
      const handle = buildWoolFlower(palette, new THREE.Vector3(fx, fy, fz), 3100 + flowerIdx++);
      root.add(handle.group);
      flowers.push(handle);
    }
  }

  // ==========================================================================
  // 12. VELVETY FINE WOOLEN GRASS CARPET (24,000 fuller tapered moss tufts for 60+ FPS!)
  // ==========================================================================
  const grassField = buildWoolGrassField(terrain, palette, excludeGrass, 24000);
  root.add(grassField.mesh);

  // ==========================================================================
  // 13. GOLDEN YARN SUN, VOLUMETRIC GOD RAYS & FLOATING LINT (ZERO CARTOON CLOUDS!)
  // ==========================================================================
  const sky = buildSkyElements(palette);
  root.add(sky.skyGroup);

  // ==========================================================================
  // 14. PER-FRAME WORLD ANIMATION & LOD UPDATE
  // ==========================================================================
  let lastGrassTarget = -1;

  const update = (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    colorWaveState: ColorWaveState,
    graphicsPreset: GraphicsPreset,
    microfiberDensity = 1.0
  ) => {
    const presetCfg = PRESET_CONFIGS[graphicsPreset];
    const densityMult = THREE.MathUtils.clamp(microfiberDensity, 0.3, 1.35);
    const targetGrass = Math.min(
      grassField.maxCount,
      Math.max(1200, Math.floor(grassField.maxCount * presetCfg.grassRatio * Math.min(1.0, densityMult)))
    );
    if (targetGrass !== lastGrassTarget) {
      grassField.mesh.count = targetGrass;
      lastGrassTarget = targetGrass;
    }

    // Gently drift cotton-wool canyon mist ribbons
    for (let i = 0; i < mistRibbons.length; i++) {
      const mr = mistRibbons[i];
      mr.mesh.position.x = mr.baseX + Math.sin(elapsed * 0.16 + mr.phase) * 3.0;
      mr.mesh.position.y = mr.baseY + Math.cos(elapsed * 0.22 + mr.phase) * 0.35;
    }

    if (sky.sunOrb) {
      sky.sunOrb.rotation.y = elapsed * 0.04;
    }

    for (let i = 0; i < smokePuffs.length; i++) {
      const sp = smokePuffs[i];
      const phase = (sp.userData.phase as number) || 0;
      const baseY = (sp.userData.baseY as number) || sp.position.y;
      const cycle = (elapsed * 0.55 + phase) % 3.0;
      sp.position.y = baseY + cycle * 0.45;
      const s = 0.75 + Math.sin((cycle / 3.0) * Math.PI) * 0.45;
      sp.scale.setScalar(s);
    }

    // Warm Amber Village cottage point-light bounce ramps smoothly when Yellow returns!
    const yellowGlow = THREE.MathUtils.clamp(colorWaveState.radii.yellow / 45.0, 0, 1);
    for (let i = 0; i < cottageLights.length; i++) {
      const flicker = 0.94 + 0.06 * Math.sin(elapsed * 3.1 + i * 2.3);
      cottageLights[i].intensity = (0.35 + yellowGlow * 2.4) * flicker;
    }

    // Smoothly bloom delicate flowers when Green wave reaches them
    const greenOrig = colorWaveState.origins.green;
    const greenRad = colorWaveState.radii.green;
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      let bloomFactor = f.alwaysOpen ? 0.95 : 0;
      if (greenRad > 0.2) {
        const dist = Math.hypot(f.worldPos.x - greenOrig.x, f.worldPos.z - greenOrig.z);
        bloomFactor = Math.max(
          bloomFactor,
          THREE.MathUtils.clamp((greenRad - dist + 4.0) / 8.0, 0, 1)
        );
      }
      const targetScale = THREE.MathUtils.lerp(0.34, 1.12, bloomFactor) * f.baseScale;
      const current = f.blossom.scale.x;
      f.blossom.scale.setScalar(current + (targetScale - current) * Math.min(1, dt * 4.5));
      f.group.rotation.z = Math.sin(elapsed * 1.4 + f.phase) * 0.055;
    }

    for (let i = 0; i < shrineSpools.length; i++) {
      const sp = shrineSpools[i];
      sp.mesh.rotation.y = elapsed * 0.75 + sp.phase;
      sp.mesh.position.y = sp.baseY + Math.sin(elapsed * 1.6 + sp.phase) * 0.18;
    }

    for (let i = 0; i < skeins.length; i++) {
      const sk = skeins[i];
      if (sk.collected) {
        sk.mesh.visible = false;
        continue;
      }
      sk.mesh.visible = true;
      sk.mesh.rotation.y = elapsed * 1.35 + i * 0.7;
      sk.mesh.rotation.z = Math.sin(elapsed * 1.9 + i) * 0.14;
      const baseY = (sk.mesh.userData.baseY as number) ?? sk.position.y;
      sk.mesh.position.y = baseY + Math.sin(elapsed * 2.1 + i * 1.1) * 0.22;
    }

    for (let i = 0; i < greatTree.hangingRibbons.length; i++) {
      const r = greatTree.hangingRibbons[i];
      const ph = (r.userData.phase as number) || 0;
      r.rotation.z = Math.sin(elapsed * 0.9 + ph) * 0.09;
      r.rotation.x = Math.cos(elapsed * 0.7 + ph) * 0.06;
    }
    greatTree.altarSocket.rotation.y = elapsed * 0.65;

    const blueActive = colorWaveState.radii.blue > 12 ? 1.0 : 0.25;
    for (let i = 0; i < floatingRafts.length; i++) {
      const rf = floatingRafts[i];
      rf.mesh.position.y = rf.baseY + Math.sin(elapsed * 1.5 + rf.phase) * 0.11 * blueActive;
      rf.mesh.rotation.z = Math.sin(elapsed * 1.1 + rf.phase) * 0.045 * blueActive;
    }
    for (let i = 0; i < waterfallFoamPuffs.length; i++) {
      const fp = waterfallFoamPuffs[i];
      const ph = (fp.userData.phase as number) || 0;
      const by = (fp.userData.baseY as number) || 0.4;
      fp.position.y = by + Math.sin(elapsed * 2.4 + ph) * 0.22 * Math.max(0.45, blueActive);
      const sc = 0.92 + Math.sin(elapsed * 2.1 + ph * 1.3) * 0.12;
      fp.scale.setScalar(sc);
    }

    const yellowOrig = colorWaveState.origins.yellow;
    const yellowRad = colorWaveState.radii.yellow;
    for (let i = 0; i < villagers.length; i++) {
      const v = villagers[i];
      if (!v.awakened && yellowRad > 1.0) {
        if (Math.hypot(v.position.x - yellowOrig.x, v.position.z - yellowOrig.z) < yellowRad) {
          v.awakened = true;
        }
      }
      const bodyRoot = v.mesh.getObjectByName('bodyRoot');
      const leftArm = v.mesh.getObjectByName('leftArm');
      const rightArm = v.mesh.getObjectByName('rightArm');
      if (v.awakened && bodyRoot) {
        bodyRoot.position.y = Math.abs(Math.sin(elapsed * 3.2 + v.phase)) * 0.14;
        bodyRoot.rotation.z = Math.sin(elapsed * 2.4 + v.phase) * 0.07;

        if (v.position.distanceTo(playerPos) < 16) {
          const targetYaw = Math.atan2(playerPos.x - v.position.x, playerPos.z - v.position.z);
          const diff = Math.atan2(
            Math.sin(targetYaw - v.mesh.rotation.y),
            Math.cos(targetYaw - v.mesh.rotation.y)
          );
          v.mesh.rotation.y += diff * Math.min(1, dt * 3.0);
        }

        if (rightArm) rightArm.rotation.z = -2.2 + Math.sin(elapsed * 6.5 + v.phase) * 0.45;
        if (leftArm) leftArm.rotation.z = 0.25 + Math.sin(elapsed * 3.0 + v.phase) * 0.15;
      } else if (bodyRoot) {
        bodyRoot.position.y = 0;
        bodyRoot.rotation.z = 0;
        if (rightArm) rightArm.rotation.z = 0;
        if (leftArm) leftArm.rotation.z = 0;
      }
    }
  };

  return {
    root,
    terrain,
    palette,
    colliders,
    stitchables,
    grapplePoints,
    unravelPuzzles,
    skeins,
    villagers,
    greatTree,
    greatTreePosition,
    finaleAltarPosition,
    spawnPosition,
    waterfallPosition,
    epilogueVillagerPosition,
    update,
  };
}

export class WorldBuilder {
  private readonly scene: THREE.Scene;
  private readonly textures: TextileTextureLibrary;

  constructor(scene: THREE.Scene, textures: TextileTextureLibrary) {
    this.scene = scene;
    this.textures = textures;
  }

  public build(): BuiltWorld {
    return buildWorld(this.scene, this.textures);
  }
}
