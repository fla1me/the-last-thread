import * as THREE from 'three';
import type {
  GrapplePoint,
  SurfaceKind,
  TerrainQuery,
  TouchInputState,
  WorldCollider,
} from '../types';
import type { TextileTextureLibrary } from '../materials/TextileTextures';
import {
  addWoolFuzzShells,
  createYarnHeroMaterial,
  setPlayerPositionUniform,
} from '../materials/TextileMaterials';
import { StitchModel } from './StitchModel';
import { StitchAnimator, type StitchAnimState } from './StitchAnimator';
import { ThirdPersonCamera } from './ThirdPersonCamera';

export interface PlayerControllerCallbacks {
  onFootstep?: (surface: SurfaceKind, isRun: boolean) => void;
  onJump?: () => void;
  onLand?: (impactSpeed: number) => void;
  onGrappleLatch?: (point: GrapplePoint) => void;
  onGrappleRelease?: () => void;
  onInteractPress?: () => void;
  /** Called on LMB press when not swinging; return true if consumed (e.g. started stitching). */
  onPrimaryAction?: () => boolean;
}

// Tuned commercial-grade platformer constants
const PLAYER_RADIUS = 0.36;
const PLAYER_HEIGHT = 1.36;
const STEP_UP_HEIGHT = 0.45;
const WALK_SPEED = 5.4;
const RUN_SPEED = 8.8;
const AIR_MAX_SPEED = 7.4;
const GROUND_ACCEL = 36.0;
const GROUND_DECEL = 30.0;
const AIR_ACCEL = 15.0;
const GRAVITY = 24.5;
const JUMP_VELOCITY = 9.85;
const COYOTE_TIME = 0.14;
const JUMP_BUFFER_TIME = 0.14;
const MIN_WALKABLE_NORMAL_Y = 0.68; // ~47 deg slope limit
const WORLD_SAFE_LIMIT = 152;
const ABYSS_Y = -6.5;

const ROPE_SEGMENTS = 18;
const ROPE_RADIAL_SEGS = 6;
const PUFF_COUNT = 28;

const _tmpForward = new THREE.Vector3();
const _tmpRight = new THREE.Vector3();
const _tmpMoveDir = new THREE.Vector3();
const _tmpNormal = new THREE.Vector3();
const _tmpHandPos = new THREE.Vector3();
const _tmpToAnchor = new THREE.Vector3();
const _tmpCamForward = new THREE.Vector3();
const _tmpV0 = new THREE.Vector3();
const _tmpTan = new THREE.Vector3();
const _tmpSide = new THREE.Vector3();
const _tmpNorm = new THREE.Vector3();
const _tmpUp = new THREE.Vector3(0, 1, 0);

