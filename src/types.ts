import * as THREE from 'three';

export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra';
export type ShadowQuality = 'off' | 'low' | 'medium' | 'high';
export type ColorChannel = 'red' | 'green' | 'blue' | 'yellow';
export type BiomeId = 'valley' | 'forest' | 'coast' | 'village' | 'mountains' | 'tree';
export type GameMode = 'loading' | 'menu' | 'playing' | 'paused' | 'cutscene' | 'finale';
export type StitchableType = 'bridge' | 'stairs' | 'platform' | 'cottage' | 'shrine' | 'vine';
export type SurfaceKind = 'wool' | 'wood' | 'water';

export const COLOR_CHANNELS: readonly ColorChannel[] = ['red', 'green', 'blue', 'yellow'] as const;

export const COLOR_CHANNEL_INDEX: Record<ColorChannel, number> = {
  red: 0,
  green: 1,
  blue: 2,
  yellow: 3,
};

export const BIOME_TITLES: Record<BiomeId, { ru: string; en: string; display: string }> = {
  valley: {
    ru: 'Бесцветная долина',
    en: 'Colorless Valley',
    display: 'Colorless Valley • Бесцветная долина',
  },
  forest: {
    ru: 'Изумрудный лес',
    en: 'Emerald Forest',
    display: 'Emerald Forest • Изумрудный лес',
  },
  coast: {
    ru: 'Лазурное побережье',
    en: 'Azure Coast',
    display: 'Azure Coast • Лазурное побережье',
  },
  village: {
    ru: 'Янтарная деревня',
    en: 'Amber Village',
    display: 'Amber Village • Янтарная деревня',
  },
  mountains: {
    ru: 'Распущенные горы',
    en: 'Unraveled Mountains',
    display: 'Unraveled Mountains • Распущенные горы',
  },
  tree: {
    ru: 'Древо Нитей',
    en: 'The Great Tree of Threads',
    display: 'The Great Tree of Threads • Древо Нитей',
  },
};

export interface GameSettings {
  graphicsPreset: GraphicsPreset;
  microfiberDensity: number;
  shadowQuality: ShadowQuality;
  postProcessing: boolean;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  mouseSensitivity: number;
  showFps: boolean;
}

export interface PresetConfig {
  pixelRatioCap: number;
  shadowQuality: ShadowQuality;
  shadowMapSize: number;
  postProcessing: boolean;
  microfiberDensity: number;
  drawDistance: number;
  grassRatio: number;
}

export const PRESET_CONFIGS: Record<GraphicsPreset, PresetConfig> = {
  low: {
    pixelRatioCap: 1.0,
    shadowQuality: 'low',
    shadowMapSize: 512,
    postProcessing: false,
    microfiberDensity: 0.45,
    drawDistance: 210,
    grassRatio: 0.4,
  },
  medium: {
    pixelRatioCap: 1.5,
    shadowQuality: 'medium',
    shadowMapSize: 1024,
    postProcessing: true,
    microfiberDensity: 0.8,
    drawDistance: 270,
    grassRatio: 0.72,
  },
  high: {
    pixelRatioCap: 2.0,
    shadowQuality: 'high',
    shadowMapSize: 2048,
    postProcessing: true,
    microfiberDensity: 1.0,
    drawDistance: 340,
    grassRatio: 1.0,
  },
  ultra: {
    pixelRatioCap: 2.0,
    shadowQuality: 'high',
    shadowMapSize: 2048,
    postProcessing: true,
    microfiberDensity: 1.35,
    drawDistance: 420,
    grassRatio: 1.0,
  },
};

export function createDefaultSettings(): GameSettings {
  return {
    graphicsPreset: 'high',
    microfiberDensity: 1.0,
    shadowQuality: 'high',
    postProcessing: true,
    masterVolume: 0.8,
    musicVolume: 0.7,
    sfxVolume: 0.85,
    mouseSensitivity: 1.0,
    showFps: false,
  };
}

export interface WorldCollider {
  box: THREE.Box3;
  active: boolean;
  id?: string;
  climbable?: boolean;
  walkable?: boolean;
  surface?: SurfaceKind;
}

export interface StitchableObject {
  id: string;
  type: StitchableType;
  label: string;
  biome: BiomeId;
  position: THREE.Vector3;
  radius: number;
  anchorPoints: THREE.Vector3[];
  restored: boolean;
  progress: number;
  colorChannel?: ColorChannel;
  onProgress?: (t: number) => void;
  onComplete?: () => void;
  colliderBoxes?: THREE.Box3[];
  worldColliders?: WorldCollider[];
}

