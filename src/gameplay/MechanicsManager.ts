import * as THREE from 'three';
import {
  COLOR_CHANNELS,
  type ColorChannel,
  type ColorWaveState,
  type SaveData,
  type StitchableObject,
  type UnravelPuzzle,
  type WorldCollider,
} from '../types';
import type { BuiltWorld } from '../world/WorldBuilder';
import type { PlayerController } from '../character/PlayerController';
import type { StitchModel } from '../character/StitchModel';
import type { ThirdPersonCamera } from '../character/ThirdPersonCamera';
import type { AudioEngine } from '../audio/AudioEngine';
import { addWoolFuzzShells } from '../materials/TextileMaterials';

export interface MechanicsCallbacks {
  onSaveRequested?: () => void;
  onToast?: (message: string, durationMs?: number) => void;
  onColorRestored?: (channel: ColorChannel) => void;
  onFinaleTriggered?: () => void;
  onCutsceneDof?: (strength: number) => void;
}

export interface MechanicsHUDInfo {
  promptText: string;
  promptKey: string;
  isStitching: boolean;
  stitchProgress: number;
  canUnravel: boolean;
  skeinsCollected: number;
  skeinsTotal: number;
  isCutscene: boolean;
  finaleReady: boolean;
}

const CHANNEL_HEX: Record<ColorChannel, string> = {
  red: '#e2433b',
  green: '#45b86c',
  blue: '#43a5e0',
  yellow: '#f0b63e',
};

const CHANNEL_LABEL: Record<ColorChannel, string> = {
  red: 'Red Thread',
  green: 'Emerald Thread',
  blue: 'Azure Thread',
  yellow: 'Amber Thread',
};

const COLOR_WAVE_SPEED = 32.0; // meters/sec expansion
const COLOR_WAVE_MAX_RADIUS = 260.0;
const SKEIN_PICKUP_RADIUS = 2.25;
const FINALE_ALTAR_RADIUS = 4.9;

const TUBE_SEGMENTS = 40;
const TUBE_RADIAL = 6;

const _tmpPlayerPos = new THREE.Vector3();
const _tmpHandPos = new THREE.Vector3();
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpTan = new THREE.Vector3();
const _tmpNorm = new THREE.Vector3();
const _tmpBinorm = new THREE.Vector3();
const _tmpUp = new THREE.Vector3(0, 1, 0);
const _tmpAltUp = new THREE.Vector3(1, 0, 0);
const _tmpColor = new THREE.Color();

/**
 * Reusable pre-allocated dynamic 3D tubular yarn mesh updated in-place along a path.
 * Zero per-frame Geometry allocations or GC stalls.
 */
class DynamicYarnRibbon {
  public readonly mesh: THREE.Mesh;
  private readonly geometry: THREE.BufferGeometry;
  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly segments: number;
  private readonly radial: number;

  constructor(material: THREE.Material, segments = TUBE_SEGMENTS, radial = TUBE_RADIAL) {
    this.segments = segments;
    this.radial = radial;

    const ringVerts = radial + 1;
    const vertCount = (segments + 1) * ringVerts;
    this.positions = new Float32Array(vertCount * 3);
    this.normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices: number[] = [];

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      for (let j = 0; j <= radial; j++) {
        const idx = i * ringVerts + j;
        uvs[idx * 2] = u * 8;
        uvs[idx * 2 + 1] = j / radial;
      }
    }

    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * ringVerts + j;
        const b = (i + 1) * ringVerts + j;
        const c = (i + 1) * ringVerts + (j + 1);
        const d = i * ringVerts + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(indices);

    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  public updateFromCurve(
    curve: THREE.CatmullRomCurve3,
    baseRadius: number,
    elapsed: number,
    taperTail = true
  ): void {
    const ringVerts = this.radial + 1;
    for (let i = 0; i <= this.segments; i++) {
      const t = i / this.segments;
      curve.getPoint(t, _tmpVecA);
      curve.getTangent(t, _tmpTan).normalize();

      const refUp = Math.abs(_tmpTan.y) > 0.92 ? _tmpAltUp : _tmpUp;
      _tmpNorm.crossVectors(_tmpTan, refUp).normalize();
      _tmpBinorm.crossVectors(_tmpTan, _tmpNorm).normalize();

      // Subtle living yarn pulse & twist along thread
      const pulse = 1.0 + 0.16 * Math.sin(t * 18 - elapsed * 12);
      const endFade = taperTail ? 0.55 + 0.45 * Math.sin(t * Math.PI) : 1.0;
      const r = baseRadius * pulse * endFade;
      const twist = t * Math.PI * 6 - elapsed * 5;

      for (let j = 0; j <= this.radial; j++) {
        const ang = (j / this.radial) * Math.PI * 2 + twist;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);

        const nx = _tmpNorm.x * ca + _tmpBinorm.x * sa;
        const ny = _tmpNorm.y * ca + _tmpBinorm.y * sa;
        const nz = _tmpNorm.z * ca + _tmpBinorm.z * sa;

        const idx = (i * ringVerts + j) * 3;
        this.positions[idx] = _tmpVecA.x + nx * r;
        this.positions[idx + 1] = _tmpVecA.y + ny * r;
        this.positions[idx + 2] = _tmpVecA.z + nz * r;

        this.normals[idx] = nx;
        this.normals[idx + 1] = ny;
        this.normals[idx + 2] = nz;
      }
    }

    (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.geometry.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
    this.mesh.visible = true;
  }

  public hide(): void {
    this.mesh.visible = false;
  }

  public dispose(): void {
    for (let i = 0; i < this.mesh.children.length; i++) {
      const child = this.mesh.children[i];
      if (child instanceof THREE.Mesh && child.material instanceof THREE.Material) {
        child.material.dispose();
      }
    }
    this.geometry.dispose();
  }
}

interface YarnParticle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  life: number;
  gravity: number;
  baseColor: THREE.Color;
}

