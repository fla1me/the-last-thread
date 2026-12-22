import * as THREE from 'three';
import {
  BiomeId,
  ColorChannel,
  GameSettings,
  SurfaceKind,
} from '../types';

// Musical frequencies (D Major / B Minor pentatonic & Lydian)
const NOTE_FREQ: Record<string, number> = {
  G1: 49.0,
  A1: 55.0,
  B1: 61.74,
  D2: 73.42,
  E2: 82.41,
  Fs2: 92.5,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  Cs3: 138.59,
  D3: 146.83,
  E3: 164.81,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  Cs5: 554.37,
  D5: 587.33,
  E5: 659.25,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  Cs6: 1108.73,
  D6: 1174.66,
  E6: 1318.51,
  Fs6: 1479.98,
  A6: 1760.0,
};

interface ChordVoicing {
  bass: number;
  pad: number[];
  piano: number[];
  flute: number[];
  harp: number[];
  bells: number[];
}

const PROGRESSION: ChordVoicing[] = [
  // Bar 0: Dmaj9
  {
    bass: NOTE_FREQ.D2,
    pad: [NOTE_FREQ.D3, NOTE_FREQ.A3, NOTE_FREQ.Fs4],
    piano: [NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.E5, NOTE_FREQ.Fs5],
    flute: [NOTE_FREQ.Fs5, NOTE_FREQ.E5, NOTE_FREQ.D5, NOTE_FREQ.A4],
    harp: [NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.D5, NOTE_FREQ.E5, NOTE_FREQ.Fs5, NOTE_FREQ.A5],
    bells: [NOTE_FREQ.A5, NOTE_FREQ.Fs5, NOTE_FREQ.D6, NOTE_FREQ.E6],
  },
  // Bar 1: Bm9
  {
    bass: NOTE_FREQ.B1,
    pad: [NOTE_FREQ.B2, NOTE_FREQ.Fs3, NOTE_FREQ.D4],
    piano: [NOTE_FREQ.B3, NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.D5],
    flute: [NOTE_FREQ.D5, NOTE_FREQ.Cs5, NOTE_FREQ.B4, NOTE_FREQ.A4],
    harp: [NOTE_FREQ.B3, NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.B4, NOTE_FREQ.D5, NOTE_FREQ.Fs5],
    bells: [NOTE_FREQ.Fs5, NOTE_FREQ.D5, NOTE_FREQ.B5, NOTE_FREQ.A5],
  },
  // Bar 2: Gmaj7(#11) - Lydian wonder
  {
    bass: NOTE_FREQ.G1,
    pad: [NOTE_FREQ.G2, NOTE_FREQ.D3, NOTE_FREQ.B3],
    piano: [NOTE_FREQ.G3, NOTE_FREQ.B3, NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.Cs5],
    flute: [NOTE_FREQ.B4, NOTE_FREQ.Cs5, NOTE_FREQ.D5, NOTE_FREQ.Fs5],
    harp: [NOTE_FREQ.G3, NOTE_FREQ.B3, NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.B4, NOTE_FREQ.D5],
    bells: [NOTE_FREQ.D5, NOTE_FREQ.B5, NOTE_FREQ.Fs5, NOTE_FREQ.Cs6],
  },
  // Bar 3: A6add9
  {
    bass: NOTE_FREQ.A1,
    pad: [NOTE_FREQ.A2, NOTE_FREQ.E3, NOTE_FREQ.Cs4],
    piano: [NOTE_FREQ.A3, NOTE_FREQ.Cs4, NOTE_FREQ.E4, NOTE_FREQ.Fs4, NOTE_FREQ.B4, NOTE_FREQ.E5],
    flute: [NOTE_FREQ.E5, NOTE_FREQ.D5, NOTE_FREQ.Cs5, NOTE_FREQ.B4],
    harp: [NOTE_FREQ.A3, NOTE_FREQ.Cs4, NOTE_FREQ.E4, NOTE_FREQ.A4, NOTE_FREQ.B4, NOTE_FREQ.Cs5, NOTE_FREQ.E5],
    bells: [NOTE_FREQ.E5, NOTE_FREQ.Cs6, NOTE_FREQ.A5, NOTE_FREQ.B5],
  },
];

