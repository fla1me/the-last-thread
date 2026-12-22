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
  buildCrochetedPineTree,
  buildCrochetLantern,
  buildGrappleAnchorMesh,
  buildGrappleHookStand,
  buildGreatTreeOfThreads,
  buildKnittedCottage,
  buildKnittedMountainCrag,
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
  archLift: number; // Negative values create a realistic sagging suspension bridge!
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

/** Builds a progressive 0->1 stitchable knitted rope-and-plank suspension bridge */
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

  // Sturdy knitted stone-wool abutments + wooden anchor posts seated deeply into both cliffs
  for (let endIdx = 0; endIdx < 2; endIdx++) {
    const endPt = endIdx === 0 ? spec.start : spec.end;
    const inward = endIdx === 0 ? 1 : -1;

    const abutment = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.85, 2.4, 1.5),
      palette.cliffCable
    );
    abutment.position.copy(endPt).addScaledVector(flatDir, -inward * 0.45);
    abutment.position.y -= 1.08;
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
        new THREE.CylinderGeometry(0.22, 0.28, 3.0, 10),
        palette.barkVillage
      );
      post.position.copy(endPt).addScaledVector(right, side * (spec.width * 0.5 + 0.18));
      post.position.y += 0.35;
      post.castShadow = true;
      post.receiveShadow = true;
      group.add(post);

      const capBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.14, 14),
        palette.goldButton
      );
      capBtn.position.copy(post.position);
      capBtn.position.y += 1.52;
      group.add(capBtn);

      if (!spec.showGuideCables) {
        const stubCurve = new THREE.CatmullRomCurve3([
          post.position.clone().add(new THREE.Vector3(0, 0.9, 0)),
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
          new THREE.TubeGeometry(stubCurve, 8, 0.065, 6, false),
          palette.bridgeRope
        );
        group.add(stub);
      }
    }
  }

  // Optional always-visible sagging suspension guide cables & starter end planks (for iconic vista!)
  if (spec.showGuideCables) {
    for (const side of [-1, 1]) {
      const guidePts: THREE.Vector3[] = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14;
        const p = spec.start.clone().lerp(spec.end, t);
        p.addScaledVector(right, side * (spec.width * 0.5 + 0.16));
        p.y += 1.28 + Math.sin(t * Math.PI) * (spec.archLift * 1.05);
        guidePts.push(p);
      }
      const guideRope = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(guidePts), 28, 0.085, 8, false),
        palette.bridgeRopeNatural
      );
      guideRope.castShadow = true;
      group.add(guideRope);
    }
  }

  // Progressive planks & vertical rope balusters knitting in from 0 -> 1!
  const planks: THREE.Mesh[] = [];
  const balusters: THREE.Mesh[] = [];
  const plankDepth = (length / spec.plankCount) * 0.84;
  const anchorPoints: THREE.Vector3[] = [];
  const bridgeColliders: WorldCollider[] = [];

  for (let i = 0; i < spec.plankCount; i++) {
    const t = (i + 0.5) / spec.plankCount;
    const p = spec.start.clone().lerp(spec.end, t);
    p.y += Math.sin(t * Math.PI) * spec.archLift;

    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, 0.26, plankDepth),
      palette.bridgePlank
    );
    plank.position.copy(p);
    plank.rotation.y = yaw;
    plank.castShadow = true;
    plank.receiveShadow = true;

    // Keep first & last end plank visible on guide-cable bridge so the gap reads unmistakably!
    const isStarter = Boolean(spec.showGuideCables && (i === 0 || i === spec.plankCount - 1));
    plank.userData.isStarter = isStarter;
    plank.scale.setScalar(isStarter ? 1 : 0.001);
    plank.visible = isStarter;
    group.add(plank);
    planks.push(plank);

    if (i % 2 === 0) {
      const railH = 1.24;
      for (const side of [-1, 1]) {
        const bal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, railH, 7),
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

  // Braided crimson handrails & under-deck suspension cables that knit in when restored
  const ropeMeshes: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    for (const hOff of [1.26, 0.62]) {
      const rPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14;
        const p = spec.start.clone().lerp(spec.end, t);
        p.addScaledVector(right, side * (spec.width * 0.5 + 0.15));
        p.y += hOff + Math.sin(t * Math.PI) * spec.archLift;
        rPts.push(p);
      }
      const rope = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 28, hOff > 1.0 ? 0.105 : 0.065, 8, false),
        hOff > 1.0 ? palette.bridgeRope : palette.whipStitch
      );
      rope.castShadow = true;
      rope.visible = false;
      rope.scale.setScalar(0.001);
      group.add(rope);
      ropeMeshes.push(rope);
    }
  }

  // Segmented walkable deck colliders following exact bridge sag/arch curve
  const colSegs = 6;
  for (let c = 0; c < colSegs; c++) {
    const t0 = c / colSegs;
    const t1 = (c + 1) / colSegs;
    const tm = (t0 + t1) * 0.5;
    const p0 = spec.start.clone().lerp(spec.end, t0);
    const p1 = spec.start.clone().lerp(spec.end, t1);
    const pm = spec.start.clone().lerp(spec.end, tm);
    pm.y += Math.sin(tm * Math.PI) * spec.archLift;

    const minX = Math.min(p0.x, p1.x) - spec.width * 0.55;
    const maxX = Math.max(p0.x, p1.x) + spec.width * 0.55;
    const minZ = Math.min(p0.z, p1.z) - spec.width * 0.55;
    const maxZ = Math.max(p0.z, p1.z) + spec.width * 0.55;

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
    radius: spec.radius ?? length * 0.5 + 5.2,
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
// MAIN WORLD BUILDER (v2 Stop-Motion Crocheted Diorama!)
// ============================================================================

export function buildWorld(scene: THREE.Scene, textures: TextileTextureLibrary): BuiltWorld {
  const root = new THREE.Group();
  root.name = 'TheLastThreadWorld';
  scene.add(root);

  const palette = createTextilePalette(textures);
  const terrain = new Terrain();
  const terrainMesh = terrain.buildMesh(palette.terrain);
  root.add(terrainMesh);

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
  const hangingCliffRopes: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const waterfallFoamPuffs: THREE.Mesh[] = [];
  const mistRibbons: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; phase: number }> = [];

  const H = (x: number, z: number) => terrain.getHeightAt(x, z);

  // Key landmark coordinates (elevated Spawn Overlook -> Great Tree Summit!)
  const spawnPosition = new THREE.Vector3(0, H(0, 98) + 0.15, 98);
  const greatTreePosition = new THREE.Vector3(0, H(0, -102), -102);
  const finaleAltarPosition = new THREE.Vector3(0, H(0, -86), -86);
  const waterfallPosition = new THREE.Vector3(104, 13.0, -10);

  excludeGrass.push({ x: 0, z: 98, r: 2.8 });
  excludeGrass.push({ x: 0, z: -86, r: 6.0 });
  excludeGrass.push({ x: 0, z: -102, r: 11.5 });

  // ==========================================================================
  // 1. WOVEN FABRIC TRAIL RUNNERS (subtle stitched paths leading North)
  // ==========================================================================
  root.add(
    buildWovenPathRunner(
      terrain,
      [
        [0, 72],
        [0, 63],
        [-1.5, 48],
        [0, 34],
        [0, 20],
      ],
      2.6,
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
  // 2. ICONIC GORGE WATERFALL, AZURE COAST WATERFALL, RIVERS & DRIFTING WOOL MIST
  // ==========================================================================
  // A) Valley Gorge Waterfall tumbling right beside the left end of the suspension bridge!
  const gorgeWaterfall = buildYarnWaterfall(
    new THREE.Vector3(-15.5, 11.0, 82.8),
    new THREE.Vector3(-10.5, WATER_LEVEL_VALLEY - 0.3, 80.6),
    5.6,
    palette.waterFallAlwaysMat
  );
  root.add(gorgeWaterfall);
  const gorgeSplash = buildWoolWaterfallSplash(
    palette,
    new THREE.Vector3(-10.5, WATER_LEVEL_VALLEY + 0.1, 80.5),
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

  // C) Broad Azure Lagoon & Winding Valley Gorge Stream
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
  for (let x = 68; x >= -66; x -= 6) {
    const z =
      x > 52
        ? THREE.MathUtils.lerp(50, terrain.getValleyStreamZ(x), (68 - x) / 16)
        : terrain.getValleyStreamZ(x);
    streamPts.push(new THREE.Vector3(x, WATER_LEVEL_VALLEY, z));
    streamWidths.push(x > 46 ? 9.5 : 8.0);
  }
  root.add(buildYarnStreamRibbon(streamPts, streamWidths, palette.waterRiverMat, 56));

  // D) Dreamy Drifting Cotton-Wool Canyon & Alpine Valley Mist Ribbons!
  const mistSpecs: Array<[number, number, number, number, number, number]> = [
    // Valley Canyon Gorge mist filling the chasm under the suspension bridge & waterfall!
    [-10, 4.6, 80.5, 28, 16, 0.08],
    [4, 5.4, 81.2, 32, 16, -0.05],
    [-2, 7.1, 80.8, 26, 13, 0.04],
    [18, 5.8, 82.0, 26, 15, -0.12],
    [-26, 6.0, 79.5, 26, 15, 0.14],
    // Midground foothills mist separating Valley/Village from Great Tree & snowy Alps!
    [-24, 13.5, -18, 44, 24, 0.18],
    [28, 13.8, -16, 46, 24, -0.15],
    [0, 11.2, -42, 38, 18, 0.0], // Unraveled Mountain Chasm mist!
    [-54, 6.2, 16, 20, 34, 0.08], // Emerald Forest ravine mist!
    // Distant alpine valley mist cradling the Great Tree hill & snow-capped peaks!
    [-46, 22.5, -108, 62, 30, 0.22],
    [48, 23.0, -106, 64, 30, -0.22],
    [76, 20.5, -62, 54, 28, -0.3],
    [-78, 21.0, -58, 54, 28, 0.28],
    [102, 5.2, -2, 22, 18, 0.4], // Azure Waterfall mist!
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
  // 3. COLORLESS VALLEY OVERLOOK — ICONIC FOREGROUND DIORAMA + SAGGING BRIDGE + RED SHRINE
  // ==========================================================================
  // Rich foreground crocheted moss cushions (with 3D backlit golden wool fuzz!), ferns & daisies/marigolds!
  const fgRng = seededRand(1997);
  const fgMossCoords: Array<[number, number, number]> = [
    [-4.8, 96.5, 1.55],
    [4.4, 96.8, 1.65],
    [-2.5, 93.4, 1.35],
    [3.2, 93.8, 1.45],
    [-7.2, 94.0, 1.8],
    [7.0, 94.5, 1.75],
    [-5.5, 100.5, 1.7],
    [5.8, 100.2, 1.65],
    [2.6, 102.2, 1.3],
    [-4.8, 103.5, 1.45],
    [-9.5, 97.5, 1.9],
    [9.4, 97.2, 1.85],
    [-6.2, 90.2, 1.45],
    [6.4, 90.5, 1.55],
    [10.2, 92.2, 1.7],
    [-10.5, 91.5, 1.65],
  ];
  for (let i = 0; i < fgMossCoords.length; i++) {
    const [mx, mz, mr] = fgMossCoords[i];
    const mc = buildMossCushion(palette, mr, 3000 + i * 17, i < 12, true);
    mc.position.set(mx, H(mx, mz) - 0.08, mz);
    mc.rotation.y = fgRng() * Math.PI * 2;
    root.add(mc);
  }

  // Arching crocheted teal-sage ferns along foreground ridge & cliff edge
  const fgFernCoords: Array<[number, number, number]> = [
    [-4.2, 95.2, 1.1],
    [3.8, 95.6, 1.15],
    [-6.0, 97.8, 1.25],
    [6.2, 98.4, 1.2],
    [2.6, 92.6, 1.0],
    [-3.1, 92.2, 1.05],
    [5.4, 93.2, 1.15],
    [-5.8, 92.8, 1.15],
    [8.0, 95.8, 1.3],
    [-8.2, 96.0, 1.25],
    [4.6, 101.2, 1.2],
    [-4.4, 101.0, 1.15],
    [7.8, 91.0, 1.1],
    [-7.6, 90.8, 1.1],
    [1.5, 90.8, 0.95],
    [-1.8, 91.0, 0.95],
    [11.0, 95.0, 1.35],
    [-11.2, 95.4, 1.3],
  ];
  for (let i = 0; i < fgFernCoords.length; i++) {
    const [fx, fz, sc] = fgFernCoords[i];
    const fern = buildCrochetedFern(palette, 3400 + i * 23, sc, true);
    fern.position.set(fx, H(fx, fz) - 0.02, fz);
    fern.rotation.y = fgRng() * Math.PI * 2;
    root.add(fern);
  }

  // Foreground chunky 3D knitted white daisies & golden marigolds blooming around Stitch!
  const fgFlowerCoords: Array<[number, number, 'daisy' | 'marigold']> = [
    [-2.4, 96.2, 'daisy'],
    [2.6, 96.4, 'marigold'],
    [3.5, 97.6, 'daisy'],
    [-3.6, 97.4, 'marigold'],
    [4.8, 95.2, 'daisy'],
    [-4.5, 94.6, 'daisy'],
    [1.9, 94.2, 'marigold'],
    [-1.8, 94.5, 'daisy'],
    [5.6, 98.0, 'marigold'],
    [-5.4, 98.8, 'daisy'],
    [2.8, 99.6, 'daisy'],
    [-2.6, 99.8, 'marigold'],
    [6.6, 93.8, 'marigold'],
    [-6.4, 93.5, 'daisy'],
    [4.2, 92.2, 'daisy'],
    [-4.0, 91.8, 'marigold'],
    [7.6, 96.8, 'daisy'],
    [-7.5, 96.5, 'marigold'],
    [0.9, 100.8, 'daisy'],
    [-1.2, 100.5, 'marigold'],
    [8.6, 94.2, 'daisy'],
    [-8.4, 94.0, 'marigold'],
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

  // Stitchable #1: Iconic Sagging Curved Rope-and-Plank Suspension Bridge across the Misty Gorge!
  stitchables.push(
    createStitchableBridge(root, palette, colliders, {
      id: 'valley_bridge',
      label: 'Broken Valley Bridge',
      biome: 'valley',
      start: new THREE.Vector3(0, H(0, 88.6) + 0.15, 88.6),
      end: new THREE.Vector3(0, H(0, 73.4) + 0.15, 73.4),
      width: 3.4,
      archLift: -1.15, // Realistic graceful downward suspension sag!
      plankCount: 15,
      radius: 12.0,
      showGuideCables: true,
    })
  );

  // Stitchable #2: Red Thread Awakening Shrine right beyond the canyon bridge!
  const redPos = new THREE.Vector3(0, H(0, 63), 63);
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

  // Cozy Crochet Lanterns flanking the Red Shrine trail (away from the open canyon overlook!)
  for (const [lx, lz, rot] of [
    [-4.6, 68, 0.15],
    [4.6, 68, Math.PI - 0.15],
    [-4.4, 54, 0.2],
    [4.4, 54, Math.PI - 0.2],
  ] as Array<[number, number, number]>) {
    const l = buildCrochetLantern(palette, 3.6);
    l.position.set(lx, H(lx, lz), lz);
    l.rotation.y = rot;
    root.add(l);
  }

  // ==========================================================================
  // 4. EMERALD FOREST (West — Crocheted Pines, Mushrooms, Root Bridge, Green Shrine)
  // ==========================================================================
  const forestArch = buildWelcomeArch(palette, 7.0, 5.6);
  forestArch.position.set(-34, H(-34, 15), 15);
  forestArch.rotation.y = Math.PI / 2;
  root.add(forestArch);

  // Stitchable #3: Emerald Woven Root Bridge across mossy ravine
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

  // Stitchable #4: Knitted Giant Mushroom Stairs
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

  // Stitchable #5: Green Thread Shrine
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

  // Forest moss cushions & crocheted ferns around the Green Shrine glade!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const fx = -76 + Math.cos(a) * 8.5;
    const fz = 12 + Math.sin(a) * 8.5;
    const fern = buildCrochetedFern(palette, 4100 + i * 19, 1.25, false);
    fern.position.set(fx, H(fx, fz), fz);
    fern.rotation.y = a;
    root.add(fern);
  }

  // Terraced Giant Knitted Platforming Mushrooms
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

  // Unravel Puzzle #1: Tangled Bramble-Yarn Barricade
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
  // 5. AZURE COAST (East — Suspension Bridge, Stepping Islands, Blue Shrine)
  // ==========================================================================
  const coastArch = buildWelcomeArch(palette, 7.0, 5.6);
  coastArch.position.set(36, H(36, 18), 18);
  coastArch.rotation.y = Math.PI / 2;
  root.add(coastArch);

  // Stitchable #6: Azure Broken Suspension Bridge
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

  // Stitchable #7: Blue Thread Shrine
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

  // Unravel Puzzle #2: Tangled Sea-Yarn Barrier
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
  // 6. AMBER VILLAGE (Central — 6 Knitted Cottages, Yellow Shrine, 9 Villagers!)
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
  // 7. UNRAVELED MOUNTAINS & SNOW-CAPPED KNITTED ALPINE PEAKS!
  // ==========================================================================
  const mountainArch = buildWelcomeArch(palette, 8.0, 6.2);
  mountainArch.position.set(0, H(0, -18), -18);
  root.add(mountainArch);

  // Stitchable #10: Mountain Chasm Sagging Suspension Bridge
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

  // Stitchable #11: Mountain Summit Stairs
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

  // Unravel Puzzle #3: Highland Wool Wall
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

  // Slope-hugging Climbable Knitted Cliff-Mats
  addClimbableCliffMat(root, terrain, palette, colliders, -21, -47, 3.6, 7.0);
  addClimbableCliffMat(root, terrain, palette, colliders, 21, -47, 3.6, 7.0);
  addClimbableCliffMat(root, terrain, palette, colliders, 16, -65, 3.8, 6.8);

  // Sculpted Unraveled Mountain Crags + Dramatic Distant Snow-Capped Knitted Alpine Ranges!
  const cragSpecs: Array<[number, number, number, number, boolean]> = [
    // Closer rocky Unraveled Mountain peaks with draped yarn
    [-36, -38, 8.6, 19.5, false],
    [37, -38, 8.8, 20.5, false],
    [-44, -64, 10.5, 25.5, false],
    [45, -62, 10.2, 24.5, false],
    [117, -21, 11.2, 25.0, false],
    [98, -24, 8.8, 19.5, false],
    // Distant Snow-Capped Knitted Alpine Skyline ringing the right & north horizon (reference!)
    [82, -124, 24.0, 48.0, true],
    [118, -108, 22.0, 44.0, true],
    [116, -68, 20.0, 38.0, true],
    [54, -138, 21.0, 40.0, true],
    [-58, -134, 23.0, 44.0, true],
    [-98, -118, 24.0, 47.0, true],
    [-118, -76, 21.0, 39.0, true],
    [-124, -22, 19.0, 35.0, true],
  ];
  for (let i = 0; i < cragSpecs.length; i++) {
    const [cx, cz, rad, h, snow] = cragSpecs[i];
    const cy = H(cx, cz);
    // Sink crag base deeply into hillside while preserving majestic peak height!
    const sink = snow ? 12.0 : 8.5;
    const builtCrag = buildKnittedMountainCrag(palette, rad * 1.08, h + sink, 4400 + i * 31, snow);
    builtCrag.group.position.set(cx, cy - sink, cz);
    builtCrag.group.rotation.y = i * 0.95;
    root.add(builtCrag.group);
    for (let r = 0; r < builtCrag.hangingRopes.length; r++) {
      hangingCliffRopes.push({ mesh: builtCrag.hangingRopes[r], phase: i * 1.4 + r * 0.9 });
    }
  }

  // ==========================================================================
  // 8. COLOSSAL GNARLED GREAT TREE OF THREADS (Autumn-Gold/Crimson Reference Crown!)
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
  // 10. 12 HAND-PLACED COLLECTIBLE GOLDEN YARN SKEINS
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
  // 11. LAYERED CROCHETED EVERGREEN PINE FORESTS + AUTUMN-GOLD DECIDUOUS TREES
  // ==========================================================================
  // Crocheted evergreen pines framing the foreground ridge, gorge cliffs, hills & forest!
  const pineSpecs: Array<[number, number, number, number, boolean?]> = [
    // Dramatic dark foreground pines framing the LEFT side of the opening canyon vista (reference!)
    [-13.5, 92.5, 12.2, 0, true],
    [-18.5, 86.5, 14.0, 0, true],
    [-23.0, 96.5, 13.2, 0],
    [-16.5, 102.0, 11.5, 0],
    [-28.0, 88.0, 14.5, 1],
    // Gorge north cliff & rolling pine hills visible across the suspension bridge!
    [-14.0, 71.0, 10.8, 0],
    [-19.5, 67.5, 11.6, 1],
    [-26.0, 62.0, 12.8, 0],
    [-16.0, 56.0, 10.4, 1],
    [14.5, 72.0, 9.8, 1],
    [22.0, 68.5, 11.2, 0],
    [29.5, 64.0, 12.0, 2],
    [18.0, 89.5, 10.5, 1],
    [26.5, 86.0, 12.2, 0],
    [34.0, 78.0, 11.6, 2],
    // Midground hills framing Amber Village & Great Tree foothills
    [-29.0, 42.0, 11.8, 0],
    [-22.0, 38.0, 10.6, 1],
    [28.0, 40.0, 11.2, 1],
    [35.0, 48.0, 12.4, 2],
    [-34.0, -24.0, 12.2, 0],
    [34.0, -22.0, 11.8, 1],
    [-26.0, -78.0, 12.6, 0],
    [26.0, -76.0, 12.4, 1],
    [-32.0, -96.0, 13.0, 2],
    [32.0, -94.0, 12.8, 2],
    // Emerald Forest dense crocheted evergreen pine cathedral!
    [-46.0, 36.0, 13.5, 0],
    [-58.0, 42.0, 15.0, 1],
    [-74.0, 44.0, 14.8, 0],
    [-96.0, 40.0, 14.0, 2],
    [-106.0, 22.0, 15.5, 0],
    [-104.0, 4.0, 14.5, 1],
    [-94.0, -12.0, 13.8, 0],
    [-76.0, -16.0, 13.0, 1],
    [-54.0, -14.0, 12.8, 0],
    [-44.0, 4.0, 11.8, 1],
    [-64.0, 8.0, 13.2, 0],
    [-86.0, 22.0, 14.2, 1],
    [-70.0, 24.0, 12.4, 2],
    [-88.0, 0.0, 13.6, 0],
    // Azure Coast breezy spruce-teal pines
    [45.0, 38.0, 10.6, 2],
    [54.0, 48.0, 11.4, 1],
    [76.0, 54.0, 11.0, 2],
    [104.0, 42.0, 11.8, 1],
    [114.0, 18.0, 12.2, 2],
    [56.0, -4.0, 11.4, 0],
    [78.0, -14.0, 12.0, 2],
  ];

  for (let i = 0; i < pineSpecs.length; i++) {
    const [tx, tz, th, toneIdx, fuzz] = pineSpecs[i];
    const ty = H(tx, tz);
    const pine = buildCrochetedPineTree(palette, 900 + i * 29, th, toneIdx, Boolean(fuzz));
    pine.position.set(tx, ty, tz);
    pine.rotation.y = (i * 1.618) % (Math.PI * 2);
    root.add(pine);
    excludeGrass.push({ x: tx, z: tz, r: th * 0.14 });
    addSolidCollider(
      colliders,
      new THREE.Vector3(tx, ty + th * 0.25, tz),
      new THREE.Vector3(th * 0.075, th * 0.28, th * 0.075),
      { active: true, surface: 'wood' }
    );
  }

  // Warm Autumn-Gold, Burnt-Orange & Crimson Knitted Deciduous Accent Trees (like reference foothills!)
  const autumnTreeSpecs: Array<[number, number, number, THREE.Material, boolean?]> = [
    [-27, 31, 9.2, palette.canopyGold, true],
    [28, 30, 9.5, palette.canopyOrange, true],
    [-29, -4, 9.8, palette.canopyCrimson],
    [29, -3, 9.6, palette.canopyGold],
    [-26, 17, 8.6, palette.canopyOrange],
    [27, 16, 8.8, palette.canopyCrimson],
    [-19, 48, 8.8, palette.canopyGold],
    [19, 52, 9.0, palette.canopyOrange],
    [-28, -22, 10.2, palette.canopyGold],
    [28, -22, 10.0, palette.canopyOrange],
    [-24, -112, 11.2, palette.canopyGold],
    [24, -112, 11.4, palette.canopyOrange],
  ];
  for (let i = 0; i < autumnTreeSpecs.length; i++) {
    const [tx, tz, th, cMat, fuzz] = autumnTreeSpecs[i];
    const ty = H(tx, tz);
    const tree = buildWoolTree(palette, 1900 + i * 37, th, cMat, palette.barkVillage, Boolean(fuzz));
    tree.position.set(tx, ty, tz);
    tree.rotation.y = (i * 2.1) % (Math.PI * 2);
    root.add(tree);
    excludeGrass.push({ x: tx, z: tz, r: th * 0.15 });
    addSolidCollider(
      colliders,
      new THREE.Vector3(tx, ty + th * 0.28, tz),
      new THREE.Vector3(th * 0.08, th * 0.3, th * 0.08),
      { active: true, surface: 'wood' }
    );
  }

  // Cable-Knit Mossy Boulders (including iconic foreground ridge boulders!)
  const rockSpecs: Array<[number, number, number, boolean]> = [
    [4.6, 95.4, 0.95, true],
    [-5.4, 95.8, 1.05, true],
    [-10.5, 86.5, 2.0, true],
    [10.8, 86.0, 1.85, true],
    [-14.5, 74.0, 2.2, true],
    [14.2, 72.5, 2.0, true],
    [-42, 24, 2.2, true],
    [-59, 10, 2.4, true],
    [-82, 17, 1.9, true],
    [54, 28, 2.1, true],
    [66, 35, 1.8, true],
    [84, 12, 2.0, true],
    [98, 6, 2.6, true],
    [102, 26, 2.3, true],
    [-12, -26, 2.2, true],
    [13, -27, 2.4, true],
    [-15, -52, 2.5, true],
    [16, -54, 2.3, true],
    [-18, -88, 2.4, true],
    [18, -88, 2.2, true],
  ];
  for (let i = 0; i < rockSpecs.length; i++) {
    const [rx, rz, rad, cable] = rockSpecs[i];
    const ry = H(rx, rz);
    const rock = buildWoundYarnRock(palette, rad, 1400 + i * 19, cable);
    rock.position.set(rx, ry, rz);
    root.add(rock);
    excludeGrass.push({ x: rx, z: rz, r: rad * 1.1 });
    if (rad > 1.2) {
      addSolidCollider(
        colliders,
        new THREE.Vector3(rx, ry + rad * 0.42, rz),
        new THREE.Vector3(rad * 0.78, rad * 0.52, rad * 0.78),
        { active: true, walkable: true, surface: 'wool' }
      );
    }
  }

  // Additional blooming 3D knitted daisies, marigolds & wildflowers across all biomes!
  const flowerRng = seededRand(7777);
  const flowerClusters: Array<[number, number, number, number]> = [
    [0, 62, 16, 12],
    [-76, 12, 26, 26],
    [-58, 28, 18, 12],
    [0, 14, 24, 14],
    [62, 34, 16, 8],
    [0, -96, 18, 10],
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
  // 12. INSTANCED WOOLEN GRASS FIELD (20,000 plush 5-blade arched wool tufts!)
  // ==========================================================================
  const grassField = buildWoolGrassField(terrain, palette, excludeGrass, 20000);
  root.add(grassField.mesh);

  // ==========================================================================
  // 13. GOLDEN-HOUR SUNSET SKY DOME, WOOL CLOUDS, SUN ORB, GOD RAYS & LINT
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
      Math.max(500, Math.floor(grassField.maxCount * presetCfg.grassRatio * Math.min(1.0, densityMult)))
    );
    if (targetGrass !== lastGrassTarget) {
      grassField.mesh.count = targetGrass;
      lastGrassTarget = targetGrass;
    }

    // Drift fluffy wool clouds smoothly across the sunset sky
    for (let i = 0; i < sky.clouds.length; i++) {
      const c = sky.clouds[i];
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 180) c.mesh.position.x = -180;
      c.mesh.position.y = c.baseY + Math.sin(elapsed * 0.45 + c.phase) * 0.85;
    }

    // Gently drift cotton-wool canyon mist ribbons
    for (let i = 0; i < mistRibbons.length; i++) {
      const mr = mistRibbons[i];
      mr.mesh.position.x = mr.baseX + Math.sin(elapsed * 0.16 + mr.phase) * 2.8;
      mr.mesh.position.y = mr.baseY + Math.cos(elapsed * 0.24 + mr.phase) * 0.35;
    }

    sky.sunOrb.rotation.y = elapsed * 0.04;

    for (let i = 0; i < smokePuffs.length; i++) {
      const sp = smokePuffs[i];
      const phase = (sp.userData.phase as number) || 0;
      const baseY = (sp.userData.baseY as number) || sp.position.y;
      const cycle = (elapsed * 0.55 + phase) % 3.0;
      sp.position.y = baseY + cycle * 0.45;
      const s = 0.75 + Math.sin((cycle / 3.0) * Math.PI) * 0.45;
      sp.scale.setScalar(s);
    }

    // Smoothly bloom flowers when Green wave reaches them (foreground daisies stay open!)
    const greenOrig = colorWaveState.origins.green;
    const greenRad = colorWaveState.radii.green;
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      let bloomFactor = f.alwaysOpen ? 0.92 : 0;
      if (greenRad > 0.2) {
        const dist = Math.hypot(f.worldPos.x - greenOrig.x, f.worldPos.z - greenOrig.z);
        bloomFactor = Math.max(
          bloomFactor,
          THREE.MathUtils.clamp((greenRad - dist + 4.0) / 8.0, 0, 1)
        );
      }
      const targetScale = THREE.MathUtils.lerp(0.34, 1.15, bloomFactor) * f.baseScale;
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

    for (let i = 0; i < hangingCliffRopes.length; i++) {
      const hr = hangingCliffRopes[i];
      hr.mesh.rotation.z = Math.sin(elapsed * 0.85 + hr.phase) * 0.08;
    }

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
      fp.position.y = by + Math.sin(elapsed * 2.4 + ph) * 0.24 * Math.max(0.45, blueActive);
      const sc = 0.92 + Math.sin(elapsed * 2.1 + ph * 1.3) * 0.13;
      fp.scale.setScalar(sc);
    }

    // Awaken Amber Village villagers when Yellow returns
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
