import * as THREE from 'three';

export type StitchAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'fall'
  | 'land'
  | 'climb'
  | 'swing'
  | 'stitch'
  | 'unravel';

export interface StitchRig {
  root: THREE.Group;
  visualRoot: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftFoot: THREE.Group;
  rightLeg: THREE.Group;
  rightFoot: THREE.Group;
  crownTuft: THREE.Group;
  scarfAttach: THREE.Object3D;
  tailThreadAttach: THREE.Object3D;
  stitchHandAnchor: THREE.Object3D;
}

export interface StitchAnimTarget {
  rig: StitchRig;
  setBlink(amount: number): void;
  setStitchGlow(intensity: number): void;
}

export interface StitchAnimInput {
  state: StitchAnimState;
  speed: number;
  maxSpeed: number;
  verticalVelocity: number;
  grounded: boolean;
  turnRate: number;
  climbVelocityY?: number;
  climbVelocityX?: number;
  swingPitch?: number;
  swingRoll?: number;
  stitchProgress?: number;
  unravelProgress?: number;
}

export interface StitchAnimatorCallbacks {
  onFootstep?: (isRun: boolean) => void;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export class StitchAnimator {
  private readonly target: StitchAnimTarget;
  private callbacks: StitchAnimatorCallbacks;

  private state: StitchAnimState = 'idle';
  private prevState: StitchAnimState = 'idle';
  private stateTime = 0;
  private elapsed = 0;

  // Gait phase (0 .. 2*PI)
  private gaitPhase = 0;
  private prevGaitPhase = 0;
  private footstepCooldown = 0;

  // Climb phase
  private climbPhase = 0;

  // Squash & stretch spring (volume-preserving)
  private stretchY = 1.0;
  private stretchVel = 0;
  private targetStretchY = 1.0;

  // Natural blinking
  private blinkTimer = 2.4;
  private blinkProgress = -1;
  private doubleBlinkQueued = false;

  // Curiosity head tilt during idle
  private idleLookTimer = 3.2;
  private idleLookYaw = 0;
  private idleLookRoll = 0;

  // Smoothed pose values
  private visualY = 0;
  private visualPitch = 0;
  private visualRoll = 0;
  private torsoPitch = 0;
  private torsoYaw = 0;
  private torsoRoll = 0;
  private headPitch = 0;
  private headYaw = 0;
  private headRoll = 0;

  private lArmX = 0;
  private lArmY = 0;
  private lArmZ = 0.14;
  private lForearmX = -0.18;

  private rArmX = 0;
  private rArmY = 0;
  private rArmZ = -0.14;
  private rForearmX = -0.18;

  private lLegX = 0;
  private lLegZ = 0.03;
  private lFootX = 0;

  private rLegX = 0;
  private rLegZ = -0.03;
  private rFootX = 0;

  private stitchGlow = 0;

  constructor(target: StitchAnimTarget, callbacks: StitchAnimatorCallbacks = {}) {
    this.target = target;
    this.callbacks = callbacks;
  }

  setCallbacks(callbacks: StitchAnimatorCallbacks): void {
    this.callbacks = callbacks;
  }

  getState(): StitchAnimState {
    return this.state;
  }

  /** Trigger a plush squash/stretch impulse (e.g. jump launch > 1, land impact < 1). */
  triggerSquashStretch(impulseStretchY: number): void {
    this.stretchY = THREE.MathUtils.clamp(impulseStretchY, 0.72, 1.28);
    this.stretchVel = (1.0 - this.stretchY) * 5.0;
  }

  update(dt: number, input: StitchAnimInput): void {
    const safeDt = Math.min(Math.max(dt, 0.0001), 0.08);
    this.elapsed += safeDt;
    this.footstepCooldown = Math.max(0, this.footstepCooldown - safeDt);

    if (input.state !== this.state) {
      this.prevState = this.state;
      this.state = input.state;
      this.stateTime = 0;
      this.onStateEntered(this.state, this.prevState);
    } else {
      this.stateTime += safeDt;
    }

    // Desired pose targets (local +Z forward, +Y up, +X left, -X right)
    let dVisualY = 0;
    let dVisualPitch = 0;
    let dVisualRoll = 0;
    let dTorsoPitch = 0;
    let dTorsoYaw = 0;
    let dTorsoRoll = 0;
    let dHeadPitch = 0;
    let dHeadYaw = 0;
    let dHeadRoll = 0;

    let dLArmX = 0;
    let dLArmY = 0;
    let dLArmZ = 0.16;
    let dLForearmX = -0.18;

    let dRArmX = 0;
    let dRArmY = 0;
    let dRArmZ = -0.16;
    let dRForearmX = -0.18;

    let dLLegX = 0;
    let dLLegZ = 0.03;
    let dLFootX = 0;

    let dRLegX = 0;
    let dRLegZ = -0.03;
    let dRFootX = 0;

    let dStitchGlow = 0;
    this.targetStretchY = 1.0;

    const speedRatio = THREE.MathUtils.clamp(input.speed / Math.max(input.maxSpeed, 0.01), 0, 1.2);
    const turnBank = THREE.MathUtils.clamp(-input.turnRate * 0.065, -0.22, 0.22);

    switch (this.state) {
      case 'idle': {
        const breath = Math.sin(this.elapsed * 2.15);
        dVisualY = breath * 0.012;
        this.targetStretchY = 1.0 + breath * 0.018;

        // Occasional curious head tilt & gentle glance
        this.idleLookTimer -= safeDt;
        if (this.idleLookTimer <= 0) {
          this.idleLookTimer = 2.4 + Math.random() * 3.2;
          if (Math.random() < 0.65) {
            this.idleLookYaw = (Math.random() - 0.5) * 0.55;
            this.idleLookRoll = (Math.random() - 0.5) * 0.24;
          } else {
            this.idleLookYaw = 0;
            this.idleLookRoll = 0;
          }
        }

        dTorsoPitch = 0.02 + breath * 0.015;
        dHeadYaw = this.idleLookYaw + Math.sin(this.elapsed * 0.7) * 0.05;
        dHeadRoll = this.idleLookRoll + Math.sin(this.elapsed * 1.1) * 0.03;
        dHeadPitch = -0.03 + Math.sin(this.elapsed * 1.6) * 0.02;

        dLArmZ = 0.17 + breath * 0.03;
        dRArmZ = -0.17 - breath * 0.03;
        dLArmX = Math.sin(this.elapsed * 1.4) * 0.05;
        dRArmX = -Math.sin(this.elapsed * 1.4) * 0.05;
        dLForearmX = -0.22;
        dRForearmX = -0.22;
        break;
      }

      case 'walk':
      case 'run': {
        const isRun = this.state === 'run';
        const cadence = isRun ? 10.8 + speedRatio * 2.4 : 7.2 + speedRatio * 2.6;
        this.prevGaitPhase = this.gaitPhase;
        this.gaitPhase = (this.gaitPhase + safeDt * cadence) % (Math.PI * 2);

        // Footstep triggers at phase crossings PI/2 and 3*PI/2
        if (this.footstepCooldown <= 0) {
          const crossedRight =
            this.prevGaitPhase < Math.PI * 0.5 && this.gaitPhase >= Math.PI * 0.5;
          const crossedLeft =
            this.prevGaitPhase < Math.PI * 1.5 && this.gaitPhase >= Math.PI * 1.5;
          if (crossedRight || crossedLeft) {
            this.callbacks.onFootstep?.(isRun);
            this.footstepCooldown = isRun ? 0.17 : 0.24;
          }
        }

        const stride = Math.sin(this.gaitPhase);
        const strideCos = Math.cos(this.gaitPhase);
        const bounce = Math.abs(Math.sin(this.gaitPhase));

        const legAmp = isRun ? 0.86 : 0.56;
        const armAmp = isRun ? 0.92 : 0.55;
        const bounceAmp = isRun ? 0.095 : 0.048;

        dVisualY = bounce * bounceAmp - (isRun ? 0.025 : 0.01);
        dVisualPitch = isRun ? 0.22 : 0.09;
        dVisualRoll = turnBank + stride * (isRun ? 0.075 : 0.04);

        dTorsoYaw = -stride * (isRun ? 0.22 : 0.12);
        dTorsoPitch = isRun ? 0.14 : 0.06;
        dTorsoRoll = -stride * (isRun ? 0.06 : 0.03);

        // Head counter-stabilizes slightly so Stitch looks ahead eagerly
        dHeadPitch = isRun ? -0.22 : -0.09;
        dHeadYaw = -dTorsoYaw * 0.55;
        dHeadRoll = -dVisualRoll * 0.45;

        // Legs
        dLLegX = stride * legAmp;
        dRLegX = -stride * legAmp;
        dLFootX = Math.max(0, strideCos) * (isRun ? 0.45 : 0.25);
        dRFootX = Math.max(0, -strideCos) * (isRun ? 0.45 : 0.25);

        // Counter-swinging arms (opposite leg)
        dLArmX = -stride * armAmp;
        dRArmX = stride * armAmp;
        dLArmZ = isRun ? 0.26 : 0.18;
        dRArmZ = isRun ? -0.26 : -0.18;
        dLForearmX = isRun ? -0.68 - Math.max(0, stride) * 0.25 : -0.34;
        dRForearmX = isRun ? -0.68 - Math.max(0, -stride) * 0.25 : -0.34;

        this.targetStretchY = 1.0 + (bounce - 0.5) * (isRun ? 0.10 : 0.05);
        break;
      }

      case 'jump': {
        // Brief anticipation squash at very start (handled by impulse), then upward stretch
        const riseT = THREE.MathUtils.clamp(input.verticalVelocity / 8.5, 0, 1);
        this.targetStretchY = 1.05 + riseT * 0.13;

        dVisualPitch = -0.10;
        dTorsoPitch = -0.08;
        dHeadPitch = -0.18;

        // Joyful upward arms & tucked trailing legs
        dLArmX = -1.65;
        dRArmX = -1.55;
        dLArmZ = 0.52;
        dRArmZ = -0.52;
        dLForearmX = -0.35;
        dRForearmX = -0.35;

        dLLegX = -0.42;
        dRLegX = 0.34;
        dLFootX = 0.4;
        dRFootX = 0.25;
        break;
      }

      case 'fall': {
        const fallSpeed = THREE.MathUtils.clamp(-input.verticalVelocity / 14, 0, 1);
        const flutter = Math.sin(this.elapsed * 13);
        this.targetStretchY = 1.02 + fallSpeed * 0.08;

        dVisualPitch = 0.14;
        dTorsoPitch = 0.08;
        dHeadPitch = 0.22; // Looking down toward landing

        // Outstretched balancing arms & dangling legs
        dLArmX = -0.65 + flutter * 0.14;
        dRArmX = -0.65 - flutter * 0.14;
        dLArmZ = 0.92 + fallSpeed * 0.25;
        dRArmZ = -0.92 - fallSpeed * 0.25;
        dLForearmX = -0.25;
        dRForearmX = -0.25;

        dLLegX = 0.24 + flutter * 0.15;
        dRLegX = -0.18 - flutter * 0.15;
        dLLegZ = 0.12;
        dRLegZ = -0.12;
        break;
      }

      case 'land': {
        const settle = Math.min(1, this.stateTime / 0.18);
        const compress = Math.sin(settle * Math.PI);
        this.targetStretchY = 1.0 - compress * 0.18;
        dVisualY = -compress * 0.08;

        dTorsoPitch = 0.22 * compress;
        dHeadPitch = -0.12 * compress;
        dLArmZ = 0.42;
        dRArmZ = -0.42;
        dLArmX = 0.25;
        dRArmX = 0.25;
        dLLegX = -0.28 * compress;
        dRLegX = -0.28 * compress;
        break;
      }

      case 'climb': {
        const vy = input.climbVelocityY ?? 0;
        const vx = input.climbVelocityX ?? 0;
        const climbSpeed = Math.hypot(vx, vy);
        this.climbPhase += safeDt * (climbSpeed * 3.1 + (climbSpeed > 0.1 ? 1.2 : 0));

        const reach = Math.sin(this.climbPhase);
        dVisualPitch = -0.06;
        dTorsoPitch = -0.05;
        dTorsoRoll = reach * 0.14;
        dHeadPitch = -0.26;
        dHeadYaw = -reach * 0.15;

        // Alternating hand-over-hand reaching up the yarn mat
        dLArmX = -1.95 - reach * 0.65;
        dRArmX = -1.95 + reach * 0.65;
        dLArmZ = 0.34;
        dRArmZ = -0.34;
        dLForearmX = -0.55 + reach * 0.2;
        dRForearmX = -0.55 - reach * 0.2;

        dLLegX = -0.35 + reach * 0.48;
        dRLegX = -0.35 - reach * 0.48;
        dLLegZ = 0.16;
        dRLegZ = -0.16;
        break;
      }

      case 'swing': {
        const pitch = THREE.MathUtils.clamp(input.swingPitch ?? 0, -0.75, 0.75);
        const roll = THREE.MathUtils.clamp(input.swingRoll ?? 0, -0.55, 0.55);

        dVisualPitch = pitch * 0.65;
        dVisualRoll = roll * 0.6;
        dTorsoPitch = -0.12 + pitch * 0.25;
        dHeadPitch = -0.22;

        // Right arm extended straight upward holding the yarn grapple line!
        dRArmX = -2.85;
        dRArmZ = -0.18;
        dRForearmX = -0.12;

        // Left arm out for joyful balance
        dLArmX = -0.55;
        dLArmZ = 0.85;
        dLForearmX = -0.32;

        // Legs swept back along swing arc
        dLLegX = 0.62 - pitch * 0.45;
        dRLegX = 0.48 - pitch * 0.45;
        dLFootX = 0.45;
        dRFootX = 0.45;
        this.targetStretchY = 1.07;
        break;
      }

      case 'stitch': {
        const weave = this.elapsed * 6.8;
        const loopX = Math.sin(weave);
        const loopY = Math.cos(weave);
        const progress = input.stitchProgress ?? 0.5;

        dVisualY = Math.abs(loopX) * 0.025;
        dTorsoPitch = 0.22 + loopY * 0.05;
        dTorsoYaw = -0.12 + loopX * 0.14;
        dHeadPitch = 0.14;
        dHeadYaw = -loopX * 0.12;
        dHeadRoll = loopX * 0.08;

        // Right hand weaves rhythmic circular needle strokes forward
        dRArmX = -1.28 + loopY * 0.34;
        dRArmY = 0.28 + loopX * 0.32;
        dRArmZ = -0.22 + loopX * 0.16;
        dRForearmX = -0.48 + loopY * 0.22;

        // Left hand holds & pulls the taut yarn thread
        dLArmX = -0.95 - loopY * 0.22;
        dLArmY = -0.24;
        dLArmZ = 0.34 - loopX * 0.14;
        dLForearmX = -0.62;

        dLLegX = -0.12;
        dRLegX = 0.14;
        dStitchGlow = 0.65 + 0.35 * Math.sin(weave * 1.5) + progress * 0.3;
        break;
      }

      case 'unravel': {
        const prog = THREE.MathUtils.clamp(input.unravelProgress ?? 0, 0, 1);
        const pulse = Math.sin(this.elapsed * 2.4);

        dVisualY = 0.04 + prog * 0.12 + pulse * 0.02;
        dTorsoPitch = -0.12 - prog * 0.12;
        dHeadPitch = -0.34 - prog * 0.15; // Looking peacefully upward at the Great Tree
        dHeadRoll = Math.sin(this.elapsed * 0.9) * 0.06;

        // Serene outstretched offering pose
        dLArmX = -0.85 - prog * 0.55;
        dRArmX = -0.85 - prog * 0.55;
        dLArmZ = 0.95 + prog * 0.28 + pulse * 0.04;
        dRArmZ = -0.95 - prog * 0.28 - pulse * 0.04;
        dLForearmX = -0.15;
        dRForearmX = -0.15;

        dLLegX = 0.05;
        dRLegX = -0.05;
        dStitchGlow = 0.8 + prog * 0.6;
        this.targetStretchY = 1.0 + prog * 0.08 + pulse * 0.015;
        break;
      }
    }

    // Spring-damper for squash & stretch
    const stiffness = 140;
    const damping = 15;
    const accel = (this.targetStretchY - this.stretchY) * stiffness - this.stretchVel * damping;
    this.stretchVel += accel * safeDt;
    this.stretchY = THREE.MathUtils.clamp(this.stretchY + this.stretchVel * safeDt, 0.72, 1.32);

    // Smooth cross-blending of all joints
    const blend = 14.0;
    const fastBlend = 18.0;

    this.visualY = damp(this.visualY, dVisualY, fastBlend, safeDt);
    this.visualPitch = damp(this.visualPitch, dVisualPitch, blend, safeDt);
    this.visualRoll = damp(this.visualRoll, dVisualRoll, blend, safeDt);

    this.torsoPitch = damp(this.torsoPitch, dTorsoPitch, blend, safeDt);
    this.torsoYaw = damp(this.torsoYaw, dTorsoYaw, blend, safeDt);
    this.torsoRoll = damp(this.torsoRoll, dTorsoRoll, blend, safeDt);

    this.headPitch = damp(this.headPitch, dHeadPitch, blend, safeDt);
    this.headYaw = damp(this.headYaw, dHeadYaw, blend, safeDt);
    this.headRoll = damp(this.headRoll, dHeadRoll, blend, safeDt);

    this.lArmX = damp(this.lArmX, dLArmX, fastBlend, safeDt);
    this.lArmY = damp(this.lArmY, dLArmY, blend, safeDt);
    this.lArmZ = damp(this.lArmZ, dLArmZ, blend, safeDt);
    this.lForearmX = damp(this.lForearmX, dLForearmX, fastBlend, safeDt);

    this.rArmX = damp(this.rArmX, dRArmX, fastBlend, safeDt);
    this.rArmY = damp(this.rArmY, dRArmY, blend, safeDt);
    this.rArmZ = damp(this.rArmZ, dRArmZ, blend, safeDt);
    this.rForearmX = damp(this.rForearmX, dRForearmX, fastBlend, safeDt);

    this.lLegX = damp(this.lLegX, dLLegX, fastBlend, safeDt);
    this.lLegZ = damp(this.lLegZ, dLLegZ, blend, safeDt);
    this.lFootX = damp(this.lFootX, dLFootX, fastBlend, safeDt);

    this.rLegX = damp(this.rLegX, dRLegX, fastBlend, safeDt);
    this.rLegZ = damp(this.rLegZ, dRLegZ, blend, safeDt);
    this.rFootX = damp(this.rFootX, dRFootX, fastBlend, safeDt);

    this.stitchGlow = damp(this.stitchGlow, dStitchGlow, 10, safeDt);

    // Apply transforms to rig
    const rig = this.target.rig;
    const invSqrtScale = 1 / Math.sqrt(Math.max(0.5, this.stretchY));
    rig.visualRoot.scale.set(invSqrtScale, this.stretchY, invSqrtScale);
    rig.visualRoot.position.y = this.visualY;
    rig.visualRoot.rotation.set(this.visualPitch, 0, this.visualRoll);

    rig.torso.rotation.set(this.torsoPitch, this.torsoYaw, this.torsoRoll);
    rig.head.rotation.set(this.headPitch, this.headYaw, this.headRoll);

    // Secondary motion on yarn crown tuft
    rig.crownTuft.rotation.x = -this.visualPitch * 0.55 - Math.sin(this.elapsed * 4.2) * 0.05;
    rig.crownTuft.rotation.z = -this.visualRoll * 0.65 + Math.cos(this.elapsed * 3.1) * 0.04;

    rig.leftArm.rotation.set(this.lArmX, this.lArmY, this.lArmZ);
    rig.leftForearm.rotation.set(this.lForearmX, 0, 0);

    rig.rightArm.rotation.set(this.rArmX, this.rArmY, this.rArmZ);
    rig.rightForearm.rotation.set(this.rForearmX, 0, 0);

    rig.leftLeg.rotation.set(this.lLegX, 0, this.lLegZ);
    rig.leftFoot.rotation.set(this.lFootX, 0, 0);

    rig.rightLeg.rotation.set(this.rLegX, 0, this.rLegZ);
    rig.rightFoot.rotation.set(this.rFootX, 0, 0);

    this.target.setStitchGlow(this.stitchGlow);
    this.updateBlink(safeDt);
  }

  private onStateEntered(next: StitchAnimState, prev: StitchAnimState): void {
    if (next === 'jump') {
      this.triggerSquashStretch(1.22);
    } else if (next === 'land') {
      this.triggerSquashStretch(0.78);
    } else if (next === 'swing' && prev !== 'swing') {
      this.triggerSquashStretch(1.14);
    }
  }

  private updateBlink(dt: number): void {
    if (this.state === 'unravel') {
      // Gentle serene half-closed eyes during finale unravel
      this.target.setBlink(0.68);
      return;
    }

    if (this.blinkProgress >= 0) {
      this.blinkProgress += dt / 0.15;
      if (this.blinkProgress >= 1) {
        this.blinkProgress = -1;
        this.target.setBlink(0);
        if (this.doubleBlinkQueued) {
          this.doubleBlinkQueued = false;
          this.blinkTimer = 0.12;
        } else {
          this.blinkTimer = 2.6 + Math.random() * 3.4;
        }
      } else {
        // Smooth bell curve 0 -> 1 -> 0
        const amount = Math.sin(this.blinkProgress * Math.PI);
        this.target.setBlink(amount);
      }
      return;
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkProgress = 0;
      this.doubleBlinkQueued = Math.random() < 0.22;
    }
    this.target.setBlink(0);
  }
}