const STITCH_SCALE = [
  NOTE_FREQ.D4,
  NOTE_FREQ.E4,
  NOTE_FREQ.Fs4,
  NOTE_FREQ.A4,
  NOTE_FREQ.B4,
  NOTE_FREQ.D5,
  NOTE_FREQ.E5,
  NOTE_FREQ.Fs5,
  NOTE_FREQ.A5,
];

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private disposed = false;

  // Bus hierarchy
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbReturn: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayReturn: GainNode | null = null;

  // Adaptive music layer gains
  private layerGains: Record<'base' | 'green' | 'blue' | 'yellow' | 'finale', GainNode | null> = {
    base: null,
    green: null,
    blue: null,
    yellow: null,
    finale: null,
  };

  // Ambient nodes
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private waterfallGain: GainNode | null = null;
  private waterfallFilter: BiquadFilterNode | null = null;
  private waterfallPanner: PannerNode | null = null;
  private waterfallPos = new THREE.Vector3(88, 14, 20);

  // Reusable noise buffers
  private whiteNoiseBuf: AudioBuffer | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;

  // Settings & state
  private masterVolume = 0.8;
  private musicVolume = 0.7;
  private sfxVolume = 0.85;
  private musicEnabled = true;
  private unlockedLayers: Record<ColorChannel, boolean> = {
    red: false,
    green: false,
    blue: false,
    yellow: false,
  };

  // Generative music clock
  private stepTimer = 0;
  private stepDuration = 0.44; // ~68 BPM eighth notes
  private currentStep = 0;
  private currentBar = 0;
  private currentBiome: BiomeId = 'valley';
  private finaleActive = false;
  private finaleTime = 0;
  private lastFinalePhase = -1;
  private padCycleTimer = 0;

  // Cooldowns to avoid sound spam
  private lastStitchTickTime = 0;
  private lastUnravelTickTime = 0;
  private windLfoPhase = 0;

  private readonly handleUserGesture = (): void => {
    this.unlock();
  };

  constructor(settings?: GameSettings) {
    if (settings) {
      this.masterVolume = settings.masterVolume;
      this.musicVolume = settings.musicVolume;
      this.sfxVolume = settings.sfxVolume;
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', this.handleUserGesture, { passive: true });
      window.addEventListener('keydown', this.handleUserGesture, { passive: true });
      window.addEventListener('touchstart', this.handleUserGesture, { passive: true });
    }
  }

  public unlock(): void {
    if (this.disposed) return;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this.buildAudioGraph();
      } catch {
        return;
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore browser autoplay rejection until next gesture
      });
    }

    if (this.ctx && this.ctx.state === 'running' && !this.unlocked) {
      this.unlocked = true;
      this.removeGestureListeners();
      this.applyLayerTargets(1.8);
    }
  }

  public isUnlocked(): boolean {
    return this.unlocked && !!this.ctx && this.ctx.state === 'running';
  }

  private removeGestureListeners(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', this.handleUserGesture);
      window.removeEventListener('keydown', this.handleUserGesture);
      window.removeEventListener('touchstart', this.handleUserGesture);
    }
  }

  private buildAudioGraph(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // Master limiter/compressor so lush layers stay warm and never clip
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.18;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.clampVolume(this.masterVolume);

    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = this.clampVolume(this.musicVolume) * 0.72;

    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = this.clampVolume(this.sfxVolume);

    // Warm lowpass on music bus
    this.musicFilter = ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 6200;
    this.musicFilter.Q.value = 0.5;

    // Procedural stereo warm convolution reverb
    this.reverbNode = ctx.createConvolver();
    this.reverbNode.buffer = this.createImpulseResponse(ctx, 2.7, 2.4);

    this.reverbReturn = ctx.createGain();
    this.reverbReturn.gain.value = 0.42;

    // Gentle dreamy delay
    this.delayNode = ctx.createDelay(1.2);
    this.delayNode.delayTime.value = 0.44;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.28;
    this.delayReturn = ctx.createGain();
    this.delayReturn.gain.value = 0.2;

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2400;

    this.delayNode.connect(delayFilter);
    delayFilter.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    delayFilter.connect(this.delayReturn);

    // Layer gains
    const layerNames: Array<'base' | 'green' | 'blue' | 'yellow' | 'finale'> = [
      'base',
      'green',
      'blue',
      'yellow',
      'finale',
    ];
    for (const name of layerNames) {
      const g = ctx.createGain();
      g.gain.value = name === 'base' ? 0.85 : 0.0001;
      g.connect(this.musicFilter);
      this.layerGains[name] = g;
    }

    // Music routing (dry + reverb + subtle delay)
    this.musicFilter.connect(this.musicGain);
    this.musicFilter.connect(this.reverbNode);
    this.musicFilter.connect(this.delayNode);

    this.reverbNode.connect(this.reverbReturn);
    this.reverbReturn.connect(this.musicGain);
    this.delayReturn.connect(this.musicGain);

    this.musicGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);

    this.masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    // Noise buffers
    this.whiteNoiseBuf = this.createNoiseBuffer(ctx, 2.0, false);
    this.pinkNoiseBuf = this.createNoiseBuffer(ctx, 3.0, true);

    // Start ambient loops
    this.initAmbientLoops(ctx);
  }

  private createImpulseResponse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // Progressive lowpass damping for cozy wool/hall warmth
        const alpha = 0.25 + (1 - t) * 0.45;
        lp = lp + alpha * (white - lp);
        data[i] = lp * env * 0.55;
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, pink: boolean): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (!pink) {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    // Paul Kellet pink noise approximation
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private initAmbientLoops(ctx: AudioContext): void {
    if (!this.pinkNoiseBuf || !this.sfxGain) return;

    // 1. Soft mountain / valley wind breeze
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.pinkNoiseBuf;
    windSrc.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 380;
    this.windFilter.Q.value = 1.6;

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.045;

    windSrc.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.sfxGain);
    windSrc.start();

    // 2. Spatial 3D cascading yarn waterfall near Azure Coast
    const wfSrc = ctx.createBufferSource();
    wfSrc.buffer = this.pinkNoiseBuf;
    wfSrc.loop = true;

    this.waterfallFilter = ctx.createBiquadFilter();
    this.waterfallFilter.type = 'bandpass';
    this.waterfallFilter.frequency.value = 620;
    this.waterfallFilter.Q.value = 0.7;

    this.waterfallGain = ctx.createGain();
    this.waterfallGain.gain.value = 0.08;

    this.waterfallPanner = ctx.createPanner();
    this.waterfallPanner.panningModel = 'HRTF';
    this.waterfallPanner.distanceModel = 'inverse';
    this.waterfallPanner.refDistance = 14;
    this.waterfallPanner.maxDistance = 120;
    this.waterfallPanner.rolloffFactor = 1.3;
    this.setPannerPosition(this.waterfallPanner, this.waterfallPos);

    wfSrc.connect(this.waterfallFilter);
    this.waterfallFilter.connect(this.waterfallGain);
    this.waterfallGain.connect(this.waterfallPanner);
    this.waterfallPanner.connect(this.sfxGain);
    wfSrc.start();
  }

  private setPannerPosition(panner: PannerNode, pos: THREE.Vector3): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (panner.positionX) {
      panner.positionX.setValueAtTime(pos.x, now);
      panner.positionY.setValueAtTime(pos.y, now);
      panner.positionZ.setValueAtTime(pos.z, now);
    } else if ('setPosition' in panner) {
      (panner as unknown as { setPosition: (x: number, y: number, z: number) => void }).setPosition(
        pos.x,
        pos.y,
        pos.z
      );
    }
  }

  public setWaterfallPosition(pos: THREE.Vector3): void {
    this.waterfallPos.copy(pos);
    if (this.waterfallPanner) {
      this.setPannerPosition(this.waterfallPanner, pos);
    }
  }

  public applySettings(settings: Pick<GameSettings, 'masterVolume' | 'musicVolume' | 'sfxVolume'>): void {
    this.masterVolume = settings.masterVolume;
    this.musicVolume = settings.musicVolume;
    this.sfxVolume = settings.sfxVolume;

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.clampVolume(this.masterVolume), now, 0.05);
    }
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(
        this.musicEnabled ? this.clampVolume(this.musicVolume) * 0.72 : 0,
        now,
        0.06
      );
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.clampVolume(this.sfxVolume), now, 0.05);
    }
  }

  public setColorLayers(unlocked: Record<ColorChannel, boolean>): void {
    this.unlockedLayers = { ...unlocked };
    this.applyLayerTargets(2.2);
  }

  public unlockLayer(channel: ColorChannel): void {
    this.unlockedLayers[channel] = true;
    this.applyLayerTargets(2.0);
  }

  public setBiome(biome: BiomeId): void {
    this.currentBiome = biome;
  }

  public setFinaleMode(active: boolean, finaleElapsed = 0): void {
    const wasActive = this.finaleActive;
    this.finaleActive = active;
    this.finaleTime = finaleElapsed;
    if (!active) {
      this.lastFinalePhase = -1;
    } else if (!wasActive) {
      this.lastFinalePhase = -1;
      this.applyLayerTargets(1.5);
    }
  }

  private applyLayerTargets(timeConst: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const baseTarget = this.finaleActive ? 0.95 : 0.85;
    const greenTarget = this.finaleActive
      ? 0.75
      : this.unlockedLayers.green
        ? 0.68
        : 0.0001;
    const blueTarget = this.finaleActive
      ? 0.72
      : this.unlockedLayers.blue
        ? 0.65
        : 0.0001;
    const yellowTarget = this.finaleActive
      ? 0.78
      : this.unlockedLayers.yellow
        ? 0.72
        : 0.0001;
    const finaleTarget = this.finaleActive ? 0.9 : 0.0001;

    this.layerGains.base?.gain.setTargetAtTime(baseTarget, now, timeConst * 0.35);
    this.layerGains.green?.gain.setTargetAtTime(greenTarget, now, timeConst * 0.4);
    this.layerGains.blue?.gain.setTargetAtTime(blueTarget, now, timeConst * 0.4);
    this.layerGains.yellow?.gain.setTargetAtTime(yellowTarget, now, timeConst * 0.4);
    this.layerGains.finale?.gain.setTargetAtTime(finaleTarget, now, timeConst * 0.4);

    // Waterfall blooms when Blue is restored
    if (this.waterfallGain && this.waterfallFilter) {
      const wfVol = this.unlockedLayers.blue ? 0.32 : 0.07;
      const wfFreq = this.unlockedLayers.blue ? 1050 : 480;
      this.waterfallGain.gain.setTargetAtTime(wfVol, now, 1.2);
      this.waterfallFilter.frequency.setTargetAtTime(wfFreq, now, 1.2);
    }
  }

  public update(
    dt: number,
    listenerPos?: THREE.Vector3,
    listenerForward?: THREE.Vector3,
    biome?: BiomeId,
    isPaused = false
  ): void {
    if (biome) this.currentBiome = biome;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const safeDt = Math.min(dt, 0.1);

    // Update 3D audio listener
    if (listenerPos) {
      this.updateListener(listenerPos, listenerForward);
      this.updateAmbientWind(safeDt, listenerPos.y);
    } else {
      this.updateAmbientWind(safeDt, 8);
    }

    if (isPaused) {
      // Gently duck music slightly when paused
      this.musicFilter?.frequency.setTargetAtTime(1400, this.ctx.currentTime, 0.25);
      return;
    } else {
      const brightness = this.finaleActive ? 7400 : 5400 + this.countUnlockedColors() * 480;
      this.musicFilter?.frequency.setTargetAtTime(brightness, this.ctx.currentTime, 0.4);
    }

    // Finale scripted swells
    if (this.finaleActive) {
      this.updateFinaleScore(safeDt);
      return;
    }

    // Generative adaptive score sequencer
    this.stepTimer += safeDt;
    this.padCycleTimer += safeDt;

    if (this.stepTimer >= this.stepDuration) {
      this.stepTimer -= this.stepDuration;
      this.scheduleScoreStep(this.currentBar, this.currentStep);
      this.currentStep = (this.currentStep + 1) % 8;
      if (this.currentStep === 0) {
        this.currentBar = (this.currentBar + 1) % PROGRESSION.length;
      }
    }
  }

  private countUnlockedColors(): number {
    let n = 0;
    if (this.unlockedLayers.red) n++;
    if (this.unlockedLayers.green) n++;
    if (this.unlockedLayers.blue) n++;
    if (this.unlockedLayers.yellow) n++;
    return n;
  }

  private updateListener(pos: THREE.Vector3, forward?: THREE.Vector3): void {
    if (!this.ctx) return;
    const listener = this.ctx.listener;
    const now = this.ctx.currentTime;

    if (listener.positionX) {
      listener.positionX.setValueAtTime(pos.x, now);
      listener.positionY.setValueAtTime(pos.y, now);
      listener.positionZ.setValueAtTime(pos.z, now);
    } else if ('setPosition' in listener) {
      (listener as unknown as { setPosition: (x: number, y: number, z: number) => void }).setPosition(
        pos.x,
        pos.y,
        pos.z
      );
    }

    if (forward) {
      if (listener.forwardX) {
        listener.forwardX.setValueAtTime(forward.x, now);
        listener.forwardY.setValueAtTime(forward.y, now);
        listener.forwardZ.setValueAtTime(forward.z, now);
        listener.upX.setValueAtTime(0, now);
        listener.upY.setValueAtTime(1, now);
        listener.upZ.setValueAtTime(0, now);
      } else if ('setOrientation' in listener) {
        (
          listener as unknown as {
            setOrientation: (
              fx: number,
              fy: number,
              fz: number,
              ux: number,
              uy: number,
              uz: number
            ) => void;
          }
        ).setOrientation(forward.x, forward.y, forward.z, 0, 1, 0);
      }
    }
  }

  private updateAmbientWind(dt: number, altitude: number): void {
    if (!this.ctx || !this.windGain || !this.windFilter) return;
    this.windLfoPhase += dt * 0.24;
    const gust = 0.5 + 0.5 * Math.sin(this.windLfoPhase) * Math.cos(this.windLfoPhase * 0.43);
    const altFactor = THREE.MathUtils.clamp((altitude - 4) / 28, 0, 1);
    const mountainBoost = this.currentBiome === 'mountains' || this.currentBiome === 'tree' ? 1.55 : 1.0;

    const targetGain = (0.028 + gust * 0.032 + altFactor * 0.04) * mountainBoost;
    const targetFreq = 260 + gust * 290 + altFactor * 220;

    const now = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(targetGain, now, 0.35);
    this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.35);
  }

  // ==================== GENERATIVE ADAPTIVE MUSIC ====================

  private scheduleScoreStep(bar: number, step: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const chord = PROGRESSION[bar];
    const now = ctx.currentTime + 0.04;

    // 1. BASE LAYER: Soft String Pad on bar start + Delicate Felt Piano
    if (step === 0 && this.layerGains.base) {
      this.playWarmStringPad(chord.pad, this.stepDuration * 8.4, 0.11, this.layerGains.base, now);
    }

    if (this.layerGains.base) {
      // Sparse emotional felt-piano phrasing
      const pianoPattern = [0, 3, 5, 6];
      if (pianoPattern.includes(step)) {
        const prob = step === 0 ? 0.95 : 0.65;
        if (Math.random() < prob) {
          const noteIdx = (bar * 2 + step) % chord.piano.length;
          const freq = chord.piano[noteIdx];
          const vel = step === 0 ? 0.16 : 0.09 + Math.random() * 0.05;
          this.playFeltPianoNote(freq, 2.6, vel, this.layerGains.base, now);
        }
      }
      // Subtle lower root felt note on beat 1
      if (step === 0) {
        this.playFeltPianoNote(chord.bass * 2, 3.2, 0.12, this.layerGains.base, now);
      }
    }

    // 2. GREEN LAYER: Breathy Woodwind Flute + Warm Marimba Pluck
    if (this.unlockedLayers.green && this.layerGains.green) {
      if (step === 2 || step === 6) {
        if (Math.random() < 0.72) {
          const fluteFreq = chord.flute[(bar + (step === 2 ? 0 : 2)) % chord.flute.length];
          this.playBreathyFlute(fluteFreq, this.stepDuration * 3.2, 0.095, this.layerGains.green, now);
        }
      }
      if (step === 1 || step === 4 || step === 7) {
        if (Math.random() < 0.6) {
          const marimbaFreq = chord.piano[step % chord.piano.length] * 0.5;
          this.playMarimbaPluck(marimbaFreq, 0.55, 0.085, this.layerGains.green, now);
        }
      }
    }

    // 3. BLUE LAYER: Sparkling Harp Arpeggios + Harmonic Shimmer
    if (this.unlockedLayers.blue && this.layerGains.blue) {
      if (step % 2 === 0 || step === 5) {
        const arpIdx = (step + bar) % chord.harp.length;
        const harpFreq = chord.harp[arpIdx];
        this.playHarpPluck(harpFreq, 1.9, 0.085, this.layerGains.blue, now);
      }
      if (step === 4 && bar % 2 === 0) {
        const shimmerFreq = chord.harp[chord.harp.length - 1] * 2;
        this.playShimmerTone(shimmerFreq, 2.8, 0.032, this.layerGains.blue, now);
      }
    }

    // 4. YELLOW LAYER: Cozy Music-Box Bells + Warm Cello Bass
    if (this.unlockedLayers.yellow && this.layerGains.yellow) {
      if (step === 0) {
        this.playCelloBass(chord.bass, this.stepDuration * 7.8, 0.16, this.layerGains.yellow, now);
      }
      if (step === 3 || step === 7) {
        if (Math.random() < 0.75) {
          const bellFreq = chord.bells[(bar + step) % chord.bells.length];
          this.playMusicBoxBell(bellFreq, 1.8, 0.065, this.layerGains.yellow, now);
        }
      }
    }
  }

  private updateFinaleScore(dt: number): void {
    this.finaleTime += dt;
    const ctx = this.ctx;
    const bus = this.layerGains.finale || this.layerGains.base;
    if (!ctx || !bus) return;

    const t = this.finaleTime;
    const now = ctx.currentTime + 0.03;

    // Trigger emotional musical cues at each cinematic phase
    let phase = 0;
    if (t >= 25.0) phase = 5;
    else if (t >= 20.5) phase = 4;
    else if (t >= 13.0) phase = 3;
    else if (t >= 6.0) phase = 2;
    else phase = 1;

    if (phase !== this.lastFinalePhase) {
      this.lastFinalePhase = phase;

      if (phase === 1) {
        // Intimate, tender solo piano + quiet hollow pad
        this.playWarmStringPad([NOTE_FREQ.D3, NOTE_FREQ.A3], 6.5, 0.09, bus, now);
        const notes = [NOTE_FREQ.A4, NOTE_FREQ.Fs4, NOTE_FREQ.E4, NOTE_FREQ.D4];
        notes.forEach((f, i) => {
          this.playFeltPianoNote(f, 3.2, 0.16, bus, now + i * 1.25);
        });
      } else if (phase === 2) {
        // Rising crimson ribbon swell: cello + climbing harp + shimmering chords
        this.playCelloBass(NOTE_FREQ.B1, 7.2, 0.2, bus, now);
        this.playWarmStringPad([NOTE_FREQ.B2, NOTE_FREQ.Fs3, NOTE_FREQ.D4, NOTE_FREQ.A4], 7.0, 0.15, bus, now);
        const rise = [
          NOTE_FREQ.D4,
          NOTE_FREQ.Fs4,
          NOTE_FREQ.A4,
          NOTE_FREQ.B4,
          NOTE_FREQ.D5,
          NOTE_FREQ.E5,
          NOTE_FREQ.Fs5,
          NOTE_FREQ.A5,
          NOTE_FREQ.D6,
        ];
        rise.forEach((f, i) => {
          this.playHarpPluck(f, 2.8, 0.11 + i * 0.008, bus, now + i * 0.62);
          if (i % 2 === 0) {
            this.playFeltPianoNote(f * 0.5, 3.0, 0.13, bus, now + i * 0.62);
          }
        });
      } else if (phase === 3) {
        // Sweeping vibrant world bloom: full triumphant Dmaj9 -> Gmaj7 -> Dmaj9 chorus!
        this.playCelloBass(NOTE_FREQ.D2, 4.2, 0.24, bus, now);
        this.playWarmStringPad([NOTE_FREQ.D3, NOTE_FREQ.Fs3, NOTE_FREQ.A3, NOTE_FREQ.E4, NOTE_FREQ.Fs4], 4.5, 0.2, bus, now);
        this.playBreathyFlute(NOTE_FREQ.A5, 3.5, 0.13, bus, now + 0.4);
        [NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.D5, NOTE_FREQ.Fs5, NOTE_FREQ.A5].forEach((f, i) => {
          this.playHarpPluck(f, 2.5, 0.12, bus, now + i * 0.14);
        });

        // Second soaring phrase at +4s
        const t2 = now + 4.0;
        this.playCelloBass(NOTE_FREQ.G1, 4.2, 0.22, bus, t2);
        this.playWarmStringPad([NOTE_FREQ.G2, NOTE_FREQ.D3, NOTE_FREQ.B3, NOTE_FREQ.Fs4, NOTE_FREQ.A4], 4.4, 0.19, bus, t2);
        this.playBreathyFlute(NOTE_FREQ.Fs5, 3.4, 0.13, bus, t2 + 0.35);
        [NOTE_FREQ.G4, NOTE_FREQ.B4, NOTE_FREQ.D5, NOTE_FREQ.Fs5, NOTE_FREQ.A5].forEach((f, i) => {
          this.playMusicBoxBell(f, 2.4, 0.08, bus, t2 + i * 0.35);
        });
      } else if (phase === 4) {
        // Epilogue in Amber Village: gentle music box + tender piano lullaby
        this.playWarmStringPad([NOTE_FREQ.D3, NOTE_FREQ.A3, NOTE_FREQ.Fs4], 5.5, 0.11, bus, now);
        const lullaby = [NOTE_FREQ.Fs5, NOTE_FREQ.E5, NOTE_FREQ.D5, NOTE_FREQ.A4, NOTE_FREQ.B4, NOTE_FREQ.D5];
        lullaby.forEach((f, i) => {
          this.playMusicBoxBell(f, 2.4, 0.095, bus, now + i * 0.72);
        });
      } else if (phase === 5) {
        // Final resolution: single warm Dmaj9 chord + lingering pure piano motif
        this.playFeltPianoNote(NOTE_FREQ.D3, 5.5, 0.15, bus, now);
        this.playFeltPianoNote(NOTE_FREQ.A3, 5.5, 0.13, bus, now + 0.18);
        this.playFeltPianoNote(NOTE_FREQ.Fs4, 5.5, 0.14, bus, now + 0.38);
        this.playFeltPianoNote(NOTE_FREQ.D5, 6.0, 0.15, bus, now + 0.75);
        this.playShimmerTone(NOTE_FREQ.A5, 6.0, 0.04, bus, now + 1.0);
      }
    }
  }

  // ==================== SYNTH INSTRUMENTS ====================

  private playFeltPianoNote(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.16;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 5.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.7), startTime + duration * 0.75);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private playWarmStringPad(
    freqs: number[],
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);
    filter.frequency.linearRampToValueAtTime(980, startTime + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(480, startTime + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume / Math.max(1, freqs.length * 0.65), startTime + duration * 0.35);
    env.gain.linearRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(env);
    env.connect(dest);

    for (const f of freqs) {
      const oscA = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscA.frequency.setValueAtTime(f * 0.997, startTime);

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(f * 1.003, startTime);

      oscA.connect(filter);
      oscB.connect(filter);
      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.05);
      oscB.stop(startTime + duration + 0.05);
    }
  }

  private playBreathyFlute(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Expressive vibrato
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(4.6, startTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.008, startTime + 0.45);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.24);
    env.gain.setValueAtTime(volume * 0.85, startTime + duration * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(dest);

    // Subtle breath puff
    if (this.pinkNoiseBuf) {
      const breath = ctx.createBufferSource();
      breath.buffer = this.pinkNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 2.2, startTime);
      bp.Q.value = 3.5;
      const bEnv = ctx.createGain();
      bEnv.gain.setValueAtTime(0.0001, startTime);
      bEnv.gain.linearRampToValueAtTime(volume * 0.28, startTime + 0.14);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);
      breath.connect(bp);
      bp.connect(bEnv);
      bEnv.connect(dest);
      breath.start(startTime);
      breath.stop(startTime + 0.5);
    }

    lfo.start(startTime);
    osc.start(startTime);
    lfo.stop(startTime + duration + 0.05);
    osc.stop(startTime + duration + 0.05);
  }

  private playMarimbaPluck(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 4.0, startTime);

    const otGain = ctx.createGain();
    otGain.gain.setValueAtTime(volume * 0.45, startTime);
    otGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    overtone.connect(otGain);
    otGain.connect(dest);
    env.connect(dest);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.03);
    overtone.stop(startTime + 0.08);
  }

  private playHarpPluck(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5500, freq * 7), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 1.5), startTime + duration * 0.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private playMusicBoxBell(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const partials: Array<[number, number, number]> = [
      [1.0, 1.0, duration],
      [2.756, 0.25, duration * 0.45],
      [5.404, 0.08, duration * 0.22],
    ];

    for (const [ratio, amp, dur] of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume * amp, startTime + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(env);
      env.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.03);
    }
  }

  private playCelloBass(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, startTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, startTime);
    filter.frequency.linearRampToValueAtTime(420, startTime + duration * 0.4);
    filter.frequency.linearRampToValueAtTime(240, startTime + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.65);
    env.gain.setValueAtTime(volume * 0.85, startTime + duration * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + duration + 0.05);
    sub.stop(startTime + duration + 0.05);
  }

  private playShimmerTone(
    freq: number,
    duration: number,
    volume: number,
    dest: AudioNode,
    startTime: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.5);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  // ==================== PROCEDURAL FOLEY & SFX ====================

  public playFootstep(surface: SurfaceKind = 'wool', running = false): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const gainScale = running ? 1.15 : 0.78;
    const pitchJitter = 0.92 + Math.random() * 0.16;

    if (surface === 'wool') {
      // Soft plush thump + fabric brush
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.065);

      const thudEnv = ctx.createGain();
      thudEnv.gain.setValueAtTime(0.0001, now);
      thudEnv.gain.linearRampToValueAtTime(0.14 * gainScale, now + 0.008);
      thudEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      osc.connect(thudEnv);
      thudEnv.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.085);

      if (this.pinkNoiseBuf) {
        const brush = ctx.createBufferSource();
        brush.buffer = this.pinkNoiseBuf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.value = 340 * pitchJitter;
        filt.Q.value = 1.2;

        const bEnv = ctx.createGain();
        bEnv.gain.setValueAtTime(0.0001, now);
        bEnv.gain.linearRampToValueAtTime(0.11 * gainScale, now + 0.012);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

        brush.connect(filt);
        filt.connect(bEnv);
        bEnv.connect(this.sfxGain);
        brush.start(now, Math.random() * 1.2, 0.08);
      }
    } else if (surface === 'wood') {
      // Warm hollow wooden-plank / stitched bridge knock
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.045);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 540 * pitchJitter;
      bp.Q.value = 2.0;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.19 * gainScale, now + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.065);
    } else {
      // Water / yarn stream splash
      if (this.whiteNoiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = this.whiteNoiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1500 * pitchJitter, now);
        bp.frequency.exponentialRampToValueAtTime(650, now + 0.12);
        bp.Q.value = 1.8;

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.13 * gainScale, now + 0.014);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.sfxGain);
        src.start(now, Math.random() * 1.0, 0.15);
      }
    }
  }

  public playJump(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Plush springy upward bounce
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);

    // Soft wool whoosh
    if (this.pinkNoiseBuf) {
      const whoosh = ctx.createBufferSource();
      whoosh.buffer = this.pinkNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + 0.13);
      bp.Q.value = 1.4;

      const wEnv = ctx.createGain();
      wEnv.gain.setValueAtTime(0.0001, now);
      wEnv.gain.linearRampToValueAtTime(0.12, now + 0.03);
      wEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      whoosh.connect(bp);
      bp.connect(wEnv);
      wEnv.connect(this.sfxGain);
      whoosh.start(now, Math.random(), 0.17);
    }
  }

  public playLand(impactIntensity = 0.7): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const intensity = THREE.MathUtils.clamp(impactIntensity, 0.25, 1.3);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.22 * intensity, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);

    if (this.pinkNoiseBuf) {
      const puff = ctx.createBufferSource();
      puff.buffer = this.pinkNoiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 480;
      const pEnv = ctx.createGain();
      pEnv.gain.setValueAtTime(0.0001, now);
      pEnv.gain.linearRampToValueAtTime(0.14 * intensity, now + 0.015);
      pEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      puff.connect(lp);
      lp.connect(pEnv);
      pEnv.connect(this.sfxGain);
      puff.start(now, Math.random(), 0.14);
    }
  }

  public playStitchTick(progress: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - this.lastStitchTickTime < 0.11) return;
    this.lastStitchTickTime = now;

    // 1. Tactile wooden knitting-needle click
    const click = ctx.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(720 + progress * 340, now);
    click.frequency.exponentialRampToValueAtTime(260, now + 0.025);

    const cEnv = ctx.createGain();
    cEnv.gain.setValueAtTime(0.0001, now);
    cEnv.gain.linearRampToValueAtTime(0.12, now + 0.003);
    cEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    click.connect(cEnv);
    cEnv.connect(this.sfxGain);
    click.start(now);
    click.stop(now + 0.04);

    // 2. Rising harmonic yarn weave pluck
    const idx = Math.min(STITCH_SCALE.length - 1, Math.floor(progress * STITCH_SCALE.length));
    const freq = STITCH_SCALE[idx];
    this.playHarpPluck(freq, 0.55, 0.095, this.sfxGain, now);
    if (this.reverbNode) {
      this.playHarpPluck(freq, 0.6, 0.04, this.reverbNode, now);
    }
  }

  public playStitchComplete(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const chord = [NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.D5, NOTE_FREQ.Fs5];
    chord.forEach((freq, i) => {
      const t = now + i * 0.075;
      this.playHarpPluck(freq, 2.0, 0.13, this.sfxGain!, t);
      if (this.reverbNode) {
        this.playMusicBoxBell(freq * 2, 1.4, 0.045, this.reverbNode, t + 0.04);
      }
    });
  }

  public playGrappleLatch(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Taut yarn snap + elastic twine hum
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.22);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.2, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.27);

    // Crisp button latch click
    const click = ctx.createOscillator();
    click.type = 'sine';
    click.frequency.setValueAtTime(1180, now);
    click.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    const cEnv = ctx.createGain();
    cEnv.gain.setValueAtTime(0.14, now);
    cEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    click.connect(cEnv);
    cEnv.connect(this.sfxGain);
    click.start(now);
    click.stop(now + 0.04);
  }

  public playGrappleRelease(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (this.pinkNoiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(860, now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 0.14);
      bp.Q.value = 1.6;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.15, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      src.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      src.start(now, Math.random(), 0.18);
    }
  }

  public playUnravelTick(progress = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - this.lastUnravelTickTime < 0.1) return;
    this.lastUnravelTickTime = now;

    // Soft zipping wool unwind sound
    if (this.pinkNoiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520 + progress * 480, now);
      bp.frequency.exponentialRampToValueAtTime(320 + progress * 240, now + 0.08);
      bp.Q.value = 2.8;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.14, now + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      src.connect(bp);
      bp.connect(env);
      env.connect(this.sfxGain);
      src.start(now, Math.random(), 0.1);
    }

    const freq = NOTE_FREQ.A4 - progress * 85;
    this.playMarimbaPluck(freq, 0.16, 0.06, this.sfxGain, now);
  }

  public playUnravelComplete(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const notes = [NOTE_FREQ.E5, NOTE_FREQ.D5, NOTE_FREQ.B4, NOTE_FREQ.A4, NOTE_FREQ.D5];
    notes.forEach((f, i) => {
      this.playHarpPluck(f, 1.4, 0.11, this.sfxGain!, now + i * 0.07);
    });
  }

  public playColorWave(channel: ColorChannel): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Channel-tailored resonant chord & chime bloom
    const chords: Record<ColorChannel, number[]> = {
      red: [NOTE_FREQ.D3, NOTE_FREQ.A3, NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.D5],
      green: [NOTE_FREQ.G3, NOTE_FREQ.B3, NOTE_FREQ.D4, NOTE_FREQ.Fs4, NOTE_FREQ.A4, NOTE_FREQ.Cs5],
      blue: [NOTE_FREQ.A3, NOTE_FREQ.Cs4, NOTE_FREQ.E4, NOTE_FREQ.A4, NOTE_FREQ.B4, NOTE_FREQ.E5],
      yellow: [NOTE_FREQ.D3, NOTE_FREQ.Fs3, NOTE_FREQ.A3, NOTE_FREQ.E4, NOTE_FREQ.Fs4, NOTE_FREQ.A5],
    };

    const targetBus = this.reverbNode || this.sfxGain;
    const notes = chords[channel];

    // Deep harmonic bloom swell
    this.playWarmStringPad(notes.slice(0, 4), 4.6, 0.24, this.sfxGain, now);

    // Sweeping air wave wash
    if (this.pinkNoiseBuf) {
      const wash = ctx.createBufferSource();
      wash.buffer = this.pinkNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(180, now);
      bp.frequency.exponentialRampToValueAtTime(1600, now + 1.8);
      bp.frequency.exponentialRampToValueAtTime(340, now + 3.8);
      bp.Q.value = 1.1;

      const wEnv = ctx.createGain();
      wEnv.gain.setValueAtTime(0.0001, now);
      wEnv.gain.linearRampToValueAtTime(0.24, now + 0.9);
      wEnv.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);

      wash.connect(bp);
      bp.connect(wEnv);
      wEnv.connect(this.sfxGain);
      wash.start(now, 0, 4.0);
    }

    // Shimmering chime cascade
    notes.forEach((f, idx) => {
      const t = now + 0.15 + idx * 0.14;
      this.playHarpPluck(f, 2.8, 0.14, this.sfxGain!, t);
      this.playMusicBoxBell(f * 2, 2.4, 0.08, targetBus, t + 0.08);
    });
  }

  public playSkeinCollect(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const notes = [NOTE_FREQ.A5, NOTE_FREQ.D6, NOTE_FREQ.Fs6, NOTE_FREQ.A6];
    notes.forEach((f, i) => {
      const t = now + i * 0.085;
      this.playMusicBoxBell(f, 1.5, 0.12, this.sfxGain!, t);
      if (this.reverbNode) {
        this.playShimmerTone(f, 1.8, 0.045, this.reverbNode, t);
      }
    });
  }

  public playUiClick(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    this.playMarimbaPluck(NOTE_FREQ.D5, 0.14, 0.08, this.sfxGain, now);
  }

  private clampVolume(v: number): number {
    return THREE.MathUtils.clamp(Number.isFinite(v) ? v : 0.7, 0, 1);
  }

  public dispose(): void {
    this.disposed = true;
    this.removeGestureListeners();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
