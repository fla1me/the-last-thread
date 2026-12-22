import {
  COLOR_CHANNELS,
  ColorChannel,
  GameSettings,
  GraphicsPreset,
  SaveData,
  ShadowQuality,
  createDefaultSettings,
} from '../types';

const SAVE_KEY = 'the_last_thread_save_v1';
const SETTINGS_KEY = 'the_last_thread_settings_v1';

const VALID_PRESETS: ReadonlySet<string> = new Set<GraphicsPreset>([
  'low',
  'medium',
  'high',
  'ultra',
]);
const VALID_SHADOWS: ReadonlySet<string> = new Set<ShadowQuality>([
  'off',
  'low',
  'medium',
  'high',
]);
const VALID_COLORS: ReadonlySet<string> = new Set<ColorChannel>(COLOR_CHANNELS);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors in private/restricted contexts
  }
}

export class SaveSystem {
  loadSettings(): GameSettings {
    const defaults = createDefaultSettings();
    const raw = safeGetItem(SETTINGS_KEY);
    if (!raw) return defaults;

    try {
      const parsed = JSON.parse(raw) as Partial<Record<keyof GameSettings, unknown>>;
      if (!parsed || typeof parsed !== 'object') return defaults;

      if (typeof parsed.graphicsPreset === 'string' && VALID_PRESETS.has(parsed.graphicsPreset)) {
        defaults.graphicsPreset = parsed.graphicsPreset as GraphicsPreset;
      }
      if (typeof parsed.shadowQuality === 'string' && VALID_SHADOWS.has(parsed.shadowQuality)) {
        defaults.shadowQuality = parsed.shadowQuality as ShadowQuality;
      }
      if (typeof parsed.microfiberDensity === 'number' && Number.isFinite(parsed.microfiberDensity)) {
        defaults.microfiberDensity = clamp(parsed.microfiberDensity, 0.25, 1.5);
      }
      if (typeof parsed.postProcessing === 'boolean') {
        defaults.postProcessing = parsed.postProcessing;
      }
      if (typeof parsed.masterVolume === 'number' && Number.isFinite(parsed.masterVolume)) {
        defaults.masterVolume = clamp(parsed.masterVolume, 0, 1);
      }
      if (typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)) {
        defaults.musicVolume = clamp(parsed.musicVolume, 0, 1);
      }
      if (typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)) {
        defaults.sfxVolume = clamp(parsed.sfxVolume, 0, 1);
      }
      if (typeof parsed.mouseSensitivity === 'number' && Number.isFinite(parsed.mouseSensitivity)) {
        defaults.mouseSensitivity = clamp(parsed.mouseSensitivity, 0.2, 2.5);
      }
      if (typeof parsed.showFps === 'boolean') {
        defaults.showFps = parsed.showFps;
      }
    } catch {
      return defaults;
    }

    return defaults;
  }

  saveSettings(settings: GameSettings): void {
    try {
      safeSetItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore serialization issues
    }
  }

  hasSave(): boolean {
    return this.loadSave() !== null;
  }

  loadSave(): SaveData | null {
    const raw = safeGetItem(SAVE_KEY);
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (!parsed || typeof parsed !== 'object') return null;

      if (
        !Array.isArray(parsed.playerPos) ||
        parsed.playerPos.length !== 3 ||
        !parsed.playerPos.every((n) => typeof n === 'number' && Number.isFinite(n))
      ) {
        return null;
      }

      const toStringArray = (val: unknown): string[] =>
        Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];

      const unlockedColors: ColorChannel[] = Array.isArray(parsed.unlockedColors)
        ? parsed.unlockedColors.filter(
            (c): c is ColorChannel => typeof c === 'string' && VALID_COLORS.has(c)
          )
        : [];

      return {
        playerPos: [parsed.playerPos[0], parsed.playerPos[1], parsed.playerPos[2]],
        restoredIds: toStringArray(parsed.restoredIds),
        unraveledIds: toStringArray(parsed.unraveledIds),
        collectedIds: toStringArray(parsed.collectedIds),
        unlockedColors,
        playtimeSec:
          typeof parsed.playtimeSec === 'number' && Number.isFinite(parsed.playtimeSec)
            ? Math.max(0, parsed.playtimeSec)
            : 0,
        timestamp:
          typeof parsed.timestamp === 'number' && Number.isFinite(parsed.timestamp)
            ? parsed.timestamp
            : Date.now(),
      };
    } catch {
      return null;
    }
  }

  saveGame(data: SaveData): void {
    try {
      safeSetItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }

  clearSave(): void {
    safeRemoveItem(SAVE_KEY);
  }
}
