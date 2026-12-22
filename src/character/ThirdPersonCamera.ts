import * as THREE from 'three';
import type { TerrainQuery, WorldCollider } from '../types';

export interface CinematicShotConfig {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov?: number;
  duration?: number;
  holdDuration?: number;
  orbitSpeed?: number;
  orbitRadius?: number;
  autoRelease?: boolean;
  onComplete?: () => void;
}

const _tmpFocus = new THREE.Vector3();
const _tmpDesired = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _tmpHit = new THREE.Vector3();
const _tmpInflated = new THREE.Box3();
const _tmpRay = new THREE.Ray();
const _tmpSample = new THREE.Vector3();
const _tmpCamPos = new THREE.Vector3();
const _tmpCamTarget = new THREE.Vector3();
const _tmpForward = new THREE.Vector3();
const _tmpRight = new THREE.Vector3();
const _tmpNormal = new THREE.Vector3();

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function easeInOutCubic(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export class ThirdPersonCamera {
  readonly camera: THREE.PerspectiveCamera;
  private readonly domElement: HTMLElement;

  private yaw = 0;
  private pitch = 0.30;
  private targetYaw = 0;
  private targetPitch = 0.30;

  private preferredDistance = 5.2;
  private currentDistance = 5.2;
  private readonly minDistance = 3.0;
  private readonly maxDistance = 8.4;

  private readonly minPitch = -0.24;
  private readonly maxPitch = 1.12;

  private sensitivity = 1.0;
  private enabled = true;
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private pointerLocked = false;

  private smoothedFocus = new THREE.Vector3(0, 4, 98);
  private currentLookAt = new THREE.Vector3(0, 4, 90);
  private currentPos = new THREE.Vector3(0, 6.5, 103.5);
  private lookAhead = new THREE.Vector3();
  private initialized = false;

  private baseFov = 56;
  private currentFov = 56;

  // Menu orbit mode
  private menuMode = true;
  private menuElapsed = 0;
  private menuAnchor = new THREE.Vector3(0, 3.0, 98);
  private menuLookTarget = new THREE.Vector3(0, 8.5, 45);

  // Cinematic override state
  private cinematicActive = false;
  private cinematicPoseMode = false;
  private cinematicStartPos = new THREE.Vector3();
  private cinematicStartLook = new THREE.Vector3();
  private cinematicStartFov = 56;
  private cinematicTargetPos = new THREE.Vector3();
  private cinematicTargetLook = new THREE.Vector3();
  private cinematicTargetFov = 52;
  private cinematicElapsed = 0;
  private cinematicDuration = 1.5;
  private cinematicHold = 2.0;
  private cinematicOrbitSpeed = 0;
  private cinematicOrbitRadius = 0;
  private cinematicAutoRelease = false;
  private cinematicOnComplete?: () => void;

  // Release blend back into gameplay camera
  private releaseBlendTimer = 0;
  private releaseBlendDuration = 0;
  private releaseFromPos = new THREE.Vector3();
  private releaseFromLook = new THREE.Vector3();

  // Bound event listeners
  private readonly onMouseMoveBound: (e: MouseEvent) => void;
  private readonly onPointerDownBound: (e: PointerEvent) => void;
  private readonly onPointerUpBound: () => void;
  private readonly onWheelBound: (e: WheelEvent) => void;
  private readonly onPointerLockChangeBound: () => void;

  constructor(camera: THREE.PerspectiveCamera, domElement: HTMLElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.baseFov = camera.fov || 56;
    this.currentFov = this.baseFov;

    this.onMouseMoveBound = this.handleMouseMove.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onWheelBound = this.handleWheel.bind(this);
    this.onPointerLockChangeBound = this.handlePointerLockChange.bind(this);

    window.addEventListener('mousemove', this.onMouseMoveBound);
    this.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    this.domElement.addEventListener('wheel', this.onWheelBound, { passive: true });
    document.addEventListener('pointerlockchange', this.onPointerLockChangeBound);
  }

  getYaw(): number {
    return this.yaw;
  }

  getPitch(): number {
    return this.pitch;
  }

  isPointerLocked(): boolean {
    return this.pointerLocked;
  }

  isCinematicActive(): boolean {
    return this.cinematicActive;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.isDragging = false;
    }
  }

  setSensitivity(sensitivity: number): void {
    this.sensitivity = THREE.MathUtils.clamp(sensitivity, 0.2, 3.0);
  }

  setAngles(yaw: number, pitch?: number): void {
    this.yaw = yaw;
    this.targetYaw = yaw;
    if (pitch !== undefined) {
      const clamped = THREE.MathUtils.clamp(pitch, this.minPitch, this.maxPitch);
      this.pitch = clamped;
      this.targetPitch = clamped;
    }
  }

  snapToTarget(playerPos: THREE.Vector3): void {
    this.smoothedFocus.set(playerPos.x, playerPos.y + 1.25, playerPos.z);
    this.initialized = true;
    this.lookAhead.set(0, 0, 0);
  }

  setMenuMode(active: boolean, anchorPos?: THREE.Vector3, lookTarget?: THREE.Vector3): void {
    this.menuMode = active;
    if (anchorPos) {
      this.menuAnchor.copy(anchorPos);
    }
    if (lookTarget) {
      this.menuLookTarget.copy(lookTarget);
    }
    if (!active) {
      // Blend smoothly from menu view to gameplay view
      this.releaseFromPos.copy(this.camera.position);
      this.releaseFromLook.copy(this.currentLookAt);
      this.releaseBlendDuration = 0.85;
      this.releaseBlendTimer = 0.85;
    }
  }

  requestPointerLock(): void {
    try {
      if (document.pointerLockElement !== this.domElement && this.domElement.requestPointerLock) {
        const result = this.domElement.requestPointerLock() as unknown as Promise<void> | undefined;
        if (result && typeof result.catch === 'function') {
          result.catch(() => {});
        }
      }
    } catch {
      // Fallback to drag-orbit silently when pointer lock is unavailable
    }
  }

  exitPointerLock(): void {
    try {
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
    } catch {
      // Ignore
    }
  }

  applyLookDelta(deltaX: number, deltaY: number): void {
    if (!this.enabled || this.cinematicActive || this.menuMode) return;
    const scale = 0.0024 * this.sensitivity;
    this.targetYaw -= deltaX * scale;
    this.targetPitch = THREE.MathUtils.clamp(
      this.targetPitch + deltaY * scale,
      this.minPitch,
      this.maxPitch,
    );
  }

  lookAtWorldPoint(worldPoint: THREE.Vector3): void {
    const dx = worldPoint.x - this.smoothedFocus.x;
    const dy = worldPoint.y - this.smoothedFocus.y;
    const dz = worldPoint.z - this.smoothedFocus.z;
    const horiz = Math.hypot(dx, dz);
    if (horiz > 1e-4) {
      // Forward is (-sin(yaw), 0, -cos(yaw))
      this.targetYaw = Math.atan2(-dx, -dz);
      this.yaw = this.targetYaw;
    }
    const desiredPitch = THREE.MathUtils.clamp(
      -Math.atan2(dy, Math.max(horiz, 0.5)) + 0.18,
      this.minPitch,
      this.maxPitch,
    );
    this.targetPitch = desiredPitch;
    this.pitch = desiredPitch;
  }

  /** Horizontal forward vector on XZ plane (unit length) */
  getForwardXZ(out = new THREE.Vector3()): THREE.Vector3 {
    return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
  }

  /** Horizontal right vector on XZ plane (unit length) */
  getRightXZ(out = new THREE.Vector3()): THREE.Vector3 {
    return out.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();
  }

  /** Start a directed cinematic camera shot (e.g. Color Restoration Wave reveal). */
  startCinematicShot(config: CinematicShotConfig): void {
    this.cinematicActive = true;
    this.cinematicPoseMode = false;
    this.cinematicStartPos.copy(this.camera.position);
    this.cinematicStartLook.copy(this.currentLookAt);
    this.cinematicStartFov = this.camera.fov;

    this.cinematicTargetPos.copy(config.position);
    this.cinematicTargetLook.copy(config.lookAt);
    this.cinematicTargetFov = config.fov ?? 52;

    this.cinematicElapsed = 0;
    this.cinematicDuration = Math.max(0.05, config.duration ?? 1.4);
    this.cinematicHold = Math.max(0, config.holdDuration ?? 1.8);
    this.cinematicOrbitSpeed = config.orbitSpeed ?? 0;
    this.cinematicOrbitRadius =
      config.orbitRadius ??
      Math.hypot(
        config.position.x - config.lookAt.x,
        config.position.z - config.lookAt.z,
      );
    this.cinematicAutoRelease = config.autoRelease ?? true;
    this.cinematicOnComplete = config.onComplete;
  }

  /** Direct pose control used by FinaleDirector and DebugAPI. */
  setCameraPose(position: THREE.Vector3, lookAt: THREE.Vector3, fov?: number): void {
    this.cinematicActive = true;
    this.cinematicPoseMode = true;
    this.currentPos.copy(position);
    this.currentLookAt.copy(lookAt);
    this.camera.position.copy(position);
    this.camera.lookAt(lookAt);
    if (fov !== undefined && Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.currentFov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  /** Smoothly release cinematic override and blend back to gameplay orbit. */
  releaseCinematic(blendTime = 0.75): void {
    if (!this.cinematicActive) return;
    this.cinematicActive = false;
    this.cinematicPoseMode = false;
    this.cinematicOnComplete = undefined;

    if (blendTime > 0.01) {
      this.releaseFromPos.copy(this.camera.position);
      this.releaseFromLook.copy(this.currentLookAt);
      this.releaseBlendDuration = blendTime;
      this.releaseBlendTimer = blendTime;
    } else {
      this.releaseBlendTimer = 0;
    }
  }

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerVelocity: THREE.Vector3,
    terrain: TerrainQuery,
    colliders: WorldCollider[],
    options?: { isRunning?: boolean; isSwinging?: boolean; isStitching?: boolean },
  ): void {
    const safeDt = Math.min(Math.max(dt, 0.0001), 0.1);

    // 1. Direct pose mode (FinaleDirector / debug camera override)
    if (this.cinematicActive && this.cinematicPoseMode) {
      return;
    }

    // 2. Animated cinematic shot (color restoration wave reveal, etc.)
    if (this.cinematicActive) {
      this.updateCinematicShot(safeDt);
      return;
    }

    // 3. Scenic Main Menu orbit mode
    if (this.menuMode) {
      this.updateMenuCamera(safeDt, terrain);
      return;
    }

    // 4. Gameplay spring-damped third-person orbit
    if (!this.initialized) {
      this.snapToTarget(playerPos);
    }

    this.yaw = damp(this.yaw, this.targetYaw, 18, safeDt);
    this.pitch = damp(this.pitch, this.targetPitch, 18, safeDt);

    // Subtle framing adjustments on slopes and motion
    terrain.getNormalAt(playerPos.x, playerPos.z, _tmpNormal);
    const slopeTilt = THREE.MathUtils.clamp(1 - _tmpNormal.y, 0, 0.35);
    const speedXZ = Math.hypot(playerVelocity.x, playerVelocity.z);

    // Subtle look-ahead along movement direction
    const lookAheadFactor = THREE.MathUtils.clamp(speedXZ / 10, 0, 1) * 0.42;
    this.getForwardXZ(_tmpForward);
    const targetAheadX = speedXZ > 0.4 ? (playerVelocity.x / speedXZ) * lookAheadFactor : 0;
    const targetAheadZ = speedXZ > 0.4 ? (playerVelocity.z / speedXZ) * lookAheadFactor : 0;
    this.lookAhead.x = damp(this.lookAhead.x, targetAheadX, 4.5, safeDt);
    this.lookAhead.z = damp(this.lookAhead.z, targetAheadZ, 4.5, safeDt);

    // Slight right shoulder framing when stitching
    const shoulderOffset = options?.isStitching ? 0.32 : 0.0;
    this.getRightXZ(_tmpRight);

    _tmpFocus.set(
      playerPos.x + this.lookAhead.x + _tmpRight.x * shoulderOffset,
      playerPos.y + 1.28 + slopeTilt * 0.45,
      playerPos.z + this.lookAhead.z + _tmpRight.z * shoulderOffset,
    );

    this.smoothedFocus.x = damp(this.smoothedFocus.x, _tmpFocus.x, 14, safeDt);
    this.smoothedFocus.y = damp(this.smoothedFocus.y, _tmpFocus.y, 11, safeDt);
    this.smoothedFocus.z = damp(this.smoothedFocus.z, _tmpFocus.z, 14, safeDt);

    // Compute desired orbit vector
    const cosPitch = Math.cos(this.pitch);
    const sinPitch = Math.sin(this.pitch);
    const sinYaw = Math.sin(this.yaw);
    const cosYaw = Math.cos(this.yaw);

    const extraDist = options?.isSwinging ? 1.15 : options?.isRunning ? 0.45 : 0;
    const desiredDist = THREE.MathUtils.clamp(
      this.preferredDistance + extraDist,
      this.minDistance,
      this.maxDistance + 1.2,
    );

    _tmpDir.set(sinYaw * cosPitch, sinPitch, cosYaw * cosPitch).normalize();

    // Obstacle avoidance: raycast against active colliders + terrain height samples
    let maxAllowedDist = desiredDist;

    _tmpRay.origin.copy(this.smoothedFocus);
    _tmpRay.direction.copy(_tmpDir);

    const pad = 0.28;
    for (let i = 0; i < colliders.length; i++) {
      const col = colliders[i];
      if (!col.active) continue;
      _tmpInflated.copy(col.box).expandByScalar(pad);
      // Skip boxes that contain focus point so camera doesn't collapse to 0 inside an arch
      if (_tmpInflated.containsPoint(this.smoothedFocus)) continue;
      const hit = _tmpRay.intersectBox(_tmpInflated, _tmpHit);
      if (hit) {
        const hitDist = this.smoothedFocus.distanceTo(hit);
        if (hitDist < maxAllowedDist) {
          maxAllowedDist = Math.max(1.15, hitDist - 0.22);
        }
      }
    }

    // Terrain clearance along ray
    const sampleCount = 5;
    for (let s = 1; s <= sampleCount; s++) {
      const frac = s / sampleCount;
      const d = maxAllowedDist * frac;
      _tmpSample.copy(this.smoothedFocus).addScaledVector(_tmpDir, d);
      const groundH = terrain.getHeightAt(_tmpSample.x, _tmpSample.z) + 0.55;
      if (_tmpSample.y < groundH) {
        // Pull camera slightly closer if terrain cuts the line of sight
        if (s < sampleCount) {
          maxAllowedDist = Math.min(maxAllowedDist, Math.max(1.3, d * 0.92));
        }
      }
    }

    // Fast pull-in when blocked, smooth pull-out when unobstructed
    const distLambda = maxAllowedDist < this.currentDistance ? 20 : 6.5;
    this.currentDistance = damp(this.currentDistance, maxAllowedDist, distLambda, safeDt);

    _tmpDesired.copy(this.smoothedFocus).addScaledVector(_tmpDir, this.currentDistance);

    // Final hard floor above terrain so camera NEVER clips underground
    const camGround = terrain.getHeightAt(_tmpDesired.x, _tmpDesired.z) + 0.62;
    if (_tmpDesired.y < camGround) {
      _tmpDesired.y = camGround;
    }

    // Smooth release blend from cinematic or menu camera
    if (this.releaseBlendTimer > 0) {
      this.releaseBlendTimer = Math.max(0, this.releaseBlendTimer - safeDt);
      const t = 1 - this.releaseBlendTimer / Math.max(0.001, this.releaseBlendDuration);
      const ease = easeInOutCubic(t);
      _tmpCamPos.lerpVectors(this.releaseFromPos, _tmpDesired, ease);
      _tmpCamTarget.lerpVectors(this.releaseFromLook, this.smoothedFocus, ease);
      this.currentPos.copy(_tmpCamPos);
      this.currentLookAt.copy(_tmpCamTarget);
    } else {
      this.currentPos.copy(_tmpDesired);
      this.currentLookAt.copy(this.smoothedFocus);
    }

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLookAt);

    // Dynamic FOV lift for movement energy
    let targetFov = this.baseFov;
    if (options?.isSwinging) {
      targetFov = this.baseFov + 9.5;
    } else if (options?.isRunning && speedXZ > 4.2) {
      targetFov = this.baseFov + 5.5;
    } else if (options?.isStitching) {
      targetFov = this.baseFov - 3.0;
    }
    this.currentFov = damp(this.currentFov, targetFov, 5.5, safeDt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.02) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateMenuCamera(dt: number, terrain: TerrainQuery): void {
    this.menuElapsed += dt;
    // Iconic golden-hour diorama framing matching reference composition:
    // Stitch stands heroically in the right third (~66% from left) with his billowing
    // split red scarf flying right & thick fuzzy trailing yarn sweeping across the foreground
    // moss toward bottom-left, while the left side stays open for THE LAST THREAD title
    // and the center frames the misty suspension bridge, waterfall & sunlit Great Tree!
    const anchorGroundY = terrain.getHeightAt(this.menuAnchor.x, this.menuAnchor.z);
    const sway = Math.sin(this.menuElapsed * 0.22) * 0.24;
    const camX = this.menuAnchor.x - 1.38 + sway;
    const camZ = this.menuAnchor.z + 3.45 + Math.cos(this.menuElapsed * 0.16) * 0.18;
    const camGroundY = terrain.getHeightAt(camX, camZ);
    const camY = Math.max(
      anchorGroundY + 1.24 + Math.sin(this.menuElapsed * 0.26) * 0.09,
      camGroundY + 0.92,
    );

    this.currentPos.set(camX, camY, camZ);
    // Look across the gorge past Stitch's left shoulder straight at the suspension bridge & Great Tree!
    this.currentLookAt.set(
      this.menuAnchor.x - 1.28 + sway * 0.2,
      anchorGroundY + 1.55 + Math.sin(this.menuElapsed * 0.18) * 0.08,
      this.menuAnchor.z - 22.0,
    );

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLookAt);

    const menuFov = 50;
    if (Math.abs(this.camera.fov - menuFov) > 0.02) {
      this.currentFov = damp(this.currentFov, menuFov, 4, dt);
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateCinematicShot(dt: number): void {
    this.cinematicElapsed += dt;
    const t = Math.min(1, this.cinematicElapsed / this.cinematicDuration);
    const ease = easeInOutCubic(t);

    if (this.cinematicOrbitSpeed !== 0 && this.cinematicElapsed > this.cinematicDuration * 0.3) {
      const orbitTime = Math.max(0, this.cinematicElapsed - this.cinematicDuration * 0.3);
      const baseAngle = Math.atan2(
        this.cinematicTargetPos.x - this.cinematicTargetLook.x,
        this.cinematicTargetPos.z - this.cinematicTargetLook.z,
      );
      const angle = baseAngle + orbitTime * this.cinematicOrbitSpeed;
      _tmpDesired.set(
        this.cinematicTargetLook.x + Math.sin(angle) * this.cinematicOrbitRadius,
        this.cinematicTargetPos.y,
        this.cinematicTargetLook.z + Math.cos(angle) * this.cinematicOrbitRadius,
      );
      this.currentPos.lerpVectors(this.cinematicStartPos, _tmpDesired, ease);
    } else {
      this.currentPos.lerpVectors(this.cinematicStartPos, this.cinematicTargetPos, ease);
    }

    this.currentLookAt.lerpVectors(this.cinematicStartLook, this.cinematicTargetLook, ease);
    this.currentFov = THREE.MathUtils.lerp(this.cinematicStartFov, this.cinematicTargetFov, ease);

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLookAt);
    if (Math.abs(this.camera.fov - this.currentFov) > 0.02) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    if (this.cinematicElapsed >= this.cinematicDuration + this.cinematicHold) {
      const cb = this.cinematicOnComplete;
      if (this.cinematicAutoRelease) {
        this.releaseCinematic(0.85);
      } else {
        this.cinematicOnComplete = undefined;
      }
      cb?.();
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    if (!this.enabled || this.cinematicActive || this.menuMode) return;
    if (this.pointerLocked) {
      this.applyLookDelta(e.movementX, e.movementY);
    } else if (this.isDragging) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.applyLookDelta(dx * 1.35, dy * 1.35);
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.enabled || this.cinematicActive || this.menuMode) return;
    // Allow drag-orbit with right/middle button or left button when not pointer-locked
    if (e.button === 0 || e.button === 2) {
      this.isDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  }

  private handlePointerUp(): void {
    this.isDragging = false;
  }

  private handleWheel(e: WheelEvent): void {
    if (!this.enabled || this.cinematicActive || this.menuMode) return;
    this.preferredDistance = THREE.MathUtils.clamp(
      this.preferredDistance + Math.sign(e.deltaY) * 0.45,
      this.minDistance,
      this.maxDistance,
    );
  }

  private handlePointerLockChange(): void {
    this.pointerLocked = document.pointerLockElement === this.domElement;
    if (!this.pointerLocked) {
      this.isDragging = false;
    }
  }

  dispose(): void {
    window.removeEventListener('mousemove', this.onMouseMoveBound);
    this.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.domElement.removeEventListener('wheel', this.onWheelBound);
    document.removeEventListener('pointerlockchange', this.onPointerLockChangeBound);
  }
}