export interface GrapplePoint {
  id: string;
  position: THREE.Vector3;
  maxRange: number;
  biome: BiomeId;
  label?: string;
}

export interface UnravelPuzzle {
  id: string;
  label: string;
  biome: BiomeId;
  position: THREE.Vector3;
  radius: number;
  unraveled: boolean;
  progress: number;
  colliderBox: THREE.Box3;
  worldCollider?: WorldCollider;
  meshGroup: THREE.Group;
  onProgress?: (t: number) => void;
  onComplete?: () => void;
}

export interface CollectibleSkein {
  id: string;
  position: THREE.Vector3;
  biome: BiomeId;
  collected: boolean;
  mesh: THREE.Object3D;
}

export interface VillagerNPC {
  id: string;
  position: THREE.Vector3;
  mesh: THREE.Group;
  awakened: boolean;
  phase: number;
  isChild?: boolean;
}

export interface ColorWaveState {
  origins: Record<ColorChannel, THREE.Vector3>;
  radii: Record<ColorChannel, number>;
  targets: Record<ColorChannel, number>;
  unlocked: Record<ColorChannel, boolean>;
}

export function createInitialColorWaveState(): ColorWaveState {
  return {
    origins: {
      red: new THREE.Vector3(0, 6, 98),
      green: new THREE.Vector3(-76, 8, 12),
      blue: new THREE.Vector3(78, 8, 18),
      yellow: new THREE.Vector3(0, 10, 12),
    },
    radii: {
      red: 14,
      green: 0,
      blue: 0,
      yellow: 0,
    },
    targets: {
      red: 14,
      green: 0,
      blue: 0,
      yellow: 0,
    },
    unlocked: {
      red: false,
      green: false,
      blue: false,
      yellow: false,
    },
  };
}

export interface SaveData {
  playerPos: [number, number, number];
  restoredIds: string[];
  unraveledIds: string[];
  collectedIds: string[];
  unlockedColors: ColorChannel[];
  playtimeSec: number;
  timestamp: number;
}

export interface HUDState {
  mode: GameMode;
  biome: BiomeId;
  biomeTitle: string;
  promptText: string;
  promptKey: string;
  unlockedColors: Record<ColorChannel, boolean>;
  skeinsCollected: number;
  skeinsTotal: number;
  fps: number;
  isStitching: boolean;
  stitchProgress: number;
  grappleAvailable: boolean;
  isSwinging: boolean;
  canUnravel: boolean;
  loadingProgress: number;
  loadingStage: string;
  finaleCaption: string;
  finaleEnded?: boolean;
  toastMessage?: string;
  hasSave?: boolean;
}

export interface TouchInputState {
  moveX: number;
  moveY: number;
  lookDeltaX: number;
  lookDeltaY: number;
  jump: boolean;
  sprint: boolean;
  interact: boolean;
  grapple: boolean;
}

export interface TerrainQuery {
  getHeightAt(x: number, z: number): number;
  getNormalAt(x: number, z: number, target?: THREE.Vector3): THREE.Vector3;
  getBiomeAt(x: number, z: number): BiomeId;
  isWaterAt(x: number, z: number): boolean;
}

export interface DebugAPI {
  getState(): {
    mode: GameMode;
    biome: BiomeId;
    playerPos: [number, number, number];
    unlockedColors: Record<ColorChannel, boolean>;
    restoredIds: string[];
    unraveledIds: string[];
    collectedIds: string[];
    skeinsCollected: number;
    skeinsTotal: number;
    preset: GraphicsPreset;
    fps: number;
    stitchables: Array<{ id: string; label: string; restored: boolean; pos: [number, number, number] }>;
    grapplePoints: Array<{ id: string; pos: [number, number, number] }>;
    unravelPuzzles: Array<{ id: string; unraveled: boolean; pos: [number, number, number] }>;
  };
  setPreset(preset: GraphicsPreset): void;
  setSettings(partial: Partial<GameSettings>): void;
  teleport(x: number, y: number, z: number): void;
  lookAt(x: number, y: number, z: number): void;
  setCameraPose(pos: [number, number, number], target: [number, number, number]): void;
  releaseCamera(): void;
  unlockColor(channel: ColorChannel): void;
  unlockAllColors(): void;
  stitchNearest(): boolean;
  stitchById(id: string, instant?: boolean): boolean;
  unravelById(id: string, instant?: boolean): boolean;
  triggerFinale(): void;
  setFinaleTime(sec: number): void;
  startGame(continueSave?: boolean): void;
  openSettings(): void;
  closeSettings(): void;
  getFps(): number;
}

declare global {
  interface Window {
    __TLT__?: DebugAPI;
  }
}