class YarnSparklePool {
  public readonly points: THREE.Points;
  private readonly particles: YarnParticle[] = [];
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly spriteTex: THREE.CanvasTexture;
  private cursor = 0;

  constructor(private readonly maxCount = 340) {
    this.positions = new Float32Array(maxCount * 3);
    this.colors = new Float32Array(maxCount * 3);

    for (let i = 0; i < maxCount; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(0, -500, 0),
        vel: new THREE.Vector3(),
        age: 0,
        life: 1,
        gravity: -2.0,
        baseColor: new THREE.Color('#fff2d6'),
      });
      this.positions[i * 3 + 1] = -500;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));

    this.spriteTex = this.createSoftWoolSprite();
    this.material = new THREE.PointsMaterial({
      size: 0.42,
      map: this.spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  private createSoftWoolSprite(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0.0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.32, 'rgba(255,244,225,0.85)');
      grad.addColorStop(0.7, 'rgba(255,220,185,0.22)');
      grad.addColorStop(1.0, 'rgba(255,210,170,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public emitBurst(
    origin: THREE.Vector3,
    colorHex: string,
    count: number,
    speed = 3.2,
    upwardBias = 1.6,
    lifeMin = 0.6,
    lifeMax = 1.35
  ): void {
    _tmpColor.set(colorHex);
    for (let k = 0; k < count; k++) {
      const p = this.particles[this.cursor];
      this.cursor = (this.cursor + 1) % this.maxCount;

      p.active = true;
      p.age = 0;
      p.life = lifeMin + Math.random() * (lifeMax - lifeMin);
      p.gravity = -2.4;
      p.pos.set(
        origin.x + (Math.random() - 0.5) * 0.45,
        origin.y + (Math.random() - 0.5) * 0.45,
        origin.z + (Math.random() - 0.5) * 0.45
      );

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.72;
      const spd = speed * (0.45 + Math.random() * 0.75);
      p.vel.set(
        Math.cos(theta) * Math.sin(phi) * spd,
        Math.cos(phi) * spd + upwardBias,
        Math.sin(theta) * Math.sin(phi) * spd
      );
      p.baseColor.copy(_tmpColor);
      p.baseColor.offsetHSL((Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.14);
    }
  }

  public emitColorFountain(origin: THREE.Vector3, channel: ColorChannel): void {
    const primary = CHANNEL_HEX[channel];
    this.emitBurst(origin, primary, 64, 5.8, 7.2, 1.3, 2.6);
    this.emitBurst(origin, '#ffdf85', 38, 4.5, 8.6, 1.4, 2.8);
  }

  public update(dt: number): void {
    let anyActive = false;
    for (let i = 0; i < this.maxCount; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        this.positions[i * 3 + 1] = -500;
        this.colors[i * 3] = 0;
        this.colors[i * 3 + 1] = 0;
        this.colors[i * 3 + 2] = 0;
        continue;
      }

      anyActive = true;
      p.vel.y += p.gravity * dt;
      p.vel.multiplyScalar(Math.pow(0.45, dt));
      p.pos.addScaledVector(p.vel, dt);

      const t = p.age / p.life;
      const fade = Math.sin(Math.min(1, t * 4) * Math.PI * 0.5) * (1 - t);

      this.positions[i * 3] = p.pos.x;
      this.positions[i * 3 + 1] = p.pos.y;
      this.positions[i * 3 + 2] = p.pos.z;

      this.colors[i * 3] = p.baseColor.r * fade;
      this.colors[i * 3 + 1] = p.baseColor.g * fade;
      this.colors[i * 3 + 2] = p.baseColor.b * fade;
    }

    if (anyActive) {
      (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (this.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.spriteTex.dispose();
  }
}

export class MechanicsManager {
  private readonly scene: THREE.Scene;
  private readonly world: BuiltWorld;
  private readonly player: PlayerController;
  private readonly stitchModel: StitchModel;
  private readonly camera: ThirdPersonCamera;
  private readonly audio: AudioEngine;
  private readonly colorWaveState: ColorWaveState;
  private readonly callbacks: MechanicsCallbacks;

  private readonly fxGroup = new THREE.Group();
  private readonly stitchRibbon: DynamicYarnRibbon;
  private readonly goldStitchRibbon: DynamicYarnRibbon;
  private readonly unravelRibbon: DynamicYarnRibbon;
  private readonly stitchHeadOrb: THREE.Group;
  private readonly stitchLight: THREE.PointLight;
  private readonly particles: YarnSparklePool;
  private readonly crimsonYarnMat: THREE.MeshStandardMaterial;
  private readonly goldYarnMat: THREE.MeshStandardMaterial;
  private readonly unravelYarnMat: THREE.MeshStandardMaterial;

  // Active interaction state
  private activeStitch: StitchableObject | null = null;
  private activeUnravel: UnravelPuzzle | null = null;
  private nearestStitch: StitchableObject | null = null;
  private nearestUnravel: UnravelPuzzle | null = null;
  private nearFinaleAltar = false;
  private autoWeaving = false;
  private elapsed = 0;
  private sparkleTimer = 0;
  private activeCutsceneTimer = 0;
  private redWaveStartedAt = -1;

  // Cached HUD info
  private hudInfo: MechanicsHUDInfo = {
    promptText: '',
    promptKey: '',
    isStitching: false,
    stitchProgress: 0,
    canUnravel: false,
    skeinsCollected: 0,
    skeinsTotal: 0,
    isCutscene: false,
    finaleReady: false,
  };

  constructor(
    scene: THREE.Scene,
    world: BuiltWorld,
    player: PlayerController,
    stitchModel: StitchModel,
    camera: ThirdPersonCamera,
    audio: AudioEngine,
    colorWaveState: ColorWaveState,
    callbacks: MechanicsCallbacks = {}
  ) {
    this.scene = scene;
    this.world = world;
    this.player = player;
    this.stitchModel = stitchModel;
    this.camera = camera;
    this.audio = audio;
    this.colorWaveState = colorWaveState;
    this.callbacks = callbacks;

    this.fxGroup.name = 'MechanicsFX';

    this.crimsonYarnMat = new THREE.MeshStandardMaterial({
      color: '#b41e1a',
      emissive: '#e63322',
      emissiveIntensity: 1.25,
      roughness: 0.78,
      metalness: 0.0,
    });

    this.goldYarnMat = new THREE.MeshStandardMaterial({
      color: '#ffd670',
      emissive: '#ffbe42',
      emissiveIntensity: 1.75,
      roughness: 0.45,
      metalness: 0.1,
    });

    this.unravelYarnMat = new THREE.MeshStandardMaterial({
      color: '#e8d7be',
      emissive: '#d95443',
      emissiveIntensity: 0.45,
      roughness: 0.85,
      metalness: 0.0,
    });

    this.stitchRibbon = new DynamicYarnRibbon(this.crimsonYarnMat, TUBE_SEGMENTS, TUBE_RADIAL);
    addWoolFuzzShells(this.stitchRibbon.mesh, {
      color: '#c4241e',
      rimColor: '#ffd47a',
      length: 0.056,
      layers: 4,
      density: 1.15,
      opacity: 0.84,
      colorChannel: 'always',
    });

    this.goldStitchRibbon = new DynamicYarnRibbon(this.goldYarnMat, TUBE_SEGMENTS, 5);
    this.unravelRibbon = new DynamicYarnRibbon(this.unravelYarnMat, TUBE_SEGMENTS, TUBE_RADIAL);
    addWoolFuzzShells(this.unravelRibbon.mesh, {
      color: '#ebd9be',
      rimColor: '#ffd47a',
      length: 0.052,
      layers: 3,
      density: 1.0,
      opacity: 0.72,
      colorChannel: 'always',
    });
    this.fxGroup.add(this.stitchRibbon.mesh, this.goldStitchRibbon.mesh, this.unravelRibbon.mesh);

    // Sleek luminous golden stitch-needle star tip instead of a large pink sphere
    this.stitchHeadOrb = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 1),
      new THREE.MeshBasicMaterial({ color: '#fff3c4' })
    );
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.018, 6, 18),
      new THREE.MeshBasicMaterial({ color: '#ff6e4a', transparent: true, opacity: 0.85 })
    );
    this.stitchHeadOrb.add(core, halo);
    this.stitchHeadOrb.visible = false;
    this.fxGroup.add(this.stitchHeadOrb);

    this.stitchLight = new THREE.PointLight('#ff844d', 0, 10.5, 1.7);
    this.fxGroup.add(this.stitchLight);

    this.particles = new YarnSparklePool(420);
    this.fxGroup.add(this.particles.points);

    this.scene.add(this.fxGroup);

    // Sync waterfall 3D sound source with built world
    if (this.world.waterfallPosition) {
      this.audio.setWaterfallPosition(this.world.waterfallPosition);
    }

    this.hudInfo.skeinsTotal = this.world.skeins.length;
  }

  public isFinaleReady(): boolean {
    const u = this.colorWaveState.unlocked;
    return u.green && u.blue && u.yellow;
  }

  public isCutsceneActive(): boolean {
    return this.activeCutsceneTimer > 0;
  }

  public getInteractionState(): MechanicsHUDInfo {
    return this.hudInfo;
  }

  /** Called when player presses E (or mobile Interact button) */
  public handleInteractPress(): boolean {
    if (this.activeCutsceneTimer > 0) return false;

    // 1. Finale altar trigger
    if (this.nearFinaleAltar && this.isFinaleReady()) {
      this.cancelActiveWeaving();
      this.callbacks.onFinaleTriggered?.();
      return true;
    }

    // 2. Active or nearest stitchable
    if (this.activeStitch) {
      this.autoWeaving = true;
      return true;
    }
    if (this.nearestStitch && !this.nearestStitch.restored) {
      this.startStitching(this.nearestStitch);
      return true;
    }

    // 3. Active or nearest unravel puzzle
    if (this.activeUnravel) {
      this.autoWeaving = true;
      return true;
    }
    if (this.nearestUnravel && !this.nearestUnravel.unraveled) {
      this.startUnraveling(this.nearestUnravel);
      return true;
    }

    return false;
  }

  /**
   * Wired to PlayerController.onPrimaryAction (LMB).
   * Returns true if LMB engaged stitching/unraveling/finale so grapple doesn't fire simultaneously.
   */
  public handlePrimaryAction(): boolean {
    if (this.activeCutsceneTimer > 0) return true;
    if (this.activeStitch || this.activeUnravel) {
      this.autoWeaving = true;
      return true;
    }
    if (this.nearFinaleAltar && this.isFinaleReady()) {
      this.callbacks.onFinaleTriggered?.();
      return true;
    }
    if (this.nearestStitch && !this.nearestStitch.restored) {
      this.startStitching(this.nearestStitch);
      return true;
    }
    if (this.nearestUnravel && !this.nearestUnravel.unraveled) {
      this.startUnraveling(this.nearestUnravel);
      return true;
    }
    return false;
  }

  public update(dt: number, gameplayActive: boolean): void {
    const safeDt = Math.min(dt, 0.08);
    this.elapsed += safeDt;

    // Always advance spatial color waves & particles smoothly (even during cutscenes/finale)
    this.updateColorWaves(safeDt);
    this.particles.update(safeDt);

    if (this.activeCutsceneTimer > 0) {
      this.activeCutsceneTimer = Math.max(0, this.activeCutsceneTimer - safeDt);
    }

    if (!gameplayActive) {
      if (this.activeStitch || this.activeUnravel) {
        this.cancelActiveWeaving();
      }
      this.hudInfo.promptText = '';
      this.hudInfo.promptKey = '';
      this.hudInfo.isStitching = false;
      this.hudInfo.stitchProgress = 0;
      this.hudInfo.canUnravel = false;
      this.hudInfo.isCutscene = this.activeCutsceneTimer > 0;
      this.hudInfo.finaleReady = this.isFinaleReady();
      return;
    }

    this.player.getPosition(_tmpPlayerPos);

    // 1. Golden Skein proximity pickups
    this.updateSkeinPickups(_tmpPlayerPos);

    // 2. Scan nearest interactive objects
    this.scanInteractables(_tmpPlayerPos);

    // 3. Support holding E to automatically begin stitching/unraveling when walking up
    const holdingE = this.player.isInteractHeld();
    if (holdingE && !this.activeStitch && !this.activeUnravel && this.activeCutsceneTimer <= 0) {
      if (this.nearestStitch && !this.nearestStitch.restored) {
        this.startStitching(this.nearestStitch);
      } else if (this.nearestUnravel && !this.nearestUnravel.unraveled) {
        this.startUnraveling(this.nearestUnravel);
      }
    }

    // 4. Advance active stitching or unraveling
    if (this.activeStitch) {
      this.updateActiveStitch(safeDt, _tmpPlayerPos, holdingE);
    } else if (this.activeUnravel) {
      this.updateActiveUnravel(safeDt, _tmpPlayerPos, holdingE);
    } else {
      this.stitchRibbon.hide();
      this.goldStitchRibbon.hide();
      this.unravelRibbon.hide();
      this.stitchHeadOrb.visible = false;
      this.stitchLight.intensity = THREE.MathUtils.lerp(this.stitchLight.intensity, 0, safeDt * 10);
    }

    // 5. Compose clean HUD state
    this.refreshHUDInfo();
  }

  private scanInteractables(playerPos: THREE.Vector3): void {
    // Finale altar check
    const altarDist = playerPos.distanceTo(this.world.finaleAltarPosition);
    this.nearFinaleAltar = altarDist <= FINALE_ALTAR_RADIUS;

    // Nearest incomplete stitchable
    let bestStitch: StitchableObject | null = null;
    let bestStitchDist = Infinity;
    for (let i = 0; i < this.world.stitchables.length; i++) {
      const obj = this.world.stitchables[i];
      if (obj.restored) continue;
      const dx = playerPos.x - obj.position.x;
      const dz = playerPos.z - obj.position.z;
      const dy = Math.abs(playerPos.y - obj.position.y);
      const horiz = Math.hypot(dx, dz);
      const effectiveRadius = Math.max(obj.radius, 3.8);
      if (horiz <= effectiveRadius && dy <= Math.max(4.5, effectiveRadius * 0.85)) {
        if (horiz < bestStitchDist) {
          bestStitchDist = horiz;
          bestStitch = obj;
        }
      }
    }
    this.nearestStitch = bestStitch;

    // Nearest incomplete unravel puzzle
    let bestUnravel: UnravelPuzzle | null = null;
    let bestUnravelDist = Infinity;
    for (let i = 0; i < this.world.unravelPuzzles.length; i++) {
      const puz = this.world.unravelPuzzles[i];
      if (puz.unraveled) continue;
      const dist = playerPos.distanceTo(puz.position);
      const effectiveRadius = Math.max(puz.radius, 3.8);
      if (dist <= effectiveRadius && dist < bestUnravelDist) {
        bestUnravelDist = dist;
        bestUnravel = puz;
      }
    }
    this.nearestUnravel = bestUnravel;
  }

  private startStitching(obj: StitchableObject): void {
    this.activeUnravel = null;
    this.unravelRibbon.hide();
    this.activeStitch = obj;
    this.autoWeaving = true;
    this.player.setStitchingState(true, obj.progress, obj.position);
    this.stitchModel.setStitchGlow(0.8);
  }

  private startUnraveling(puz: UnravelPuzzle): void {
    this.activeStitch = null;
    this.stitchRibbon.hide();
    this.goldStitchRibbon.hide();
    this.activeUnravel = puz;
    this.autoWeaving = true;
    this.player.setStitchingState(true, puz.progress, puz.position);
    this.stitchModel.setStitchGlow(0.55);
  }

  public cancelActiveWeaving(): void {
    this.activeStitch = null;
    this.activeUnravel = null;
    this.autoWeaving = false;
    this.stitchRibbon.hide();
    this.goldStitchRibbon.hide();
    this.unravelRibbon.hide();
    this.stitchHeadOrb.visible = false;
    this.stitchLight.intensity = 0;
    this.player.setStitchingState(false);
    this.stitchModel.setStitchGlow(0);
  }

  private updateActiveStitch(dt: number, playerPos: THREE.Vector3, holdingE: boolean): void {
    const obj = this.activeStitch;
    if (!obj || obj.restored) {
      this.cancelActiveWeaving();
      return;
    }

    // Cancel gracefully if player walks far away
    const dist = Math.hypot(playerPos.x - obj.position.x, playerPos.z - obj.position.z);
    if (dist > Math.max(obj.radius, 4.0) + 3.8) {
      this.cancelActiveWeaving();
      return;
    }

    // Smooth weaving duration (~2.4s standard, ~3.0s shrines)
    const duration = obj.type === 'shrine' ? 2.95 : 2.45;
    const speedMult = holdingE ? 1.16 : this.autoWeaving ? 1.0 : 0.0;
    if (speedMult <= 0) {
      this.cancelActiveWeaving();
      return;
    }

    obj.progress = Math.min(1, obj.progress + (dt / duration) * speedMult);
    const smoothT = obj.progress * obj.progress * (3 - 2 * obj.progress);
    obj.onProgress?.(smoothT);

    // Update Stitch animation & glowing crimson thread spline
    this.player.setStitchingState(true, obj.progress, obj.position);
    this.stitchModel.setStitchGlow(0.65 + 0.35 * Math.sin(this.elapsed * 9));
    this.audio.playStitchTick(obj.progress);

    this.stitchModel.getStitchHandWorldPosition(_tmpHandPos);
    const activeHead = this.buildStitchCurveAndHead(obj, smoothT, _tmpHandPos);

    this.stitchHeadOrb.position.copy(activeHead);
    const orbScale = 0.85 + 0.3 * Math.sin(this.elapsed * 16);
    this.stitchHeadOrb.scale.setScalar(orbScale);
    this.stitchHeadOrb.rotation.y = this.elapsed * 5.2;
    this.stitchHeadOrb.rotation.x = this.elapsed * 3.1;
    this.stitchHeadOrb.visible = true;

    this.stitchLight.position.copy(activeHead).add(new THREE.Vector3(0, 0.35, 0));
    this.stitchLight.intensity = 2.8 + 0.9 * Math.sin(this.elapsed * 14);

    // Dense ruby-gold yarn sparkle bursts right at the active stitch point
    this.sparkleTimer += dt;
    if (this.sparkleTimer >= 0.026) {
      this.sparkleTimer = 0;
      const accent = obj.colorChannel ? CHANNEL_HEX[obj.colorChannel] : '#ffe27a';
      this.particles.emitBurst(activeHead, '#ff3e33', 3, 2.3, 1.35, 0.45, 0.95);
      this.particles.emitBurst(activeHead, '#ffdf78', 2, 2.8, 1.85, 0.55, 1.15);
      if (obj.colorChannel) {
        this.particles.emitBurst(activeHead, accent, 2, 2.4, 1.6, 0.5, 1.05);
      }
    }

    if (obj.progress >= 1) {
      this.completeStitchable(obj, false);
    }
  }

  private buildStitchCurveAndHead(
    obj: StitchableObject,
    t: number,
    handPos: THREE.Vector3
  ): THREE.Vector3 {
    const anchors = obj.anchorPoints.length >= 2 ? obj.anchorPoints : [obj.position];
    const pts: THREE.Vector3[] = [handPos.clone()];

    // Graceful arc lifting from Stitch's hand toward first anchor
    const firstAnchor = anchors[0];
    const midLift = handPos.clone().lerp(firstAnchor, 0.45);
    midLift.y += 0.55 + Math.sin(this.elapsed * 7) * 0.14;
    pts.push(midLift);

    let head = firstAnchor.clone();

    if (anchors.length === 1) {
      head = firstAnchor.clone();
      head.y += Math.sin(this.elapsed * 14) * 0.18;
      pts.push(head);
    } else {
      const scaled = t * (anchors.length - 1);
      const maxIdx = Math.min(anchors.length - 2, Math.floor(scaled));
      const segFrac = scaled - maxIdx;

      for (let i = 0; i <= maxIdx; i++) {
        const p = anchors[i].clone();
        // Slight zig-zag embroidery motion on intermediate stitches
        p.y += Math.sin(i * 2.1 + this.elapsed * 5) * 0.06;
        pts.push(p);
      }

      head = anchors[maxIdx].clone().lerp(anchors[maxIdx + 1], segFrac);
      // Needle sewing bob at active tip
      head.y += Math.abs(Math.sin(this.elapsed * 15)) * 0.28;
      pts.push(head);
    }

    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
    // Thick fuzzy braided crimson yarn cord matching Stitch's tactile wool aesthetic
    this.stitchRibbon.updateFromCurve(curve, 0.042, this.elapsed, false);

    // Delicate intertwined golden shimmer thread braiding around the ruby yarn
    const goldPts: THREE.Vector3[] = [];
    const samples = 14;
    for (let i = 0; i <= samples; i++) {
      const f = i / samples;
      const p = curve.getPoint(f);
      const ang = f * Math.PI * 10 - this.elapsed * 9;
      const off = 0.052 * Math.sin(f * Math.PI);
      p.x += Math.cos(ang) * off;
      p.y += Math.sin(ang) * off;
      p.z += Math.sin(ang * 0.7) * off * 0.6;
      goldPts.push(p);
    }
    const goldCurve = new THREE.CatmullRomCurve3(goldPts);
    this.goldStitchRibbon.updateFromCurve(goldCurve, 0.012, this.elapsed * 1.4, true);
    return head;
  }

  private completeStitchable(obj: StitchableObject, silent: boolean): void {
    obj.restored = true;
    obj.progress = 1;
    obj.onProgress?.(1);
    obj.onComplete?.();
    this.activateStitchableColliders(obj);

    if (this.activeStitch === obj) {
      this.cancelActiveWeaving();
    }

    if (!silent) {
      this.audio.playStitchComplete();
      this.particles.emitBurst(obj.position, '#ff594d', 24, 3.8, 2.8, 0.7, 1.5);
      this.particles.emitBurst(obj.position, '#ffe28a', 18, 3.2, 3.4, 0.8, 1.6);

      if (obj.colorChannel) {
        this.triggerColorWave(obj.colorChannel, obj.position, true);
        this.callbacks.onToast?.(`${CHANNEL_LABEL[obj.colorChannel]} Awakened!`, 4000);
      } else {
        this.callbacks.onToast?.(`Stitched: ${obj.label}`, 2800);
      }

      this.callbacks.onSaveRequested?.();
    } else if (obj.colorChannel) {
      this.unlockColor(obj.colorChannel, false, true);
    }
  }

  private activateStitchableColliders(obj: StitchableObject): void {
    if (obj.worldColliders && obj.worldColliders.length > 0) {
      for (let i = 0; i < obj.worldColliders.length; i++) {
        obj.worldColliders[i].active = true;
      }
      return;
    }

    if (obj.colliderBoxes && obj.colliderBoxes.length > 0) {
      for (let i = 0; i < obj.colliderBoxes.length; i++) {
        const box = obj.colliderBoxes[i];
        const colId = `stitch_${obj.id}_${i}`;
        const existing = this.world.colliders.find((c) => c.id === colId || c.box === box);
        if (existing) {
          existing.active = true;
        } else {
          const newCol: WorldCollider = {
            id: colId,
            box,
            active: true,
            walkable: true,
            surface: obj.type === 'bridge' || obj.type === 'stairs' ? 'wood' : 'wool',
          };
          this.world.colliders.push(newCol);
        }
      }
    }
  }

  private updateActiveUnravel(dt: number, playerPos: THREE.Vector3, holdingE: boolean): void {
    const puz = this.activeUnravel;
    if (!puz || puz.unraveled) {
      this.cancelActiveWeaving();
      return;
    }

    const dist = playerPos.distanceTo(puz.position);
    if (dist > Math.max(puz.radius, 4.0) + 3.5) {
      this.cancelActiveWeaving();
      return;
    }

    const duration = 2.15;
    const speedMult = holdingE ? 1.18 : this.autoWeaving ? 1.0 : 0.0;
    if (speedMult <= 0) {
      this.cancelActiveWeaving();
      return;
    }

    puz.progress = Math.min(1, puz.progress + (dt / duration) * speedMult);
    const smoothT = puz.progress * puz.progress * (3 - 2 * puz.progress);

    if (puz.onProgress) {
      puz.onProgress(smoothT);
    } else {
      const s = Math.max(0.01, 1 - smoothT);
      puz.meshGroup.scale.set(s, s, s);
      puz.meshGroup.rotation.y += dt * 4.5;
    }

    this.player.setStitchingState(true, puz.progress, puz.position);
    this.stitchModel.setStitchGlow(0.45 + 0.35 * Math.sin(this.elapsed * 10));
    this.audio.playUnravelTick(puz.progress);

    // Spiraling unwind ribbon from puzzle center toward Stitch's hands & curling up
    this.stitchModel.getStitchHandWorldPosition(_tmpHandPos);
    const spiralPts: THREE.Vector3[] = [];
    const turns = 2.5;
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const a = frac * Math.PI * 2 * turns - this.elapsed * 7.5;
      const rad = (1 - frac) * (1.25 * (1 - smoothT * 0.5)) + 0.14;
      const pt = new THREE.Vector3().lerpVectors(puz.position, _tmpHandPos, frac);
      pt.x += Math.cos(a) * rad;
      pt.y += 0.65 + Math.sin(frac * Math.PI) * 0.9 + Math.sin(a) * rad * 0.45;
      pt.z += Math.sin(a) * rad;
      spiralPts.push(pt);
    }
    const curve = new THREE.CatmullRomCurve3(spiralPts);
    this.unravelRibbon.updateFromCurve(curve, 0.048, this.elapsed, true);

    this.sparkleTimer += dt;
    if (this.sparkleTimer >= 0.05) {
      this.sparkleTimer = 0;
      this.particles.emitBurst(puz.position, '#f5e4ca', 2, 2.4, 1.8, 0.55, 1.1);
      this.particles.emitBurst(puz.position, '#e3554b', 1, 2.2, 1.6, 0.5, 0.95);
    }

    if (puz.progress >= 1) {
      this.completeUnravelPuzzle(puz, false);
    }
  }

  private completeUnravelPuzzle(puz: UnravelPuzzle, silent: boolean): void {
    puz.unraveled = true;
    puz.progress = 1;
    puz.onProgress?.(1);
    puz.onComplete?.();
    puz.meshGroup.visible = false;

    if (puz.worldCollider) {
      puz.worldCollider.active = false;
    }
    for (let i = 0; i < this.world.colliders.length; i++) {
      const col = this.world.colliders[i];
      if (col.box === puz.colliderBox || col.id === puz.id || col.id === `unravel_${puz.id}`) {
        col.active = false;
      }
    }

    if (this.activeUnravel === puz) {
      this.cancelActiveWeaving();
    }

    if (!silent) {
      this.audio.playUnravelComplete();
      this.particles.emitBurst(puz.position, '#f5e8d3', 28, 3.8, 2.6, 0.7, 1.5);
      this.particles.emitBurst(puz.position, '#e24c44', 14, 3.2, 2.2, 0.7, 1.4);
      this.callbacks.onToast?.(`Passage Opened: ${puz.label}`, 2800);
      this.callbacks.onSaveRequested?.();
    }
  }

  private updateSkeinPickups(playerPos: THREE.Vector3): void {
    let collectedCount = 0;
    const centerY = playerPos.y + 0.72;

    for (let i = 0; i < this.world.skeins.length; i++) {
      const skein = this.world.skeins[i];
      if (skein.collected) {
        collectedCount++;
        continue;
      }

      const dx = playerPos.x - skein.position.x;
      const dy = centerY - skein.position.y;
      const dz = playerPos.z - skein.position.z;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq <= SKEIN_PICKUP_RADIUS * SKEIN_PICKUP_RADIUS) {
        skein.collected = true;
        skein.mesh.visible = false;
        collectedCount++;

        this.audio.playSkeinCollect();
        this.particles.emitBurst(skein.position, '#ffd966', 28, 3.6, 2.8, 0.65, 1.4);
        this.particles.emitBurst(skein.position, '#fff6d1', 14, 2.6, 3.2, 0.55, 1.2);
        this.callbacks.onToast?.(
          `Golden Skein Collected (${collectedCount}/${this.world.skeins.length})`,
          2800
        );
        this.callbacks.onSaveRequested?.();
      }
    }

    this.hudInfo.skeinsCollected = collectedCount;
    this.hudInfo.skeinsTotal = this.world.skeins.length;
  }

  private updateColorWaves(dt: number): void {
    for (let i = 0; i < COLOR_CHANNELS.length; i++) {
      const ch = COLOR_CHANNELS[i];
      const current = this.colorWaveState.radii[ch];
      const target = this.colorWaveState.targets[ch];
      if (current < target) {
        // Gentle acceleration at launch, cruising smoothly at 32m/s
        const boost = current < 18 ? 0.65 + (current / 18) * 0.35 : 1.0;
        this.colorWaveState.radii[ch] = Math.min(target, current + COLOR_WAVE_SPEED * boost * dt);
      } else if (current > target) {
        this.colorWaveState.radii[ch] = target;
      }
    }
  }

  public triggerColorWave(
    channel: ColorChannel,
    origin?: THREE.Vector3,
    playCinematic = true
  ): void {
    const waveOrigin = origin ? origin.clone() : this.colorWaveState.origins[channel].clone();
    this.colorWaveState.origins[channel].copy(waveOrigin);
    this.colorWaveState.unlocked[channel] = true;
    this.colorWaveState.targets[channel] = COLOR_WAVE_MAX_RADIUS;

    if (channel === 'red' && this.redWaveStartedAt < 0) {
      this.redWaveStartedAt = this.elapsed;
    }

    // Awaken Amber Village woolen villagers when Yellow returns!
    if (channel === 'yellow') {
      for (let i = 0; i < this.world.villagers.length; i++) {
        this.world.villagers[i].awakened = true;
      }
    }

    this.audio.unlockLayer(channel);
    this.audio.playColorWave(channel);
    this.particles.emitColorFountain(waveOrigin, channel);
    this.callbacks.onColorRestored?.(channel);

    if (playCinematic) {
      this.startColorRevealShot(channel, waveOrigin);
    }
  }

  private startColorRevealShot(channel: ColorChannel, origin: THREE.Vector3): void {
    const camPos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();

    if (channel === 'red') {
      // Pull back & look north over the warming valley toward Amber Village & Great Tree
      camPos.set(origin.x + 11, origin.y + 8.5, origin.z + 15);
      lookAt.set(0, origin.y + 3.5, origin.z - 26);
    } else if (channel === 'green') {
      // Sweep over the blooming Emerald Forest trees & mushrooms
      camPos.set(origin.x + 18, origin.y + 12.5, origin.z + 16);
      lookAt.set(origin.x - 10, origin.y + 4.5, origin.z + 6);
    } else if (channel === 'blue') {
      // Showcase the sparkling Azure Coast lagoon & waterfall coming to life
      camPos.set(origin.x - 15, origin.y + 11.5, origin.z + 18);
      lookAt.set(origin.x + 18, origin.y + 5.5, origin.z - 16);
    } else {
      // Showcase cozy Amber Village cottages lighting up & villagers waving
      camPos.set(origin.x + 16, origin.y + 10.5, origin.z + 18);
      lookAt.set(origin.x, origin.y + 2.8, origin.z - 2);
    }

    // Ensure camera stays safely above wool terrain
    const groundY = this.world.terrain.getHeightAt(camPos.x, camPos.z);
    camPos.y = Math.max(camPos.y, groundY + 4.0);

    this.activeCutsceneTimer = 3.6;
    this.callbacks.onCutsceneDof?.(0.32);

    this.camera.startCinematicShot({
      position: camPos,
      lookAt,
      fov: 51,
      duration: 1.5,
      holdDuration: 2.0,
      orbitSpeed: 0.14,
      autoRelease: true,
      onComplete: () => {
        this.activeCutsceneTimer = 0;
        this.callbacks.onCutsceneDof?.(0);
      },
    });
  }

  private refreshHUDInfo(): void {
    const ready = this.isFinaleReady();
    this.hudInfo.finaleReady = ready;
    this.hudInfo.isCutscene = this.activeCutsceneTimer > 0;

    if (this.activeStitch) {
      this.hudInfo.isStitching = true;
      this.hudInfo.stitchProgress = this.activeStitch.progress;
      this.hudInfo.canUnravel = false;
      this.hudInfo.promptText = this.formatStitchLabel(this.activeStitch, true);
      this.hudInfo.promptKey = 'E';
      return;
    }

    if (this.activeUnravel) {
      this.hudInfo.isStitching = true;
      this.hudInfo.stitchProgress = this.activeUnravel.progress;
      this.hudInfo.canUnravel = true;
      this.hudInfo.promptText = `Unraveling ${this.activeUnravel.label}...`;
      this.hudInfo.promptKey = 'E';
      return;
    }

    this.hudInfo.isStitching = false;
    this.hudInfo.stitchProgress = 0;
    this.hudInfo.canUnravel = false;

    if (this.activeCutsceneTimer > 0) {
      this.hudInfo.promptText = '';
      this.hudInfo.promptKey = '';
      return;
    }

    if (this.nearFinaleAltar) {
      if (ready) {
        this.hudInfo.promptText = 'Offer The Last Thread';
        this.hudInfo.promptKey = 'E';
      } else {
        const missing: string[] = [];
        if (!this.colorWaveState.unlocked.green) missing.push('Green');
        if (!this.colorWaveState.unlocked.blue) missing.push('Blue');
        if (!this.colorWaveState.unlocked.yellow) missing.push('Yellow');
        this.hudInfo.promptText = `Restore ${missing.join(', ')} Shrine${missing.length > 1 ? 's' : ''} first`;
        this.hudInfo.promptKey = '';
      }
      return;
    }

    if (this.nearestStitch) {
      this.hudInfo.promptText = this.formatStitchLabel(this.nearestStitch, false);
      this.hudInfo.promptKey = 'E';
      return;
    }

    if (this.nearestUnravel) {
      this.hudInfo.promptText = `Unravel ${this.nearestUnravel.label}`;
      this.hudInfo.promptKey = 'E';
      this.hudInfo.canUnravel = true;
      return;
    }

    this.hudInfo.promptText = '';
    this.hudInfo.promptKey = '';
  }

  private formatStitchLabel(obj: StitchableObject, active: boolean): string {
    const lower = obj.label.toLowerCase();
    if (active) {
      if (obj.type === 'shrine') return `Restoring ${obj.label}...`;
      return `Stitching ${obj.label}...`;
    }
    if (lower.startsWith('stitch ') || lower.startsWith('restore ')) {
      return obj.label;
    }
    return obj.type === 'shrine' ? `Restore ${obj.label}` : `Stitch ${obj.label}`;
  }

  // ==================== SAVE / RESTORE & DEBUG API ====================

  public unlockColor(channel: ColorChannel, withCinematic = false, instant = false): void {
    const shrine = this.world.stitchables.find((s) => s.colorChannel === channel);
    if (shrine && !shrine.restored) {
      shrine.restored = true;
      shrine.progress = 1;
      shrine.onProgress?.(1);
      shrine.onComplete?.();
      this.activateStitchableColliders(shrine);
    }

    if (instant) {
      if (shrine) {
        this.colorWaveState.origins[channel].copy(shrine.position);
      }
      this.colorWaveState.unlocked[channel] = true;
      this.colorWaveState.targets[channel] = COLOR_WAVE_MAX_RADIUS;
      this.colorWaveState.radii[channel] = COLOR_WAVE_MAX_RADIUS;
      if (channel === 'yellow') {
        for (let i = 0; i < this.world.villagers.length; i++) {
          this.world.villagers[i].awakened = true;
        }
      }
      this.audio.unlockLayer(channel);
      this.callbacks.onColorRestored?.(channel);
    } else {
      this.triggerColorWave(channel, shrine?.position, withCinematic);
    }
  }

  public unlockAllColors(instant = true): void {
    for (const ch of COLOR_CHANNELS) {
      this.unlockColor(ch, false, instant);
    }
  }

  public stitchNearest(): boolean {
    this.player.getPosition(_tmpPlayerPos);
    this.scanInteractables(_tmpPlayerPos);
    if (this.nearestStitch && !this.nearestStitch.restored) {
      this.startStitching(this.nearestStitch);
      return true;
    }
    // Fallback: pick closest un-restored stitchable in world within 14m
    let best: StitchableObject | null = null;
    let bestDist = 14;
    for (const s of this.world.stitchables) {
      if (s.restored) continue;
      const d = _tmpPlayerPos.distanceTo(s.position);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    if (best) {
      this.startStitching(best);
      return true;
    }
    return false;
  }

  public stitchById(id: string, instant = false): boolean {
    const obj = this.world.stitchables.find((s) => s.id === id);
    if (!obj) return false;
    if (instant) {
      this.completeStitchable(obj, false);
    } else {
      this.startStitching(obj);
    }
    return true;
  }

  public unravelById(id: string, instant = false): boolean {
    const puz = this.world.unravelPuzzles.find((p) => p.id === id);
    if (!puz) return false;
    if (instant) {
      this.completeUnravelPuzzle(puz, false);
    } else {
      this.startUnraveling(puz);
    }
    return true;
  }

  public applySaveData(save: SaveData): void {
    this.cancelActiveWeaving();

    const restoredSet = new Set(save.restoredIds);
    for (const obj of this.world.stitchables) {
      if (restoredSet.has(obj.id)) {
        this.completeStitchable(obj, true);
      }
    }

    const unraveledSet = new Set(save.unraveledIds);
    for (const puz of this.world.unravelPuzzles) {
      if (unraveledSet.has(puz.id)) {
        this.completeUnravelPuzzle(puz, true);
      }
    }

    const collectedSet = new Set(save.collectedIds);
    let collectedCount = 0;
    for (const skein of this.world.skeins) {
      if (collectedSet.has(skein.id)) {
        skein.collected = true;
        skein.mesh.visible = false;
        collectedCount++;
      }
    }
    this.hudInfo.skeinsCollected = collectedCount;

    for (const ch of save.unlockedColors) {
      this.unlockColor(ch, false, true);
    }
    this.audio.setColorLayers(this.colorWaveState.unlocked);
  }

  public createSaveData(playerPos: THREE.Vector3, playtimeSec: number): SaveData {
    return {
      playerPos: [playerPos.x, playerPos.y, playerPos.z],
      restoredIds: this.world.stitchables.filter((s) => s.restored).map((s) => s.id),
      unraveledIds: this.world.unravelPuzzles.filter((p) => p.unraveled).map((p) => p.id),
      collectedIds: this.world.skeins.filter((s) => s.collected).map((s) => s.id),
      unlockedColors: COLOR_CHANNELS.filter((ch) => this.colorWaveState.unlocked[ch]),
      playtimeSec,
      timestamp: Date.now(),
    };
  }

  public resetAll(): void {
    this.cancelActiveWeaving();
    this.activeCutsceneTimer = 0;
    this.redWaveStartedAt = -1;

    for (const obj of this.world.stitchables) {
      obj.restored = false;
      obj.progress = 0;
      obj.onProgress?.(0);
      if (obj.worldColliders) {
        for (const col of obj.worldColliders) col.active = false;
      }
    }

    for (const puz of this.world.unravelPuzzles) {
      puz.unraveled = false;
      puz.progress = 0;
      puz.meshGroup.visible = true;
      puz.meshGroup.scale.set(1, 1, 1);
      puz.onProgress?.(0);
      if (puz.worldCollider) puz.worldCollider.active = true;
    }

    for (const skein of this.world.skeins) {
      skein.collected = false;
      skein.mesh.visible = true;
    }
    this.hudInfo.skeinsCollected = 0;

    for (const v of this.world.villagers) {
      v.awakened = false;
    }

    this.colorWaveState.unlocked = { red: false, green: false, blue: false, yellow: false };
    this.colorWaveState.radii = { red: 14, green: 0, blue: 0, yellow: 0 };
    this.colorWaveState.targets = { red: 14, green: 0, blue: 0, yellow: 0 };
    this.colorWaveState.origins.red.copy(this.world.spawnPosition);
    this.audio.setColorLayers(this.colorWaveState.unlocked);
  }

  public dispose(): void {
    this.stitchRibbon.dispose();
    this.goldStitchRibbon.dispose();
    this.unravelRibbon.dispose();
    this.stitchHeadOrb.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    });
    this.crimsonYarnMat.dispose();
    this.goldYarnMat.dispose();
    this.unravelYarnMat.dispose();
    this.particles.dispose();
    this.scene.remove(this.fxGroup);
  }
}