function shortestAngleDiff(current: number, target: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function createRopeGeometry(segments: number, radialSegs: number): THREE.BufferGeometry {
  const ringVerts = radialSegs + 1;
  const count = (segments + 1) * ringVerts;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);

  for (let i = 0; i <= segments; i++) {
    const v = i / segments;
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * ringVerts + j;
      uvs[idx * 2] = j / radialSegs;
      uvs[idx * 2 + 1] = v * 6.0;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegs; j++) {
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
  geo.setIndex(indices);
  return geo;
}

export class PlayerController {
  readonly model: StitchModel;
  readonly animator: StitchAnimator;
  readonly position = new THREE.Vector3(0, 5.6, 98);
  readonly velocity = new THREE.Vector3();

  private readonly camera: ThirdPersonCamera;
  private readonly scene: THREE.Scene;
  private callbacks: PlayerControllerCallbacks;

  // Facing & movement state
  private yaw = Math.PI; // Facing North (-Z) toward the Great Tree of Threads
  private turnRate = 0;
  private grounded = false;
  private running = false;
  private standingOnCollider = false;
  private currentSurface: SurfaceKind = 'wool';
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private landAnimTimer = 0;
  private airTime = 0;
  private controlEnabled = true;

  // Climbing state
  private climbing = false;
  private climbCollider: WorldCollider | null = null;
  private climbNormal = new THREE.Vector3(0, 0, 1);
  private climbCooldown = 0;
  private climbVelX = 0;
  private climbVelY = 0;

  // Thread Grapple & Swing state
  private availableGrapple: GrapplePoint | null = null;
  private activeGrapple: GrapplePoint | null = null;
  private ropeLength = 6.0;
  private ropeVibration = 0;
  private ropeTime = 0;
  private readonly ropeGeo: THREE.BufferGeometry;
  private readonly ropeMat: THREE.Material;
  private readonly ropeMesh: THREE.Mesh;

  // Stitching & cinematic overrides
  private isStitching = false;
  private stitchProgress = 0;
  private stitchLookTarget: THREE.Vector3 | null = null;
  private forcedAnimState: StitchAnimState | null = null;
  private forcedUnravelProgress = 0;

  // Safe recovery state + red yarn puff burst
  private readonly lastSafePos = new THREE.Vector3(0, 5.6, 98);
  private recoveryCooldown = 0;
  private puffTimer = 0;
  private readonly puffOrigin = new THREE.Vector3();
  private readonly puffVelocities: THREE.Vector3[] = [];
  private readonly puffGeo: THREE.BufferGeometry;
  private readonly puffMat: THREE.PointsMaterial;
  private readonly puffPoints: THREE.Points;

  // Input state (Keyboard + Mouse + Mobile Touch)
  private readonly keys = new Set<string>();
  private jumpHeld = false;
  private prevTouchJump = false;
  private prevTouchInteract = false;
  private prevTouchGrapple = false;
  private pointerDownPos = { x: 0, y: 0, time: 0 };

  private readonly touchInput: TouchInputState = {
    moveX: 0,
    moveY: 0,
    lookDeltaX: 0,
    lookDeltaY: 0,
    jump: false,
    sprint: false,
    interact: false,
    grapple: false,
  };

  // Bound listeners
  private readonly onKeyDownBound: (e: KeyboardEvent) => void;
  private readonly onKeyUpBound: (e: KeyboardEvent) => void;
  private readonly onMouseDownBound: (e: MouseEvent) => void;
  private readonly onMouseUpBound: (e: MouseEvent) => void;
  private readonly onContextMenuBound: (e: MouseEvent) => void;
  private readonly onBlurBound: () => void;

  constructor(
    model: StitchModel,
    camera: ThirdPersonCamera,
    scene: THREE.Scene,
    textures?: TextileTextureLibrary,
    callbacks: PlayerControllerCallbacks = {},
  ) {
    this.model = model;
    this.camera = camera;
    this.scene = scene;
    this.callbacks = callbacks;

    this.animator = new StitchAnimator(model, {
      onFootstep: (isRun) => {
        this.callbacks.onFootstep?.(this.currentSurface, isRun);
      },
    });

    // Dynamic taut/catenary crimson yarn grapple rope
    this.ropeGeo = createRopeGeometry(ROPE_SEGMENTS, ROPE_RADIAL_SEGS);
    this.ropeMat = textures
      ? createYarnHeroMaterial(textures, {
          color: '#c82422',
          sheenColor: '#f28c78',
          emissive: '#6e1612',
          emissiveIntensity: 0.32,
          repeat: [1, 8],
          colorChannel: 'always',
        })
      : new THREE.MeshStandardMaterial({
          color: '#c82422',
          emissive: '#6e1612',
          emissiveIntensity: 0.3,
          roughness: 0.85,
        });
    this.ropeMesh = new THREE.Mesh(this.ropeGeo, this.ropeMat);
    this.ropeMesh.name = 'StitchGrappleYarnRope';
    this.ropeMesh.visible = false;
    this.ropeMesh.castShadow = true;
    this.ropeMesh.frustumCulled = false;
    if (textures) {
      addWoolFuzzShells(this.ropeMesh, {
        color: '#cc2820',
        rimColor: '#ffd478',
        length: 0.015,
        layers: 3,
        density: 1.35,
        opacity: 0.65,
        colorChannel: 'always',
      });
    }
    this.scene.add(this.ropeMesh);

    // Yarn-puff burst particles for gentle deep-water / abyss recovery
    const puffPos = new Float32Array(PUFF_COUNT * 3);
    for (let i = 0; i < PUFF_COUNT; i++) {
      const a = (i / PUFF_COUNT) * Math.PI * 2;
      const elev = (Math.random() - 0.25) * Math.PI * 0.7;
      const spd = 1.8 + Math.random() * 2.8;
      this.puffVelocities.push(
        new THREE.Vector3(
          Math.cos(a) * Math.cos(elev) * spd,
          Math.abs(Math.sin(elev)) * spd + 1.2,
          Math.sin(a) * Math.cos(elev) * spd,
        ),
      );
    }
    this.puffGeo = new THREE.BufferGeometry();
    this.puffGeo.setAttribute('position', new THREE.BufferAttribute(puffPos, 3));
    this.puffMat = new THREE.PointsMaterial({
      color: '#f24c41',
      size: 0.22,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.puffPoints = new THREE.Points(this.puffGeo, this.puffMat);
    this.puffPoints.visible = false;
    this.puffPoints.frustumCulled = false;
    this.scene.add(this.puffPoints);

    // Sync initial transform
    this.model.root.position.copy(this.position);
    this.model.root.rotation.y = this.yaw;
    setPlayerPositionUniform(this.position);

    // Bind input listeners
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onMouseDownBound = this.handleMouseDown.bind(this);
    this.onMouseUpBound = this.handleMouseUp.bind(this);
    this.onContextMenuBound = (e: MouseEvent) => {
      if (this.controlEnabled && this.activeGrapple) {
        e.preventDefault();
      }
    };
    this.onBlurBound = this.clearInputs.bind(this);

    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('mousedown', this.onMouseDownBound);
    window.addEventListener('mouseup', this.onMouseUpBound);
    window.addEventListener('contextmenu', this.onContextMenuBound);
    window.addEventListener('blur', this.onBlurBound);
  }

  setCallbacks(callbacks: PlayerControllerCallbacks): void {
    this.callbacks = callbacks;
  }

  getPosition(out = new THREE.Vector3()): THREE.Vector3 {
    return out.copy(this.position);
  }

  getVelocity(out = new THREE.Vector3()): THREE.Vector3 {
    return out.copy(this.velocity);
  }

  getYaw(): number {
    return this.yaw;
  }

  isGrounded(): boolean {
    return this.grounded;
  }

  isRunning(): boolean {
    return this.running;
  }

  isSwinging(): boolean {
    return this.activeGrapple !== null;
  }

  isClimbing(): boolean {
    return this.climbing;
  }

  getAvailableGrapplePoint(): GrapplePoint | null {
    return this.availableGrapple;
  }

  getActiveGrapplePoint(): GrapplePoint | null {
    return this.activeGrapple;
  }

  isInteractHeld(): boolean {
    return this.controlEnabled && (this.keys.has('KeyE') || this.touchInput.interact);
  }

  setControlEnabled(enabled: boolean): void {
    this.controlEnabled = enabled;
    if (!enabled) {
      this.clearInputs();
      if (this.activeGrapple) {
        this.releaseGrapple(false);
      }
      this.climbing = false;
      this.climbCollider = null;
    }
  }

  /** Programmatic mobile/touch input API matching TouchInputState. */
  setTouchInput(partial: Partial<TouchInputState>): void {
    Object.assign(this.touchInput, partial);

    // Apply look delta directly to camera
    if (partial.lookDeltaX || partial.lookDeltaY) {
      this.camera.applyLookDelta(partial.lookDeltaX ?? 0, partial.lookDeltaY ?? 0);
      this.touchInput.lookDeltaX = 0;
      this.touchInput.lookDeltaY = 0;
    }

    // Edge-trigger jump
    if (this.touchInput.jump && !this.prevTouchJump) {
      this.onJumpPressed();
    }
    this.prevTouchJump = this.touchInput.jump;

    // Edge-trigger interact
    if (this.touchInput.interact && !this.prevTouchInteract && this.controlEnabled) {
      this.callbacks.onInteractPress?.();
    }
    this.prevTouchInteract = this.touchInput.interact;

    // Edge-trigger grapple toggle
    if (this.touchInput.grapple && !this.prevTouchGrapple && this.controlEnabled) {
      if (this.activeGrapple) {
        this.releaseGrapple(true);
      } else {
        this.tryGrapple();
      }
    }
    this.prevTouchGrapple = this.touchInput.grapple;
  }

  setStitchingState(active: boolean, progress = 0, lookTarget?: THREE.Vector3): void {
    this.isStitching = active;
    this.stitchProgress = progress;
    if (active && lookTarget) {
      this.stitchLookTarget = lookTarget.clone();
    } else if (!active) {
      this.stitchLookTarget = null;
    }
  }

  setForcedAnimState(state: StitchAnimState | null, unravelProgress = 0): void {
    this.forcedAnimState = state;
    this.forcedUnravelProgress = unravelProgress;
  }

  teleport(x: number, y: number, z: number, yaw?: number): void {
    this.releaseGrapple(false);
    this.climbing = false;
    this.climbCollider = null;
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    if (yaw !== undefined) {
      this.yaw = yaw;
    }
    this.lastSafePos.set(x, y, z);
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.model.root.position.copy(this.position);
    this.model.root.rotation.y = this.yaw;
    this.model.resetSimulation();
    setPlayerPositionUniform(this.position);
    this.camera.snapToTarget(this.position);
  }

  /** Attempts to latch Stitch's red yarn grapple line to the nearest valid GrapplePoint. */
  tryGrapple(): boolean {
    if (!this.controlEnabled || !this.availableGrapple || this.activeGrapple) {
      return false;
    }
    this.activeGrapple = this.availableGrapple;
    this.climbing = false;
    this.climbCollider = null;
    this.grounded = false;

    const handPos = this.model.getStitchHandWorldPosition(_tmpHandPos);
    const dist = handPos.distanceTo(this.activeGrapple.position);
    this.ropeLength = THREE.MathUtils.clamp(
      dist * 0.96,
      2.6,
      Math.max(4.5, this.activeGrapple.maxRange * 0.96),
    );
    this.ropeVibration = 1.0;
    this.ropeTime = 0;
    this.ropeMesh.visible = true;

    // Give a gentle initial lift so latching from ground feels crisp and buoyant
    if (this.velocity.y < 2.2) {
      this.velocity.y = Math.max(this.velocity.y + 3.4, 3.0);
    }

    this.callbacks.onGrappleLatch?.(this.activeGrapple);
    return true;
  }

  /** Releases active grapple, optionally applying a joyful upward + forward launch boost. */
  releaseGrapple(launchBoost = false): void {
    if (!this.activeGrapple) return;
    this.activeGrapple = null;
    this.ropeMesh.visible = false;

    if (launchBoost) {
      const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      if (horizSpeed > 0.4) {
        const boost = 1.25;
        this.velocity.x *= boost;
        this.velocity.z *= boost;
      } else {
        this.camera.getForwardXZ(_tmpForward);
        this.velocity.x += _tmpForward.x * 4.5;
        this.velocity.z += _tmpForward.z * 4.5;
      }
      this.velocity.y = Math.max(this.velocity.y + 5.2, 9.4);
      this.animator.triggerSquashStretch(1.24);
      this.callbacks.onJump?.();
    }

    this.callbacks.onGrappleRelease?.();
  }

  update(
    dt: number,
    terrain: TerrainQuery,
    colliders: WorldCollider[],
    grapplePoints: GrapplePoint[],
  ): void {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
    this.climbCooldown = Math.max(0, this.climbCooldown - safeDt);
    this.recoveryCooldown = Math.max(0, this.recoveryCooldown - safeDt);
    this.landAnimTimer = Math.max(0, this.landAnimTimer - safeDt);
    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - safeDt);

    // Update grapple candidate search
    this.availableGrapple = this.controlEnabled
      ? this.findBestGrapplePoint(grapplePoints)
      : null;

    // Gather camera-relative input vector
    const rawMove = this.readMoveInput();

    if (this.forcedAnimState !== null) {
      // Cinematic / Finale directed mode — hold position cleanly & animate
      this.velocity.set(0, 0, 0);
      this.running = false;
      this.model.root.position.copy(this.position);
      this.model.root.rotation.y = this.yaw;
      this.animator.update(safeDt, {
        state: this.forcedAnimState,
        speed: 0,
        maxSpeed: RUN_SPEED,
        verticalVelocity: 0,
        grounded: true,
        turnRate: 0,
        unravelProgress: this.forcedUnravelProgress,
      });
      this.model.updatePhysics(safeDt, this.velocity, terrain);
      setPlayerPositionUniform(this.position);
      this.updatePuffParticles(safeDt);
      return;
    }

    if (this.isStitching) {
      // Softly slow to a stop and face the stitchable object while weaving
      const dampRate = 1 - Math.exp(-16 * safeDt);
      this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, 0, dampRate);
      this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, 0, dampRate);
      this.velocity.y -= GRAVITY * safeDt;
      this.position.addScaledVector(this.velocity, safeDt);
      this.resolveGroundAndColliders(terrain, colliders, safeDt);

      if (this.stitchLookTarget) {
        const targetYaw = Math.atan2(
          this.stitchLookTarget.x - this.position.x,
          this.stitchLookTarget.z - this.position.z,
        );
        const diff = shortestAngleDiff(this.yaw, targetYaw);
        this.yaw += diff * (1 - Math.exp(-12 * safeDt));
      }
      this.running = false;
    } else if (this.activeGrapple) {
      this.updateSwingPhysics(safeDt, rawMove, terrain, colliders);
    } else if (this.climbing && this.climbCollider) {
      this.updateClimbPhysics(safeDt, rawMove, terrain, colliders);
    } else {
      this.updateLocomotionPhysics(safeDt, rawMove, terrain, colliders);
    }

    // Check abyss / deep water / world-bounds soft recovery
    this.checkSafeRecovery(terrain);

    // Sync Stitch model transform & global shader uPlayerPos
    this.model.root.position.copy(this.position);
    this.model.root.rotation.y = this.yaw;
    setPlayerPositionUniform(this.position);

    // Choose expressive animation state
    const animState = this.resolveAnimState();
    const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);

    let swingPitch = 0;
    let swingRoll = 0;
    if (this.activeGrapple) {
      const forwardX = Math.sin(this.yaw);
      const forwardZ = Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);
      const fwdVel = this.velocity.x * forwardX + this.velocity.z * forwardZ;
      const sideVel = this.velocity.x * rightX + this.velocity.z * rightZ;
      swingPitch = THREE.MathUtils.clamp(fwdVel * 0.055, -0.65, 0.65);
      swingRoll = THREE.MathUtils.clamp(-sideVel * 0.05, -0.45, 0.45);
    }

    this.animator.update(safeDt, {
      state: animState,
      speed: horizSpeed,
      maxSpeed: this.running ? RUN_SPEED : WALK_SPEED,
      verticalVelocity: this.velocity.y,
      grounded: this.grounded,
      turnRate: this.turnRate,
      climbVelocityX: this.climbVelX,
      climbVelocityY: this.climbVelY,
      swingPitch,
      swingRoll,
      stitchProgress: this.stitchProgress,
    });

    // Update Verlet scarf & trailing thread physics after model pose is final
    this.model.updatePhysics(safeDt, this.velocity, terrain);

    // Update dynamic grapple yarn rope mesh if active
    if (this.activeGrapple) {
      this.updateRopeVisual(safeDt);
    }

    // Update soft recovery yarn-puff burst
    this.updatePuffParticles(safeDt);
  }

  private readMoveInput(): { x: number; y: number; sprint: boolean } {
    if (!this.controlEnabled) {
      return { x: 0, y: 0, sprint: false };
    }

    let ix = 0;
    let iy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;

    // Blend touch joystick if active
    if (Math.abs(this.touchInput.moveX) > 0.04 || Math.abs(this.touchInput.moveY) > 0.04) {
      ix += this.touchInput.moveX;
      iy += this.touchInput.moveY;
    }

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }

    const sprint =
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touchInput.sprint;

    return { x: ix, y: iy, sprint };
  }

  private updateLocomotionPhysics(
    dt: number,
    rawMove: { x: number; y: number; sprint: boolean },
    terrain: TerrainQuery,
    colliders: WorldCollider[],
  ): void {
    const inputMag = Math.hypot(rawMove.x, rawMove.y);
    this.running = inputMag > 0.25 && rawMove.sprint;

    // Camera-relative world movement direction
    this.camera.getForwardXZ(_tmpForward);
    this.camera.getRightXZ(_tmpRight);
    _tmpMoveDir
      .set(0, 0, 0)
      .addScaledVector(_tmpForward, rawMove.y)
      .addScaledVector(_tmpRight, rawMove.x);

    const moveMag = _tmpMoveDir.length();
    if (moveMag > 1e-4) {
      _tmpMoveDir.divideScalar(moveMag);
    }

    const maxSpeed = this.grounded
      ? this.running
        ? RUN_SPEED
        : WALK_SPEED
      : Math.max(AIR_MAX_SPEED, this.running ? RUN_SPEED * 0.92 : WALK_SPEED);

    const targetVx = _tmpMoveDir.x * maxSpeed * Math.min(1, inputMag);
    const targetVz = _tmpMoveDir.z * maxSpeed * Math.min(1, inputMag);

    const accel = this.grounded
      ? inputMag > 0.05
        ? GROUND_ACCEL
        : GROUND_DECEL
      : inputMag > 0.05
        ? AIR_ACCEL
        : 2.2;

    const blend = 1 - Math.exp(-accel * dt);
    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVx, blend);
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVz, blend);

    // Smooth facing rotation toward movement direction
    const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (inputMag > 0.08 && horizSpeed > 0.2) {
      const desiredYaw = Math.atan2(_tmpMoveDir.x, _tmpMoveDir.z);
      const diff = shortestAngleDiff(this.yaw, desiredYaw);
      const step = diff * (1 - Math.exp(-13.5 * dt));
      this.turnRate = step / dt;
      this.yaw += step;
    } else {
      this.turnRate = THREE.MathUtils.lerp(this.turnRate, 0, 1 - Math.exp(-10 * dt));
    }

    // Coyote time tracking
    if (this.grounded) {
      this.coyoteTimer = COYOTE_TIME;
      this.airTime = 0;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.airTime += dt;
    }

    // Execute buffered / coyote jump!
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.velocity.y = JUMP_VELOCITY;
      this.grounded = false;
      this.standingOnCollider = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.callbacks.onJump?.();
    }

    // Gravity (with crisp variable-height jump cut when Space released early)
    const risingCut =
      !this.grounded && this.velocity.y > 0 && !this.jumpHeld && !this.touchInput.jump
        ? 1.55
        : 1.0;
    this.velocity.y -= GRAVITY * risingCut * dt;
    this.velocity.y = Math.max(this.velocity.y, -28);

    // Slope slide if standing on terrain steeper than slope limit
    if (this.grounded && !this.standingOnCollider) {
      terrain.getNormalAt(this.position.x, this.position.z, _tmpNormal);
      if (_tmpNormal.y < MIN_WALKABLE_NORMAL_Y) {
        this.velocity.x += _tmpNormal.x * 16.0 * dt;
        this.velocity.z += _tmpNormal.z * 16.0 * dt;
      }
    }

    // Integrate position
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;

    // Resolve collisions & check climbable yarn walls
    const touchedClimb = this.resolveGroundAndColliders(terrain, colliders, dt);

    if (
      touchedClimb &&
      this.climbCooldown <= 0 &&
      inputMag > 0.2 &&
      _tmpMoveDir.dot(touchedClimb.normal) < -0.35
    ) {
      // Latch onto climbable knitted cliff-mat!
      this.climbing = true;
      this.climbCollider = touchedClimb.collider;
      this.climbNormal.copy(touchedClimb.normal);
      this.velocity.set(0, 0, 0);
      this.grounded = false;
      this.yaw = Math.atan2(-this.climbNormal.x, -this.climbNormal.z);
    }
  }

  private updateClimbPhysics(
    dt: number,
    rawMove: { x: number; y: number; sprint: boolean },
    terrain: TerrainQuery,
    colliders: WorldCollider[],
  ): void {
    const col = this.climbCollider;
    if (!col || !col.active) {
      this.climbing = false;
      this.climbCollider = null;
      return;
    }

    // Kick off climb on jump
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = 0;
      this.climbing = false;
      this.climbCollider = null;
      this.climbCooldown = 0.35;
      this.velocity.set(
        this.climbNormal.x * 5.2,
        JUMP_VELOCITY * 0.92,
        this.climbNormal.z * 5.2,
      );
      this.callbacks.onJump?.();
      return;
    }

    const climbSpeedY = rawMove.sprint ? 4.4 : 3.3;
    const climbSpeedX = 2.4;

    // Tangent vector along wall surface
    _tmpSide.crossVectors(_tmpUp, this.climbNormal).normalize();

    this.climbVelY = rawMove.y * climbSpeedY;
    this.climbVelX = rawMove.x * climbSpeedX;

    this.position.y += this.climbVelY * dt;
    this.position.addScaledVector(_tmpSide, this.climbVelX * dt);

    // Keep Stitch tucked cleanly against the climbable face
    const box = col.box;
    if (Math.abs(this.climbNormal.z) > Math.abs(this.climbNormal.x)) {
      this.position.x = THREE.MathUtils.clamp(
        this.position.x,
        box.min.x + 0.15,
        box.max.x - 0.15,
      );
      this.position.z =
        this.climbNormal.z > 0 ? box.max.z + PLAYER_RADIUS : box.min.z - PLAYER_RADIUS;
    } else {
      this.position.z = THREE.MathUtils.clamp(
        this.position.z,
        box.min.z + 0.15,
        box.max.z - 0.15,
      );
      this.position.x =
        this.climbNormal.x > 0 ? box.max.x + PLAYER_RADIUS : box.min.x - PLAYER_RADIUS;
    }

    // Face into the climbable yarn wall
    const wallYaw = Math.atan2(-this.climbNormal.x, -this.climbNormal.z);
    this.yaw += shortestAngleDiff(this.yaw, wallYaw) * (1 - Math.exp(-16 * dt));

    // Reached top of climbable cliff -> mantle gracefully onto top ledge!
    if (this.position.y >= box.max.y - 0.25 && rawMove.y > 0.1) {
      this.climbing = false;
      this.climbCollider = null;
      this.climbCooldown = 0.4;
      this.position.y = box.max.y + 0.08;
      this.position.addScaledVector(this.climbNormal, -0.58);
      this.velocity.set(-this.climbNormal.x * 2.5, 3.8, -this.climbNormal.z * 2.5);
      this.animator.triggerSquashStretch(1.16);
      return;
    }

    // Climbed down to ground -> detach cleanly
    const groundY = terrain.getHeightAt(this.position.x, this.position.z);
    if (this.position.y <= groundY + 0.06 && rawMove.y < -0.1) {
      this.climbing = false;
      this.climbCollider = null;
      this.climbCooldown = 0.3;
      this.position.y = groundY;
      this.grounded = true;
      this.resolveGroundAndColliders(terrain, colliders, dt);
    }
  }

  private updateSwingPhysics(
    dt: number,
    rawMove: { x: number; y: number; sprint: boolean },
    terrain: TerrainQuery,
    colliders: WorldCollider[],
  ): void {
    const anchor = this.activeGrapple!;
    this.ropeTime += dt;
    this.ropeVibration = Math.max(0, this.ropeVibration - dt * 2.6);

    // Space launches gracefully forward & up off the swing!
    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = 0;
      this.releaseGrapple(true);
      return;
    }

    // Directional swing pump using camera-relative WASD
    this.camera.getForwardXZ(_tmpForward);
    this.camera.getRightXZ(_tmpRight);
    _tmpMoveDir
      .set(0, 0, 0)
      .addScaledVector(_tmpForward, rawMove.y)
      .addScaledVector(_tmpRight, rawMove.x);

    if (_tmpMoveDir.lengthSq() > 1e-4) {
      _tmpMoveDir.normalize();
      const pumpForce = rawMove.sprint ? 19.5 : 15.5;
      this.velocity.x += _tmpMoveDir.x * pumpForce * dt;
      this.velocity.z += _tmpMoveDir.z * pumpForce * dt;
    }

    // Slight automatic reel-in if hanging low so Stitch stays clear of ground
    const targetMinRope = 3.0;
    const terrainBelow = terrain.getHeightAt(this.position.x, this.position.z);
    if (this.position.y < terrainBelow + 1.1 && this.ropeLength > targetMinRope) {
      this.ropeLength = Math.max(targetMinRope, this.ropeLength - dt * 3.5);
    }

    // Gravity & gentle air damping
    this.velocity.y -= GRAVITY * 0.92 * dt;
    const airDrag = Math.exp(-0.35 * dt);
    this.velocity.multiplyScalar(airDrag);

    // Clamp max swing velocity so swings feel exhilarating but never chaotic
    const maxSwingSpeed = 19.0;
    if (this.velocity.lengthSq() > maxSwingSpeed * maxSwingSpeed) {
      this.velocity.setLength(maxSwingSpeed);
    }

    // Integrate
    this.position.addScaledVector(this.velocity, dt);

    // Pendulum constraint from Stitch's upper hand (~y + 1.15) to grapple point
    const handY = this.position.y + 1.15;
    _tmpToAnchor.set(
      this.position.x - anchor.position.x,
      handY - anchor.position.y,
      this.position.z - anchor.position.z,
    );
    const dist = _tmpToAnchor.length();
    if (dist > this.ropeLength && dist > 1e-4) {
      _tmpToAnchor.divideScalar(dist); // unit vector from anchor -> player
      // Pull position onto pendulum sphere
      this.position.x = anchor.position.x + _tmpToAnchor.x * this.ropeLength;
      this.position.y = anchor.position.y + _tmpToAnchor.y * this.ropeLength - 1.15;
      this.position.z = anchor.position.z + _tmpToAnchor.z * this.ropeLength;

      // Remove outward radial velocity component
      const radialVel = this.velocity.dot(_tmpToAnchor);
      if (radialVel > 0) {
        this.velocity.addScaledVector(_tmpToAnchor, -radialVel);
      }
    }

    // Face along swing velocity
    const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (horizSpeed > 0.6) {
      const desiredYaw = Math.atan2(this.velocity.x, this.velocity.z);
      const diff = shortestAngleDiff(this.yaw, desiredYaw);
      this.yaw += diff * (1 - Math.exp(-8.5 * dt));
    }

    // Prevent clipping into terrain or colliders while swinging
    const floorY = terrain.getHeightAt(this.position.x, this.position.z);
    if (this.position.y < floorY + 0.15) {
      this.position.y = floorY + 0.15;
      if (this.velocity.y < 0) this.velocity.y = 0;
    }
    this.resolveHorizontalCollidersOnly(colliders);
    this.grounded = false;
  }

  private resolveHorizontalCollidersOnly(colliders: WorldCollider[]): void {
    for (let i = 0; i < colliders.length; i++) {
      const col = colliders[i];
      if (!col.active) continue;
      const box = col.box;
      if (this.position.y + PLAYER_HEIGHT <= box.min.y || this.position.y >= box.max.y) {
        continue;
      }
      const closestX = THREE.MathUtils.clamp(this.position.x, box.min.x, box.max.x);
      const closestZ = THREE.MathUtils.clamp(this.position.z, box.min.z, box.max.z);
      const dx = this.position.x - closestX;
      const dz = this.position.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
        if (distSq > 1e-6) {
          const d = Math.sqrt(distSq);
          const push = PLAYER_RADIUS - d;
          this.position.x += (dx / d) * push;
          this.position.z += (dz / d) * push;
        }
      }
    }
  }

  private resolveGroundAndColliders(
    terrain: TerrainQuery,
    colliders: WorldCollider[],
    _dt: number,
  ): { collider: WorldCollider; normal: THREE.Vector3 } | null {
    const wasGrounded = this.grounded;
    const impactSpeed = -this.velocity.y;
    let touchedClimb: { collider: WorldCollider; normal: THREE.Vector3 } | null = null;

    // 1. Evaluate terrain height & walkable collider top surfaces
    let bestFloorY = terrain.getHeightAt(this.position.x, this.position.z);
    let floorSurface: SurfaceKind = terrain.isWaterAt(this.position.x, this.position.z)
      ? 'water'
      : 'wool';
    let onColliderFloor = false;

    for (let i = 0; i < colliders.length; i++) {
      const col = colliders[i];
      if (!col.active) continue;
      const box = col.box;

      // Horizontal overlap check with player cylinder radius
      if (
        this.position.x + PLAYER_RADIUS <= box.min.x ||
        this.position.x - PLAYER_RADIUS >= box.max.x ||
        this.position.z + PLAYER_RADIUS <= box.min.z ||
        this.position.z - PLAYER_RADIUS >= box.max.z
      ) {
        continue;
      }

      // Walkable top surface / step-up check (0.45m smooth ledge step-up!)
      const isWalkable = col.walkable !== false;
      if (
        isWalkable &&
        this.position.y >= box.max.y - STEP_UP_HEIGHT &&
        this.position.y <= box.max.y + 0.55 &&
        this.velocity.y <= 1.2
      ) {
        if (box.max.y > bestFloorY) {
          bestFloorY = box.max.y;
          floorSurface = col.surface ?? 'wood';
          onColliderFloor = true;
        }
        continue;
      }

      // Ceiling bonk check
      if (
        this.velocity.y > 0 &&
        this.position.y + PLAYER_HEIGHT > box.min.y &&
        this.position.y < box.min.y
      ) {
        this.position.y = box.min.y - PLAYER_HEIGHT;
        this.velocity.y = 0;
        continue;
      }

      // Horizontal side push-out
      if (
        this.position.y + PLAYER_HEIGHT > box.min.y + 0.05 &&
        this.position.y < box.max.y - STEP_UP_HEIGHT
      ) {
        const penLeft = this.position.x + PLAYER_RADIUS - box.min.x;
        const penRight = box.max.x - (this.position.x - PLAYER_RADIUS);
        const penBack = this.position.z + PLAYER_RADIUS - box.min.z;
        const penFront = box.max.z - (this.position.z - PLAYER_RADIUS);
        const minPen = Math.min(penLeft, penRight, penBack, penFront);

        let nx = 0;
        let nz = 0;
        if (minPen === penLeft) {
          this.position.x -= penLeft;
          nx = -1;
          if (this.velocity.x > 0) this.velocity.x = 0;
        } else if (minPen === penRight) {
          this.position.x += penRight;
          nx = 1;
          if (this.velocity.x < 0) this.velocity.x = 0;
        } else if (minPen === penBack) {
          this.position.z -= penBack;
          nz = -1;
          if (this.velocity.z > 0) this.velocity.z = 0;
        } else {
          this.position.z += penFront;
          nz = 1;
          if (this.velocity.z < 0) this.velocity.z = 0;
        }

        if (col.climbable) {
          touchedClimb = {
            collider: col,
            normal: new THREE.Vector3(nx, 0, nz),
          };
        }
      }
    }

    // Re-sample terrain after horizontal push-out if not standing on a collider
    if (!onColliderFloor) {
      bestFloorY = Math.max(bestFloorY, terrain.getHeightAt(this.position.x, this.position.z));
    }

    // Snap / land onto floor (with slight downhill ground-hugging when previously grounded)
    const snapMargin = wasGrounded && this.velocity.y <= 0 ? 0.34 : 0.04;
    if (this.position.y <= bestFloorY + snapMargin && this.velocity.y <= 0.6) {
      this.position.y = bestFloorY;
      this.velocity.y = 0;
      this.grounded = true;
      this.standingOnCollider = onColliderFloor;
      this.currentSurface = floorSurface;

      if (!wasGrounded && this.airTime > 0.14 && impactSpeed > 3.2) {
        this.landAnimTimer = 0.16;
        this.callbacks.onLand?.(impactSpeed);
      }

      // Record safe respawn spot on solid dry land inside world bounds
      if (
        !terrain.isWaterAt(this.position.x, this.position.z) &&
        Math.abs(this.position.x) < WORLD_SAFE_LIMIT - 4 &&
        Math.abs(this.position.z) < WORLD_SAFE_LIMIT - 4
      ) {
        terrain.getNormalAt(this.position.x, this.position.z, _tmpNormal);
        if (onColliderFloor || _tmpNormal.y >= 0.78) {
          this.lastSafePos.copy(this.position);
        }
      }
    } else {
      this.grounded = false;
      this.standingOnCollider = false;
    }

    return touchedClimb;
  }

  private checkSafeRecovery(terrain: TerrainQuery): void {
    if (this.recoveryCooldown > 0) return;

    const outOfBounds =
      Math.abs(this.position.x) > WORLD_SAFE_LIMIT + 4 ||
      Math.abs(this.position.z) > WORLD_SAFE_LIMIT + 4;
    const fellAbyss = this.position.y < ABYSS_Y;

    // Deep water check: Azure Coast lagoon / deep river (ignore shallow ankle-deep stream!)
    const inDeepWater =
      !this.standingOnCollider &&
      !this.activeGrapple &&
      terrain.isWaterAt(this.position.x, this.position.z) &&
      this.position.y < 2.25;

    if (outOfBounds || fellAbyss || inDeepWater) {
      this.recoveryCooldown = 1.0;
      this.releaseGrapple(false);
      this.climbing = false;
      this.climbCollider = null;

      this.position.set(
        this.lastSafePos.x,
        this.lastSafePos.y + 1.05,
        this.lastSafePos.z,
      );
      this.velocity.set(0, 2.2, 0);
      this.grounded = false;
      this.model.root.position.copy(this.position);
      this.model.resetSimulation();
      this.triggerYarnPuff(this.position);
      this.callbacks.onJump?.();
    }
  }

  private triggerYarnPuff(origin: THREE.Vector3): void {
    this.puffOrigin.copy(origin);
    this.puffTimer = 0.85;
    this.puffPoints.visible = true;
    const pos = this.puffGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < PUFF_COUNT; i++) {
      pos.setXYZ(i, origin.x, origin.y + 0.65, origin.z);
    }
    pos.needsUpdate = true;
  }

  private updatePuffParticles(dt: number): void {
    if (this.puffTimer <= 0) {
      this.puffPoints.visible = false;
      return;
    }
    this.puffTimer = Math.max(0, this.puffTimer - dt);
    const elapsed = 0.85 - this.puffTimer;
    const pos = this.puffGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < PUFF_COUNT; i++) {
      const v = this.puffVelocities[i];
      pos.setXYZ(
        i,
        this.puffOrigin.x + v.x * elapsed,
        this.puffOrigin.y + 0.65 + v.y * elapsed - 2.6 * elapsed * elapsed,
        this.puffOrigin.z + v.z * elapsed,
      );
    }
    pos.needsUpdate = true;
    this.puffMat.opacity = THREE.MathUtils.clamp(this.puffTimer / 0.85, 0, 1) * 0.9;
  }

  private findBestGrapplePoint(points: GrapplePoint[]): GrapplePoint | null {
    if (points.length === 0) return null;

    this.camera.getForwardXZ(_tmpCamForward);
    let best: GrapplePoint | null = null;
    let bestScore = Infinity;

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const dx = pt.position.x - this.position.x;
      const dy = pt.position.y - (this.position.y + 1.1);
      const dz = pt.position.z - this.position.z;
      const dist = Math.hypot(dx, dy, dz);

      if (dist > pt.maxRange || dist < 2.2) continue;
      if (dy < -1.0) continue; // Grapple anchor should generally be above or level with Stitch

      const horizDist = Math.hypot(dx, dz) || 1;
      const dot = (dx / horizDist) * _tmpCamForward.x + (dz / horizDist) * _tmpCamForward.z;
      if (dot < -0.15) continue; // Don't latch behind the camera

      // Prefer closer points well-aligned with camera view
      const score = dist * (1.35 - dot * 0.55);
      if (score < bestScore) {
        bestScore = score;
        best = pt;
      }
    }

    return best;
  }

  private updateRopeVisual(_dt: number): void {
    if (!this.activeGrapple) return;
    const start = this.model.getStitchHandWorldPosition(_tmpHandPos);
    const end = this.activeGrapple.position;

    const currentDist = start.distanceTo(end);
    const slack = Math.max(0, this.ropeLength - currentDist);
    const sag = Math.min(1.1, slack * 0.55 + 0.08);
    const vibAmp = this.ropeVibration * 0.16;

    const posAttr = this.ropeGeo.attributes.position as THREE.BufferAttribute;
    const normAttr = this.ropeGeo.attributes.normal as THREE.BufferAttribute;
    const ringVerts = ROPE_RADIAL_SEGS + 1;

    _tmpTan.subVectors(end, start).normalize();
    _tmpSide.crossVectors(_tmpTan, _tmpUp);
    if (_tmpSide.lengthSq() < 1e-4) _tmpSide.set(1, 0, 0);
    else _tmpSide.normalize();
    _tmpNorm.crossVectors(_tmpSide, _tmpTan).normalize();

    for (let i = 0; i <= ROPE_SEGMENTS; i++) {
      const u = i / ROPE_SEGMENTS;
      const arch = Math.sin(u * Math.PI);
      const vib = Math.sin(u * Math.PI * 3.0 + this.ropeTime * 34.0) * vibAmp * arch;

      _tmpV0.lerpVectors(start, end, u);
      _tmpV0.y -= arch * sag;
      _tmpV0.addScaledVector(_tmpSide, vib);

      const radius = 0.026 + (1 - arch) * 0.008;
      for (let j = 0; j <= ROPE_RADIAL_SEGS; j++) {
        const theta = (j / ROPE_RADIAL_SEGS) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const nx = _tmpSide.x * cosT + _tmpNorm.x * sinT;
        const ny = _tmpSide.y * cosT + _tmpNorm.y * sinT;
        const nz = _tmpSide.z * cosT + _tmpNorm.z * sinT;

        const idx = i * ringVerts + j;
        posAttr.setXYZ(idx, _tmpV0.x + nx * radius, _tmpV0.y + ny * radius, _tmpV0.z + nz * radius);
        normAttr.setXYZ(idx, nx, ny, nz);
      }
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  }

  private resolveAnimState(): StitchAnimState {
    if (this.forcedAnimState) return this.forcedAnimState;
    if (this.isStitching) return 'stitch';
    if (this.activeGrapple) return 'swing';
    if (this.climbing) return 'climb';

    if (!this.grounded) {
      return this.velocity.y > 0.6 ? 'jump' : 'fall';
    }

    if (this.landAnimTimer > 0) return 'land';

    const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (horizSpeed > 0.45) {
      return this.running && horizSpeed > 5.8 ? 'run' : 'walk';
    }
    return 'idle';
  }

  private onJumpPressed(): void {
    if (!this.controlEnabled || this.isStitching) return;
    this.jumpBufferTimer = JUMP_BUFFER_TIME;
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }
    this.keys.add(e.code);

    if (!this.controlEnabled) return;

    if (e.code === 'Space') {
      if (!e.repeat) {
        this.jumpHeld = true;
        this.onJumpPressed();
      }
      e.preventDefault();
    } else if (e.code === 'KeyE' && !e.repeat) {
      this.callbacks.onInteractPress?.();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
    if (e.code === 'Space') {
      this.jumpHeld = false;
    }
  }

  private handleMouseDown(e: MouseEvent): void {
    if (!this.controlEnabled) return;
    // Ignore clicks on UI buttons/overlays
    if (e.target instanceof HTMLElement && e.target.closest('#ui-root')) {
      return;
    }

    if (e.button === 0) {
      this.pointerDownPos = { x: e.clientX, y: e.clientY, time: performance.now() };
      // If pointer is locked, fire LMB immediately for snappy grapple/stitch feel
      if (this.camera.isPointerLocked()) {
        this.handlePrimaryClick();
      }
    } else if (e.button === 2) {
      if (this.activeGrapple) {
        this.releaseGrapple(false);
      }
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (!this.controlEnabled) return;
    if (e.button === 0 && !this.camera.isPointerLocked()) {
      if (e.target instanceof HTMLElement && e.target.closest('#ui-root')) {
        return;
      }
      const dist = Math.hypot(
        e.clientX - this.pointerDownPos.x,
        e.clientY - this.pointerDownPos.y,
      );
      const elapsed = performance.now() - this.pointerDownPos.time;
      // Short non-drag click fires primary action (grapple/stitch) even without pointer lock
      if (dist < 8 && elapsed < 350) {
        this.handlePrimaryClick();
      }
    }
  }

  private handlePrimaryClick(): void {
    if (this.activeGrapple) return;
    const consumed = this.callbacks.onPrimaryAction?.();
    if (!consumed && this.availableGrapple) {
      this.tryGrapple();
    }
  }

  private clearInputs(): void {
    this.keys.clear();
    this.jumpHeld = false;
    this.touchInput.moveX = 0;
    this.touchInput.moveY = 0;
    this.touchInput.jump = false;
    this.touchInput.sprint = false;
    this.touchInput.interact = false;
    this.touchInput.grapple = false;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('mousedown', this.onMouseDownBound);
    window.removeEventListener('mouseup', this.onMouseUpBound);
    window.removeEventListener('contextmenu', this.onContextMenuBound);
    window.removeEventListener('blur', this.onBlurBound);

    this.ropeGeo.dispose();
    this.ropeMat.dispose();
    this.ropeMesh.removeFromParent();

    this.puffGeo.dispose();
    this.puffMat.dispose();
    this.puffPoints.removeFromParent();
  }
}
