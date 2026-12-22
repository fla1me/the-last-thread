import * as THREE from 'three';
import type { ColorWaveState } from '../types';
import type { BuiltWorld } from '../world/WorldBuilder';
import type { PlayerController } from '../character/PlayerController';
import type { StitchModel } from '../character/StitchModel';
import type { ThirdPersonCamera } from '../character/ThirdPersonCamera';
import type { AudioEngine } from '../audio/AudioEngine';
import { addWoolFuzzShells } from '../materials/TextileMaterials';

export interface FinaleCallbacks {
  onCutsceneDof?: (strength: number) => void;
  onComplete?: () => void;
}

const FINALE_END_TIME = 26.2;
const RIBBON_SEGMENTS = 64;
const RIBBON_RADIAL = 7;

const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _stitchPos = new THREE.Vector3();
const _ribbonPt = new THREE.Vector3();
const _tmpTan = new THREE.Vector3();
const _tmpNorm = new THREE.Vector3();
const _tmpBinorm = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _altUp = new THREE.Vector3(1, 0, 0);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export class FinaleDirector {
  private readonly scene: THREE.Scene;
  private readonly world: BuiltWorld;
  private readonly player: PlayerController;
  private readonly stitchModel: StitchModel;
  private readonly camera: ThirdPersonCamera;
  private readonly audio: AudioEngine;
  private readonly colorWaveState: ColorWaveState;
  private readonly callbacks: FinaleCallbacks;

  private active = false;
  private ended = false;
  private elapsed = 0;
  private caption = '';
  private crownBurstFired = false;

  // Finale-exclusive 3D theatrical props
  private readonly finaleGroup = new THREE.Group();
  private readonly ascendingRibbonMesh: THREE.Mesh;
  private readonly ascendingRibbonGeo: THREE.BufferGeometry;
  private readonly ascendingRibbonPos: Float32Array;
  private readonly ascendingRibbonNorm: Float32Array;
  private readonly ascendingRibbonMat: THREE.MeshStandardMaterial;

  private readonly crownOrb: THREE.Mesh;
  private readonly crownRing: THREE.Mesh;
  private readonly crownLight: THREE.PointLight;
  private readonly burstPoints: THREE.Points;
  private readonly burstPositions: Float32Array;
  private readonly burstVelocities: Float32Array;
  private readonly burstCount = 160;

  // Phase 4 Epilogue vignette in Amber Village square
  private readonly epilogueGroup = new THREE.Group();
  private readonly epilogueYarnBall: THREE.Mesh;
  private readonly epilogueMiniStitch: THREE.Group;
  private readonly needleLeft: THREE.Mesh;
  private readonly needleRight: THREE.Mesh;
  private readonly epilogueLight: THREE.PointLight;
  private childLeftArm: THREE.Object3D | null = null;
  private childRightArm: THREE.Object3D | null = null;
  private childBasketBall: THREE.Object3D | null = null;

  // Curated Phase 3 flyover curves
  private readonly flyoverPosCurve: THREE.CatmullRomCurve3;
  private readonly flyoverLookCurve: THREE.CatmullRomCurve3;

  // Saved altar start pose for Stitch
  private readonly stitchStartPos = new THREE.Vector3();
  private readonly stitchForwardPos = new THREE.Vector3();
  private readonly epilogueAnchor = new THREE.Vector3();
  private epilogueYaw = -0.55;

  constructor(
    scene: THREE.Scene,
    world: BuiltWorld,
    player: PlayerController,
    stitchModel: StitchModel,
    camera: ThirdPersonCamera,
    audio: AudioEngine,
    colorWaveState: ColorWaveState,
    callbacks: FinaleCallbacks = {}
  ) {
    this.scene = scene;
    this.world = world;
    this.player = player;
    this.stitchModel = stitchModel;
    this.camera = camera;
    this.audio = audio;
    this.colorWaveState = colorWaveState;
    this.callbacks = callbacks;

    this.finaleGroup.name = 'FinaleDirectorFX';
    this.finaleGroup.visible = false;

    // 1. Pre-allocated dynamic ascending crimson ribbon spiraling up the Great Tree trunk
    const ringVerts = RIBBON_RADIAL + 1;
    const vertCount = (RIBBON_SEGMENTS + 1) * ringVerts;
    this.ascendingRibbonPos = new Float32Array(vertCount * 3);
    this.ascendingRibbonNorm = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices: number[] = [];

    for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
      for (let j = 0; j <= RIBBON_RADIAL; j++) {
        const idx = i * ringVerts + j;
        uvs[idx * 2] = (i / RIBBON_SEGMENTS) * 16;
        uvs[idx * 2 + 1] = j / RIBBON_RADIAL;
      }
    }
    for (let i = 0; i < RIBBON_SEGMENTS; i++) {
      for (let j = 0; j < RIBBON_RADIAL; j++) {
        const a = i * ringVerts + j;
        const b = (i + 1) * ringVerts + j;
        const c = (i + 1) * ringVerts + (j + 1);
        const d = i * ringVerts + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    this.ascendingRibbonGeo = new THREE.BufferGeometry();
    this.ascendingRibbonGeo.setAttribute('position', new THREE.BufferAttribute(this.ascendingRibbonPos, 3));
    this.ascendingRibbonGeo.setAttribute('normal', new THREE.BufferAttribute(this.ascendingRibbonNorm, 3));
    this.ascendingRibbonGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.ascendingRibbonGeo.setIndex(indices);

    this.ascendingRibbonMat = new THREE.MeshStandardMaterial({
      color: '#c4241e',
      emissive: '#ff4a36',
      emissiveIntensity: 1.35,
      roughness: 0.72,
      metalness: 0.0,
    });

    this.ascendingRibbonMesh = new THREE.Mesh(this.ascendingRibbonGeo, this.ascendingRibbonMat);
    this.ascendingRibbonMesh.frustumCulled = false;
    this.ascendingRibbonMesh.visible = false;
    addWoolFuzzShells(this.ascendingRibbonMesh, {
      color: '#d42c22',
      rimColor: '#ffda7a',
      length: 0.045,
      layers: 3,
      density: 1.0,
      opacity: 0.65,
      colorChannel: 'always',
    });
    this.finaleGroup.add(this.ascendingRibbonMesh);

    // 2. Luminous Great Tree Crown Bloom + Shockwave Ring + Burst Particles (centered in the v2 umbrella canopy at y+35)
    const crownCenter = this.world.greatTreePosition.clone().add(new THREE.Vector3(0, 35, 0));

    this.crownOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.8, 2),
      new THREE.MeshBasicMaterial({
        color: '#ff9668',
        transparent: true,
        opacity: 0,
      })
    );
    this.crownOrb.position.copy(crownCenter);
    this.finaleGroup.add(this.crownOrb);

    this.crownRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.0, 0.45, 10, 40),
      new THREE.MeshBasicMaterial({
        color: '#ffe08a',
        transparent: true,
        opacity: 0,
      })
    );
    this.crownRing.rotation.x = Math.PI / 2;
    this.crownRing.position.copy(crownCenter);
    this.finaleGroup.add(this.crownRing);

    this.crownLight = new THREE.PointLight('#ff8f66', 0, 90, 1.4);
    this.crownLight.position.copy(crownCenter);
    this.finaleGroup.add(this.crownLight);

    // Deterministic burst particles (works both live and on setTime(sec) scrubbing!)
    this.burstPositions = new Float32Array(this.burstCount * 3);
    this.burstVelocities = new Float32Array(this.burstCount * 3);
    const burstColors = new Float32Array(this.burstCount * 3);
    const palette = [
      new THREE.Color('#ff4f42'),
      new THREE.Color('#ffd86e'),
      new THREE.Color('#66e38f'),
      new THREE.Color('#66ccff'),
    ];
    for (let i = 0; i < this.burstCount; i++) {
      // Deterministic golden-angle sphere spread
      const frac = i / this.burstCount;
      const phi = Math.acos(1 - 2 * frac);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const speed = 7.0 + (i % 7) * 2.2;
      this.burstVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      this.burstVelocities[i * 3 + 1] = Math.cos(phi) * speed * 0.75 + 2.8;
      this.burstVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      const c = palette[i % palette.length];
      burstColors[i * 3] = c.r;
      burstColors[i * 3 + 1] = c.g;
      burstColors[i * 3 + 2] = c.b;
    }

    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(this.burstPositions, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));

    this.burstPoints = new THREE.Points(
      burstGeo,
      new THREE.PointsMaterial({
        size: 0.95,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.burstPoints.frustumCulled = false;
    this.finaleGroup.add(this.burstPoints);

    // 3. Phase 4 Epilogue Scene in Amber Village Square
    const epPos = this.world.epilogueVillagerPosition
      ? this.world.epilogueVillagerPosition.clone()
      : new THREE.Vector3(4.4, this.world.terrain.getHeightAt(4.4, 15.2), 15.2);
    epPos.y = this.world.terrain.getHeightAt(epPos.x, epPos.z);
    this.epilogueAnchor.copy(epPos);

    const childNpc = this.world.villagers.find((v) => v.isChild);
    if (childNpc) {
      this.epilogueYaw = childNpc.mesh.rotation.y;
      this.childLeftArm = childNpc.mesh.getObjectByName('leftArm') ?? null;
      this.childRightArm = childNpc.mesh.getObjectByName('rightArm') ?? null;
      this.childBasketBall = childNpc.mesh.getObjectByName('finaleRedYarnBall') ?? null;
    }

    this.epilogueGroup.position.copy(this.epilogueAnchor);
    this.epilogueGroup.rotation.y = this.epilogueYaw;
    this.epilogueGroup.visible = false;

    // Textured wool crimson material (uses world textile palette so yarn reads genuinely knitted!)
    const texturedRedMat = this.world.palette?.shrineChannelMats?.red ?? new THREE.MeshStandardMaterial({
      color: '#c42428',
      emissive: '#6e1616',
      emissiveIntensity: 0.35,
      roughness: 0.88,
    });

    // Delicate knitted spare red yarn ball tucked neatly beside the child's basket (well above subtitle area)
    this.epilogueYarnBall = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), texturedRedMat);
    this.epilogueYarnBall.position.set(0.24, 0.088, 0.27);
    this.epilogueYarnBall.castShadow = true;
    addWoolFuzzShells(this.epilogueYarnBall, {
      color: '#c4241e',
      rimColor: '#ffd47a',
      length: 0.011,
      layers: 2,
      density: 1.0,
      opacity: 0.62,
      colorChannel: 'always',
    });
    for (let b = 0; b < 4; b++) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.013, 6, 18), texturedRedMat);
      band.rotation.set(b * 0.92, b * 0.65, 0.35);
      this.epilogueYarnBall.add(band);
    }
    this.epilogueGroup.add(this.epilogueYarnBall);

    // Tiny wooden knitting needles anchored right to the child's mitten hands (bodyRoot scale=0.68 -> hands at y~0.44, z~0.22)
    const needleMat = new THREE.MeshStandardMaterial({ color: '#b5804b', roughness: 0.58 });
    const needleTipMat = new THREE.MeshStandardMaterial({ color: '#d8b480', roughness: 0.45 });
    const needleGeo = new THREE.CylinderGeometry(0.008, 0.004, 0.34, 8);
    const knobGeo = new THREE.SphereGeometry(0.015, 8, 8);

    this.needleLeft = new THREE.Mesh(needleGeo, needleMat);
    const knobL = new THREE.Mesh(knobGeo, needleTipMat);
    knobL.position.y = -0.17;
    this.needleLeft.add(knobL);
    this.needleLeft.position.set(-0.125, 0.455, 0.225);
    this.needleLeft.rotation.set(0.42, 0.15, -0.68);

    this.needleRight = new THREE.Mesh(needleGeo, needleMat);
    const knobR = new THREE.Mesh(knobGeo, needleTipMat);
    knobR.position.y = -0.17;
    this.needleRight.add(knobR);
    this.needleRight.position.set(0.125, 0.455, 0.225);
    this.needleRight.rotation.set(0.42, -0.15, 0.68);
    this.epilogueGroup.add(this.needleLeft, this.needleRight);

    // Miniature new knitted red Stitch doll rising right out of the child's woven basket between the needles!
    this.epilogueMiniStitch = this.buildMiniStitchFigure(texturedRedMat);
    this.epilogueMiniStitch.position.set(0, 0.46, 0.235);
    this.epilogueMiniStitch.scale.setScalar(0.01);
    this.epilogueGroup.add(this.epilogueMiniStitch);

    this.epilogueLight = new THREE.PointLight('#ffbd7a', 1.6, 5.5, 1.8);
    this.epilogueLight.position.set(0.08, 1.05, 0.68);
    this.epilogueGroup.add(this.epilogueLight);

    this.finaleGroup.add(this.epilogueGroup);
    this.scene.add(this.finaleGroup);

    // 4. Phase 3 sweeping cinematic flyover spline across v3 misty gorge, spruce forest, coast waterfall, village & lacy Great Tree!
    this.flyoverPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-42, 26, 40),  // Sweep into lush instanced spruce Emerald Forest
      new THREE.Vector3(-68, 22, 24),  // Over Emerald Shrine & giant knitted mushrooms
      new THREE.Vector3(-6, 21, 92),   // Dramatic glide over the misty Valley Gorge, angled suspension bridge & waterfall!
      new THREE.Vector3(64, 24, 36),   // Sweep over sparkling Azure Coast lagoon
      new THREE.Vector3(82, 22, 8),    // Close pass by cascading Azure Coast twin waterfalls
      new THREE.Vector3(24, 18, 26),   // Warm glide over upgraded Amber Village cottages & lanterns
      new THREE.Vector3(-12, 26, -30), // Dramatic ascent over Unraveled Mountains toward Great Tree
      new THREE.Vector3(18, 46, -46),  // Grand heroic sunset view of the lacy 1,650-tuft Great Tree & snowy alpine range!
    ]);

    this.flyoverLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-76, 13, 12),  // Emerald Forest sanctuary
      new THREE.Vector3(-82, 11, 16),  // Forest glade
      new THREE.Vector3(-5, 9, 77),    // Valley Gorge sagging suspension bridge & waterfall
      new THREE.Vector3(96, 12, -2),   // Lagoon & Waterfall amphitheater
      new THREE.Vector3(106, 16, -14), // Cascading Coast Waterfall
      new THREE.Vector3(0, 10, 12),    // Amber Village square & waving villagers
      new THREE.Vector3(0, 40, -102),  // Great Tree gnarled oak trunk
      new THREE.Vector3(0, 56, -102),  // Great Tree backlit lacy autumn crown
    ]);
  }

  private buildMiniStitchFigure(redMat: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), redMat);
    torso.scale.set(0.95, 1.15, 0.88);
    torso.position.y = 0.12;
    addWoolFuzzShells(torso, {
      color: '#c4241e',
      rimColor: '#ffd47a',
      length: 0.010,
      layers: 2,
      density: 1.0,
      opacity: 0.6,
      colorChannel: 'always',
    });
    g.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), redMat);
    head.position.y = 0.28;
    addWoolFuzzShells(head, {
      color: '#c4241e',
      rimColor: '#ffd47a',
      length: 0.010,
      layers: 2,
      density: 1.0,
      opacity: 0.62,
      colorChannel: 'always',
    });
    g.add(head);

    const eyeMat = new THREE.MeshStandardMaterial({ color: '#181414', roughness: 0.15 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
    eyeL.position.set(-0.036, 0.29, 0.088);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.036;
    g.add(eyeL, eyeR);

    const armGeo = new THREE.CapsuleGeometry(0.026, 0.09, 4, 8);
    const armL = new THREE.Mesh(armGeo, redMat);
    armL.position.set(-0.11, 0.14, 0.02);
    armL.rotation.z = 0.45;
    const armR = new THREE.Mesh(armGeo, redMat);
    armR.position.set(0.11, 0.14, 0.02);
    armR.rotation.z = -0.45;
    g.add(armL, armR);

    return g;
  }

  public isActive(): boolean {
    return this.active;
  }

  public isEnded(): boolean {
    return this.ended;
  }

  public getCaption(): string {
    return this.caption;
  }

  public getElapsed(): number {
    return this.elapsed;
  }

  public start(): void {
    this.active = true;
    this.ended = false;
    this.elapsed = 0;
    this.caption = '';
    this.crownBurstFired = false;

    // Ensure Green, Blue, Yellow are vibrant for the finale & villagers awakened
    const channels: Array<'green' | 'blue' | 'yellow'> = ['green', 'blue', 'yellow'];
    for (const ch of channels) {
      this.colorWaveState.unlocked[ch] = true;
      this.colorWaveState.targets[ch] = 260;
      this.colorWaveState.radii[ch] = 260;
    }
    for (let i = 0; i < this.world.villagers.length; i++) {
      this.world.villagers[i].awakened = true;
    }

    // Position Stitch right before the Great Tree altar facing North toward the Great Tree trunk
    const altar = this.world.finaleAltarPosition;
    const tree = this.world.greatTreePosition;
    const dirToTree = new THREE.Vector3(tree.x - altar.x, 0, tree.z - altar.z).normalize();

    const startX = altar.x - dirToTree.x * 2.1;
    const startZ = altar.z - dirToTree.z * 2.1;
    const startY = this.world.terrain.getHeightAt(startX, startZ);
    this.stitchStartPos.set(startX, startY, startZ);

    const fwdX = altar.x - dirToTree.x * 0.2;
    const fwdZ = altar.z - dirToTree.z * 0.2;
    const fwdY = this.world.terrain.getHeightAt(fwdX, fwdZ);
    this.stitchForwardPos.set(fwdX, fwdY, fwdZ);

    const yawToTree = Math.atan2(dirToTree.x, dirToTree.z);
    this.player.setControlEnabled(false);
    this.player.teleport(startX, startY, startZ, yawToTree);
    this.player.setForcedAnimState('idle', 0);
    this.stitchModel.setUnravelProgress(0);

    this.camera.exitPointerLock();
    this.finaleGroup.visible = true;
    this.audio.setFinaleMode(true, 0);

    this.evaluateAtTime(0);
  }

  public stop(restoreStitch = true): void {
    if (!this.active && !this.ended) return;
    this.active = false;
    this.ended = false;
    this.caption = '';
    this.finaleGroup.visible = false;
    this.ascendingRibbonMesh.visible = false;
    this.epilogueGroup.visible = false;

    this.audio.setFinaleMode(false, 0);
    this.callbacks.onCutsceneDof?.(0);
    if (this.childLeftArm) this.childLeftArm.rotation.set(0, 0, 0);
    if (this.childRightArm) this.childRightArm.rotation.set(0, 0, 0);
    if (this.childBasketBall) this.childBasketBall.visible = true;

    if (restoreStitch) {
      this.stitchModel.setUnravelProgress(0);
      this.stitchModel.setStitchGlow(0);
      this.player.setForcedAnimState(null, 0);
      this.player.setControlEnabled(true);
      this.camera.releaseCinematic(0.6);
    }
  }

  public update(dt: number): void {
    if (!this.active) return;
    const safeDt = Math.min(dt, 0.08);
    this.elapsed += safeDt;
    this.evaluateAtTime(this.elapsed);
  }

  /** Deterministic scrubber used by DebugAPI (`window.__TLT__.setFinaleTime(sec)`) */
  public setTime(sec: number): void {
    if (!this.active) {
      this.start();
    }
    this.elapsed = Math.max(0, sec);
    this.audio.setFinaleMode(true, this.elapsed);
    this.evaluateAtTime(this.elapsed);
  }

  private evaluateAtTime(t: number): void {
    const altar = this.world.finaleAltarPosition;
    const tree = this.world.greatTreePosition;

    // Pulse the altar socket & red core strands softly
    if (this.world.greatTree?.altarSocket) {
      this.world.greatTree.altarSocket.rotation.z = t * 0.9;
      const pulse = 1.0 + 0.08 * Math.sin(t * 4.0);
      this.world.greatTree.altarSocket.scale.setScalar(pulse);
    }

    // ==================== PHASE 1 (0 - 6s): Great Tree Altar Orbit ====================
    if (t < 6.0) {
      const p = t / 6.0;
      const ease = easeInOutCubic(p);

      this.player.setForcedAnimState('idle', 0);
      this.stitchModel.setUnravelProgress(0);
      this.stitchModel.root.position.copy(this.stitchStartPos);

      this.ascendingRibbonMesh.visible = false;
      this.epilogueGroup.visible = false;
      this.updateCrownBloom(0);

      // Slow poetic south-side arc around Stitch framing both Stitch and the colossal Great Tree behind
      const angle = -0.68 + ease * 1.18;
      const radius = 6.2 + ease * 1.2;
      _camPos.set(
        this.stitchStartPos.x + Math.sin(angle) * radius,
        this.stitchStartPos.y + 1.85 + ease * 1.1,
        this.stitchStartPos.z + Math.cos(angle) * radius
      );
      _camLook.set(
        THREE.MathUtils.lerp(this.stitchStartPos.x, tree.x, 0.35),
        this.stitchStartPos.y + 2.2 + ease * 3.8,
        THREE.MathUtils.lerp(this.stitchStartPos.z, tree.z, 0.42)
      );
      this.camera.setCameraPose(_camPos, _camLook, 48);
      this.callbacks.onCutsceneDof?.(0.36);

      this.caption = t >= 0.45 && t <= 5.7 ? 'One last red thread is missing...' : '';
      return;
    }

    // ==================== PHASE 2 (6 - 13s): Stitch Unravels into the Great Tree ====================
    if (t < 13.0) {
      const phaseT = t - 6.0; // 0..7s
      const stepFrac = easeInOutCubic(Math.min(1, phaseT / 1.4));

      // Stitch steps gently forward toward the altar core (dedicated _stitchPos never overwritten!)
      _stitchPos.lerpVectors(this.stitchStartPos, this.stitchForwardPos, stepFrac);
      this.stitchModel.root.position.copy(_stitchPos);

      // Unravel Stitch smoothly from feet upward (t = 6.9s -> 11.7s)
      const unravelT = smoothstep(0.9, 5.7, phaseT);
      this.player.setForcedAnimState(phaseT < 0.7 ? 'walk' : 'unravel', unravelT);
      this.stitchModel.setUnravelProgress(unravelT);
      this.stitchModel.setStitchGlow(0.4 + unravelT * 1.6);

      // Ascending radiant crimson ribbon climbs from Stitch around Great Tree trunk to the crown!
      const ribbonFrac = smoothstep(1.1, 6.2, phaseT);
      if (ribbonFrac > 0.01) {
        this.updateAscendingRibbon(_stitchPos, tree, ribbonFrac, t);
      } else {
        this.ascendingRibbonMesh.visible = false;
      }

      // Crown burst when the crimson ribbon reaches the canopy (~12.1s)
      const burstElapsed = Math.max(0, phaseT - 6.0);
      this.updateCrownBloom(burstElapsed);
      if (burstElapsed > 0.05 && !this.crownBurstFired) {
        this.crownBurstFired = true;
        this.colorWaveState.origins.red.copy(tree);
        this.colorWaveState.unlocked.red = true;
        this.colorWaveState.targets.red = 260;
        this.audio.playColorWave('red');
      }

      // Heroic south-side pullback framing BOTH Stitch unraveling at the altar AND the full 1,650-tuft lacy Great Tree!
      const pullT = easeInOutCubic(smoothstep(0.0, 6.6, phaseT));
      const camX = THREE.MathUtils.lerp(5.4, 18.0, pullT);
      const camY = altar.y + THREE.MathUtils.lerp(3.2, 21.0, pullT);
      const camZ = altar.z + THREE.MathUtils.lerp(16.0, 40.0, pullT);
      _camPos.set(camX, Math.max(camY, this.world.terrain.getHeightAt(camX, camZ) + 2.8), camZ);

      _camLook.set(
        THREE.MathUtils.lerp(_stitchPos.x, tree.x, 0.5 + pullT * 0.5),
        THREE.MathUtils.lerp(_stitchPos.y + 3.4, tree.y + 29.0, pullT),
        THREE.MathUtils.lerp(_stitchPos.z - 4.0, tree.z, pullT)
      );

      this.camera.setCameraPose(_camPos, _camLook, THREE.MathUtils.lerp(48, 55, pullT));
      this.callbacks.onCutsceneDof?.(THREE.MathUtils.lerp(0.32, 0.12, pullT));
      this.epilogueGroup.visible = false;

      this.caption =
        phaseT >= 0.45 && phaseT <= 6.2
          ? 'To mend a fading world, one must give their own thread.'
          : '';
      return;
    }

    // Ensure full red wave is glowing by Phase 3
    this.colorWaveState.unlocked.red = true;
    this.colorWaveState.targets.red = 260;
    this.colorWaveState.radii.red = Math.max(this.colorWaveState.radii.red, 260);
    this.stitchModel.setUnravelProgress(1);
    this.updateAscendingRibbon(this.stitchForwardPos, tree, 1.0, t);
    this.updateCrownBloom(t - 12.0);

    // ==================== PHASE 3 (13 - 21s): Sweeping World Flyover ====================
    if (t < 21.0) {
      const flyT = (t - 13.0) / 8.0; // 0..1
      const smoothFly = THREE.MathUtils.clamp(flyT, 0, 1);
      this.flyoverPosCurve.getPoint(smoothFly, _camPos);
      this.flyoverLookCurve.getPoint(smoothFly, _camLook);

      // Gentle breathing altitude safety check
      const groundH = this.world.terrain.getHeightAt(_camPos.x, _camPos.z);
      _camPos.y = Math.max(_camPos.y, groundH + 5.0);

      this.camera.setCameraPose(_camPos, _camLook, 54);
      this.callbacks.onCutsceneDof?.(0.12);
      this.epilogueGroup.visible = false;

      if (t >= 13.4 && t < 17.2) {
        this.caption = 'Color returns to every valley, forest, and shore...';
      } else if (t >= 17.5 && t < 20.6) {
        this.caption = 'Every seam mended. Every heart awakened.';
      } else {
        this.caption = '';
      }
      return;
    }

    // ==================== PHASE 4 (21 - 26.2s): Amber Village Epilogue ====================
    this.epilogueGroup.visible = true;
    const epT = Math.min(1, (t - 21.0) / 5.0);
    const knitT = easeInOutCubic(smoothstep(0.08, 0.88, epT));

    // Pose child villager's mitten arms forward holding the wooden knitting needles!
    const knitBob = Math.sin(t * 7.5);
    if (this.childLeftArm) {
      this.childLeftArm.rotation.set(-0.78 + knitBob * 0.08, 0.18, -0.22);
    }
    if (this.childRightArm) {
      this.childRightArm.rotation.set(-0.78 - knitBob * 0.08, -0.18, 0.22);
    }
    if (this.childBasketBall) {
      this.childBasketBall.scale.setScalar(Math.max(0.45, 1.0 - knitT * 0.52));
    }

    // Animate small spare red yarn ball gently rolling + knitting needles weaving + mini Stitch forming!
    this.epilogueYarnBall.rotation.z = -t * 1.1;
    this.epilogueYarnBall.rotation.x = t * 0.55;

    this.needleLeft.rotation.z = -0.68 + knitBob * 0.12;
    this.needleRight.rotation.z = 0.68 - knitBob * 0.12;
    this.needleLeft.position.y = 0.455 + knitBob * 0.014;
    this.needleRight.position.y = 0.455 - knitBob * 0.014;

    const miniScale = Math.max(0.01, knitT * 0.72);
    this.epilogueMiniStitch.scale.setScalar(miniScale);
    this.epilogueMiniStitch.position.y = 0.44 + knitT * 0.06;
    this.epilogueMiniStitch.rotation.y = Math.sin(t * 1.3) * 0.22;
    this.epilogueLight.intensity = 1.45 + 0.45 * Math.sin(t * 3.5);

    // Warm intimate close-up keeping child, basket, needles & tiny Stitch in upper-middle safe area above captions
    const push = easeInOutCubic(epT);
    const sinY = Math.sin(this.epilogueYaw);
    const cosY = Math.cos(this.epilogueYaw);
    const locX = THREE.MathUtils.lerp(0.85, 0.45, push);
    const locY = THREE.MathUtils.lerp(1.12, 0.88, push);
    const locZ = THREE.MathUtils.lerp(2.55, 1.72, push);
    _camPos.set(
      this.epilogueAnchor.x + locX * cosY + locZ * sinY,
      this.epilogueAnchor.y + locY,
      this.epilogueAnchor.z - locX * sinY + locZ * cosY
    );
    const targetZ = 0.18;
    _camLook.set(
      this.epilogueAnchor.x + targetZ * sinY,
      this.epilogueAnchor.y + 0.54,
      this.epilogueAnchor.z + targetZ * cosY
    );
    this.camera.setCameraPose(_camPos, _camLook, 40);
    this.callbacks.onCutsceneDof?.(0.45);

    // ==================== PHASE 5 (26.2s+): Woven Charcoal Title Card ====================
    if (t >= FINALE_END_TIME) {
      this.caption = '';
      if (!this.ended) {
        this.ended = true;
        this.callbacks.onComplete?.();
      }
    } else {
      this.caption =
        t >= 21.35 && t <= 25.65
          ? 'And somewhere in the warmth of the village, a new thread begins...'
          : '';
    }
  }

  private updateAscendingRibbon(
    origin: THREE.Vector3,
    treePos: THREE.Vector3,
    progress: number,
    elapsed: number
  ): void {
    const pts: THREE.Vector3[] = [];
    const totalPoints = 22;
    const maxStep = Math.max(2, Math.floor(progress * totalPoints));

    for (let i = 0; i <= maxStep; i++) {
      const f = i / totalPoints;
      if (f < 0.18) {
        // Rise gracefully from Stitch's chest toward the outside of the gnarled Great Tree trunk
        const sub = f / 0.18;
        const p = new THREE.Vector3().lerpVectors(
          new THREE.Vector3(origin.x, origin.y + 1.0, origin.z),
          new THREE.Vector3(treePos.x, treePos.y + 4.5, treePos.z + 6.4),
          easeInOutCubic(sub)
        );
        p.y += Math.sin(sub * Math.PI) * 1.6;
        pts.push(p);
      } else {
        // Helical luminous fuzzy crimson spiral wrapping outside the gnarled trunk right up into the glowing crown
        const hFrac = (f - 0.18) / 0.82;
        const angle = hFrac * Math.PI * 2 * 2.5 + 0.35;
        const rad = THREE.MathUtils.lerp(6.4, 4.4, hFrac) + Math.sin(hFrac * Math.PI * 4) * 0.4;
        const y = treePos.y + 4.2 + hFrac * 31.0;
        pts.push(new THREE.Vector3(treePos.x + Math.cos(angle) * rad, y, treePos.z + Math.sin(angle) * rad));
      }
    }

    if (pts.length < 2) {
      this.ascendingRibbonMesh.visible = false;
      return;
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const ringVerts = RIBBON_RADIAL + 1;

    for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
      const u = i / RIBBON_SEGMENTS;
      curve.getPoint(u, _ribbonPt);
      curve.getTangent(u, _tmpTan).normalize();
      const ref = Math.abs(_tmpTan.y) > 0.92 ? _altUp : _up;
      _tmpNorm.crossVectors(_tmpTan, ref).normalize();
      _tmpBinorm.crossVectors(_tmpTan, _tmpNorm).normalize();

      const radius = (0.28 + 0.16 * Math.sin(u * Math.PI)) * (1 + 0.15 * Math.sin(u * 22 - elapsed * 9));
      for (let j = 0; j <= RIBBON_RADIAL; j++) {
        const ang = (j / RIBBON_RADIAL) * Math.PI * 2 + u * 10 - elapsed * 4;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const nx = _tmpNorm.x * ca + _tmpBinorm.x * sa;
        const ny = _tmpNorm.y * ca + _tmpBinorm.y * sa;
        const nz = _tmpNorm.z * ca + _tmpBinorm.z * sa;

        const idx = (i * ringVerts + j) * 3;
        this.ascendingRibbonPos[idx] = _ribbonPt.x + nx * radius;
        this.ascendingRibbonPos[idx + 1] = _ribbonPt.y + ny * radius;
        this.ascendingRibbonPos[idx + 2] = _ribbonPt.z + nz * radius;

        this.ascendingRibbonNorm[idx] = nx;
        this.ascendingRibbonNorm[idx + 1] = ny;
        this.ascendingRibbonNorm[idx + 2] = nz;
      }
    }

    (this.ascendingRibbonGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.ascendingRibbonGeo.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
    this.ascendingRibbonMesh.visible = true;
  }

  private updateCrownBloom(burstElapsed: number): void {
    const orbMat = this.crownOrb.material as THREE.MeshBasicMaterial;
    const ringMat = this.crownRing.material as THREE.MeshBasicMaterial;
    const ptsMat = this.burstPoints.material as THREE.PointsMaterial;

    if (burstElapsed <= 0) {
      orbMat.opacity = 0;
      ringMat.opacity = 0;
      ptsMat.opacity = 0;
      this.crownLight.intensity = 0;
      return;
    }

    // Soft glowing heart in the canopy that expands on burst and settles to a warm eternal glow
    const flash = Math.exp(-burstElapsed * 0.75);
    const orbScale = 1.0 + Math.min(3.5, burstElapsed * 2.2) * flash + 0.55;
    this.crownOrb.scale.setScalar(orbScale);
    orbMat.opacity = THREE.MathUtils.clamp(0.45 + flash * 0.5, 0, 0.92);

    const ringScale = 1.0 + burstElapsed * 6.5;
    this.crownRing.scale.setScalar(ringScale);
    ringMat.opacity = THREE.MathUtils.clamp(Math.exp(-burstElapsed * 0.85) * 0.9, 0, 0.9);

    this.crownLight.intensity = 6.5 + flash * 16.0;

    // Deterministic burst particle motion
    const crownCenter = this.crownOrb.position;
    const pTime = Math.min(burstElapsed, 6.0);
    for (let i = 0; i < this.burstCount; i++) {
      const vx = this.burstVelocities[i * 3];
      const vy = this.burstVelocities[i * 3 + 1];
      const vz = this.burstVelocities[i * 3 + 2];
      const drag = 1 - Math.exp(-pTime * 0.75);
      this.burstPositions[i * 3] = crownCenter.x + vx * drag * 2.4;
      this.burstPositions[i * 3 + 1] = crownCenter.y + vy * drag * 2.1 - 0.55 * pTime * pTime;
      this.burstPositions[i * 3 + 2] = crownCenter.z + vz * drag * 2.4;
    }
    (this.burstPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    ptsMat.opacity = THREE.MathUtils.clamp(Math.exp(-Math.max(0, burstElapsed - 1.2) * 0.45), 0, 0.95);
  }

  public dispose(): void {
    this.ascendingRibbonGeo.dispose();
    this.ascendingRibbonMat.dispose();
    this.crownOrb.geometry.dispose();
    (this.crownOrb.material as THREE.Material).dispose();
    this.crownRing.geometry.dispose();
    (this.crownRing.material as THREE.Material).dispose();
    this.burstPoints.geometry.dispose();
    (this.burstPoints.material as THREE.Material).dispose();
    this.scene.remove(this.finaleGroup);
  }
}
