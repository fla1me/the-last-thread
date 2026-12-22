import './styles.css';
import {
  BIOME_TITLES,
  COLOR_CHANNELS,
  PRESET_CONFIGS,
  type BiomeId,
  type ColorChannel,
  type GameMode,
  type GameSettings,
  type GraphicsPreset,
  type HUDState,
  type ShadowQuality,
  type TouchInputState,
} from '../types';

export interface UIManagerCallbacks {
  onPlay: () => void;
  onContinue: () => void;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onSettingsChange: (settings: GameSettings) => void;
  onTouchInput?: (input: TouchInputState) => void;
  onContinueExploring?: () => void;
  onPauseRequest?: () => void;
}

type ActiveSubModal = 'none' | 'settings' | 'controls' | 'credits';

const WEAVE_CIRCUMFERENCE = 2 * Math.PI * 18; // r = 18 -> 113.097

const CORNER_STITCH_SVG = `
  <svg class="tlt-corner-stitch tl" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
  <svg class="tlt-corner-stitch tr" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
  <svg class="tlt-corner-stitch bl" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
  <svg class="tlt-corner-stitch br" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
`;

const SPOOL_LOADING_SVG = `
  <svg class="tlt-spool-svg" viewBox="0 0 96 96" aria-hidden="true">
    <defs>
      <radialGradient id="tlt-yarn-grad" cx="38%" cy="34%" r="66%">
        <stop offset="0%" stop-color="#e35656" />
        <stop offset="58%" stop-color="#c83737" />
        <stop offset="100%" stop-color="#8b2121" />
      </radialGradient>
      <linearGradient id="tlt-wood-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#b98a62" />
        <stop offset="100%" stop-color="#6b472d" />
      </linearGradient>
    </defs>
    <!-- Outer stitched linen ring -->
    <circle cx="48" cy="48" r="44" fill="none" stroke="rgba(92, 68, 48, 0.34)" stroke-width="1.5" stroke-dasharray="4 4" />
    <!-- Wound crimson yarn body -->
    <circle cx="48" cy="48" r="34" fill="url(#tlt-yarn-grad)" />
    <!-- Sweeping yarn plies -->
    <path d="M20 35 C34 21, 62 21, 76 35" fill="none" stroke="rgba(255,233,220,0.42)" stroke-width="3" stroke-linecap="round" />
    <path d="M16 48 C34 33, 62 33, 80 48" fill="none" stroke="rgba(255,233,220,0.48)" stroke-width="3.2" stroke-linecap="round" />
    <path d="M20 62 C36 47, 60 47, 76 62" fill="none" stroke="rgba(255,233,220,0.38)" stroke-width="2.8" stroke-linecap="round" />
    <path d="M28 73 C41 62, 55 62, 68 73" fill="none" stroke="rgba(90,18,18,0.42)" stroke-width="2.4" stroke-linecap="round" />
    <!-- Wooden center button core -->
    <circle cx="48" cy="48" r="12" fill="url(#tlt-wood-grad)" stroke="#f6ebd9" stroke-width="1.8" />
    <circle cx="44.2" cy="44.2" r="1.7" fill="#3a2314" />
    <circle cx="51.8" cy="44.2" r="1.7" fill="#3a2314" />
    <circle cx="44.2" cy="51.8" r="1.7" fill="#3a2314" />
    <circle cx="51.8" cy="51.8" r="1.7" fill="#3a2314" />
    <path d="M44.2 44.2 L51.8 51.8 M51.8 44.2 L44.2 51.8" stroke="#f5e6d2" stroke-width="1.2" stroke-linecap="round" />
  </svg>
`;

export class UIManager {
  private readonly container: HTMLElement;
  private readonly callbacks: UIManagerCallbacks;
  private settings: GameSettings;
  private hasSave: boolean;
  private isTouchDevice: boolean;
  private activeSubModal: ActiveSubModal = 'none';

  // Cached render state (zero DOM thrashing during 60fps updateHUD)
  private currentMode: GameMode = 'loading';
  private lastBiome: BiomeId | null = null;
  private lastSkeinsCollected = -1;
  private lastSkeinsTotal = -1;
  private lastUnlocked: Record<ColorChannel, boolean> = {
    red: false,
    green: false,
    blue: false,
    yellow: false,
  };
  private lastPromptKey = '';
  private lastPromptText = '';
  private lastIsStitching = false;
  private lastStitchProgress = -1;
  private lastReticleVisible = false;
  private lastIsSwinging = false;
  private lastFps = -1;
  private lastLoadingPct = -1;
  private lastLoadingStage = '';
  private lastFinaleCaption = '';
  private lastFinaleEnded = false;
  private lastToastProp = '';
  private pointerHintShownOnce = false;

  // Timers
  private biomeBannerTimer: number | null = null;
  private skeinPulseTimer: number | null = null;
  private medallionPulseTimer: number | null = null;
  private toastTimer: number | null = null;
  private pointerHintTimer: number | null = null;

  // Touch state
  private touchState: TouchInputState = {
    moveX: 0,
    moveY: 0,
    lookDeltaX: 0,
    lookDeltaY: 0,
    jump: false,
    sprint: false,
    interact: false,
    grapple: false,
  };
  private joystickPointerId: number | null = null;
  private lookPointerId: number | null = null;
  private lookLastX = 0;
  private lookLastY = 0;

  // Bound DOM listeners for clean disposal
  private readonly onKeyDownBound: (e: KeyboardEvent) => void;
  private readonly onFullscreenChangeBound: () => void;
  private readonly onPointerLockChangeBound: () => void;
  private readonly onWindowPointerDownBound: () => void;

  // DOM refs
  private loadingEl!: HTMLElement;
  private loadingFillEl!: HTMLElement;
  private loadingStageEl!: HTMLElement;
  private loadingPctEl!: HTMLElement;

  private menuEl!: HTMLElement;
  private menuContinueBtn!: HTMLButtonElement;
  private menuPlayBtn!: HTMLButtonElement;
  private menuPlayLabelEl!: HTMLElement;

  private hudEl!: HTMLElement;
  private medallionEl!: HTMLElement;
  private spoolNodes!: Record<ColorChannel, SVGCircleElement>;
  private skeinPillEl!: HTMLElement;
  private skeinCountEl!: HTMLElement;
  private biomeBannerEl!: HTMLElement;
  private biomePrimaryEl!: HTMLElement;
  private biomeSecondaryEl!: HTMLElement;
  private fpsBadgeEl!: HTMLElement;
  private fpsValueEl!: HTMLElement;
  private reticleEl!: HTMLElement;
  private promptPillEl!: HTMLElement;
  private promptKeyEl!: HTMLElement;
  private promptTextEl!: HTMLElement;
  private weaveRingFgEl!: SVGCircleElement;
  private toastEl!: HTMLElement;
  private pointerHintEl!: HTMLElement;

  private pauseBackdropEl!: HTMLElement;
  private confirmResetBoxEl!: HTMLElement;

  private settingsBackdropEl!: HTMLElement;
  private presetButtons!: Record<GraphicsPreset, HTMLButtonElement>;
  private shadowButtons!: Record<ShadowQuality, HTMLButtonElement>;
  private microfiberSlider!: HTMLInputElement;
  private microfiberValEl!: HTMLElement;
  private postProcToggle!: HTMLButtonElement;
  private masterVolSlider!: HTMLInputElement;
  private masterVolValEl!: HTMLElement;
  private musicVolSlider!: HTMLInputElement;
  private musicVolValEl!: HTMLElement;
  private sfxVolSlider!: HTMLInputElement;
  private sfxVolValEl!: HTMLElement;
  private sensSlider!: HTMLInputElement;
  private sensValEl!: HTMLElement;
  private showFpsToggle!: HTMLButtonElement;
  private fullscreenBtn!: HTMLButtonElement;

  private controlsBackdropEl!: HTMLElement;
  private creditsBackdropEl!: HTMLElement;

  private letterboxTopEl!: HTMLElement;
  private letterboxBottomEl!: HTMLElement;
  private finaleCaptionEl!: HTMLElement;
  private finaleCardEl!: HTMLElement;

  private touchLayerEl!: HTMLElement;
  private joystickBaseEl!: HTMLElement;
  private joystickKnobEl!: HTMLElement;
  private touchLookZoneEl!: HTMLElement;
  private touchInteractBtn!: HTMLButtonElement;
  private touchGrappleBtn!: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    initialSettings: GameSettings,
    hasSave: boolean,
    callbacks: UIManagerCallbacks
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.hasSave = hasSave;
    this.callbacks = callbacks;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0);

    this.buildDOM();
    this.syncSettingsControls();
    this.syncSaveButtons();
    this.syncFpsVisibility();
    this.syncFullscreenLabel();

    this.onKeyDownBound = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.onFullscreenChangeBound = () => this.syncFullscreenLabel();
    this.onPointerLockChangeBound = () => {
      if (document.pointerLockElement) {
        this.hidePointerHint();
      }
    };
    this.onWindowPointerDownBound = () => {
      if (this.currentMode === 'playing') {
        this.hidePointerHint();
      }
    };

    window.addEventListener('keydown', this.onKeyDownBound, true);
    document.addEventListener('fullscreenchange', this.onFullscreenChangeBound);
    document.addEventListener('pointerlockchange', this.onPointerLockChangeBound);
    window.addEventListener('pointerdown', this.onWindowPointerDownBound, { passive: true });
  }

  public setHasSave(hasSave: boolean): void {
    if (this.hasSave === hasSave) return;
    this.hasSave = hasSave;
    this.syncSaveButtons();
  }

  public setSettings(settings: GameSettings): void {
    this.settings = { ...settings };
    this.syncSettingsControls();
    this.syncFpsVisibility();
  }

  public openSettings(): void {
    this.setSubModal('settings');
  }

  public closeSettings(): void {
    if (this.activeSubModal === 'settings') {
      this.setSubModal('none');
    }
  }

  public isSubModalOpen(): boolean {
    return this.activeSubModal !== 'none';
  }

  public showToast(message: string, durationMs = 2700): void {
    if (!message) return;
    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
      this.toastTimer = null;
    }, durationMs);
  }

  public updateHUD(state: HUDState): void {
    // Sync save availability if provided
    if (typeof state.hasSave === 'boolean' && state.hasSave !== this.hasSave) {
      this.hasSave = state.hasSave;
      this.syncSaveButtons();
    }

    // 1. Loading Screen
    if (state.mode === 'loading') {
      const pct = Math.max(0, Math.min(100, Math.round(state.loadingProgress * 100)));
      if (pct !== this.lastLoadingPct) {
        this.lastLoadingPct = pct;
        this.loadingFillEl.style.width = `${pct}%`;
        this.loadingPctEl.textContent = `${pct}%`;
      }
      if (state.loadingStage !== this.lastLoadingStage) {
        this.lastLoadingStage = state.loadingStage;
        this.loadingStageEl.textContent = state.loadingStage || 'Spinning wool fibers...';
      }
    }

    // 2. Mode transitions
    if (state.mode !== this.currentMode) {
      this.handleModeTransition(this.currentMode, state.mode);
      this.currentMode = state.mode;
    }

    // 3. Thread Medallion colors
    let anyNewColor = false;
    for (const ch of COLOR_CHANNELS) {
      const lit = Boolean(state.unlockedColors[ch]);
      if (lit !== this.lastUnlocked[ch]) {
        this.lastUnlocked[ch] = lit;
        const node = this.spoolNodes[ch];
        node.classList.toggle('is-lit', lit);
        node.classList.toggle('is-dormant', !lit);
        if (lit) anyNewColor = true;
      }
    }
    if (anyNewColor && state.mode === 'playing') {
      this.pulseMedallion();
    }

    // 4. Skein counter
    if (state.skeinsCollected !== this.lastSkeinsCollected || state.skeinsTotal !== this.lastSkeinsTotal) {
      const increased = this.lastSkeinsCollected >= 0 && state.skeinsCollected > this.lastSkeinsCollected;
      this.lastSkeinsCollected = state.skeinsCollected;
      this.lastSkeinsTotal = state.skeinsTotal;
      this.skeinCountEl.textContent = `${state.skeinsCollected} / ${state.skeinsTotal}`;
      if (increased) {
        this.pulseSkeinPill();
      }
    }

    // 5. Biome Banner on region change
    if (state.mode === 'playing' && state.biome !== this.lastBiome) {
      this.lastBiome = state.biome;
      this.showBiomeBanner(state.biome, state.biomeTitle);
    }

    // 6. FPS Counter
    if (this.settings.showFps) {
      const roundedFps = Math.max(0, Math.round(state.fps));
      if (roundedFps !== this.lastFps) {
        this.lastFps = roundedFps;
        this.fpsValueEl.textContent = `${roundedFps}`;
      }
    }

    // 7. Interaction Prompt & Radial Weaving Ring
    const showPlayingControls = state.mode === 'playing';
    let effectiveKey = state.promptKey;
    let effectiveText = state.promptText;
    if (!effectiveText && state.isSwinging) {
      effectiveKey = 'RMB';
      effectiveText = 'Release Thread';
    } else if (!effectiveText && state.grappleAvailable) {
      effectiveKey = 'LMB';
      effectiveText = 'Grapple Thread';
    }

    if (showPlayingControls && effectiveText) {
      if (effectiveKey !== this.lastPromptKey) {
        this.lastPromptKey = effectiveKey;
        this.promptKeyEl.textContent = effectiveKey || 'E';
      }
      if (effectiveText !== this.lastPromptText) {
        this.lastPromptText = effectiveText;
        this.promptTextEl.textContent = effectiveText;
      }
      this.promptPillEl.classList.add('is-visible');
    } else {
      if (this.lastPromptText !== '') {
        this.lastPromptText = '';
      }
      this.promptPillEl.classList.remove('is-visible');
    }

    const activeWeave = showPlayingControls && (state.isStitching || (state.stitchProgress > 0.005 && state.stitchProgress < 0.999));
    if (activeWeave !== this.lastIsStitching) {
      this.lastIsStitching = activeWeave;
      this.promptPillEl.classList.toggle('is-stitching', activeWeave);
    }
    if (activeWeave) {
      const clamped = Math.max(0, Math.min(1, state.stitchProgress));
      if (Math.abs(clamped - this.lastStitchProgress) > 0.004) {
        this.lastStitchProgress = clamped;
        this.weaveRingFgEl.style.strokeDashoffset = `${WEAVE_CIRCUMFERENCE * (1 - clamped)}`;
      }
    } else if (this.lastStitchProgress !== 0) {
      this.lastStitchProgress = 0;
      this.weaveRingFgEl.style.strokeDashoffset = `${WEAVE_CIRCUMFERENCE}`;
    }

    // 8. Grapple Aim Reticle & Touch Highlights
    const showReticle = showPlayingControls && (state.grappleAvailable || state.isSwinging);
    if (showReticle !== this.lastReticleVisible) {
      this.lastReticleVisible = showReticle;
      this.reticleEl.classList.toggle('is-visible', showReticle);
      this.touchGrappleBtn.classList.toggle('is-highlighted', showReticle);
    }
    if (state.isSwinging !== this.lastIsSwinging) {
      this.lastIsSwinging = state.isSwinging;
      this.reticleEl.classList.toggle('is-swinging', state.isSwinging);
    }
    if (this.isTouchDevice) {
      this.touchInteractBtn.classList.toggle(
        'is-highlighted',
        showPlayingControls && Boolean(state.promptText || state.canUnravel || state.isStitching)
      );
    }

    // 9. Toast message from HUDState
    if (state.toastMessage && state.toastMessage !== this.lastToastProp) {
      this.lastToastProp = state.toastMessage;
      this.showToast(state.toastMessage);
    } else if (!state.toastMessage) {
      this.lastToastProp = '';
    }

    // 10. Finale Caption & Final Title Card
    const caption = state.mode === 'finale' || state.mode === 'cutscene' ? state.finaleCaption : '';
    if (caption !== this.lastFinaleCaption) {
      this.lastFinaleCaption = caption;
      if (caption && !state.finaleEnded) {
        this.finaleCaptionEl.textContent = caption;
        this.finaleCaptionEl.classList.add('is-visible');
      } else {
        this.finaleCaptionEl.classList.remove('is-visible');
      }
    }

    const finaleEnded = state.mode === 'finale' && Boolean(state.finaleEnded);
    if (finaleEnded !== this.lastFinaleEnded) {
      this.lastFinaleEnded = finaleEnded;
      this.finaleCardEl.classList.toggle('is-visible', finaleEnded);
      if (finaleEnded) {
        this.finaleCaptionEl.classList.remove('is-visible');
      }
    }
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDownBound, true);
    document.removeEventListener('fullscreenchange', this.onFullscreenChangeBound);
    document.removeEventListener('pointerlockchange', this.onPointerLockChangeBound);
    window.removeEventListener('pointerdown', this.onWindowPointerDownBound);

    if (this.biomeBannerTimer !== null) window.clearTimeout(this.biomeBannerTimer);
    if (this.skeinPulseTimer !== null) window.clearTimeout(this.skeinPulseTimer);
    if (this.medallionPulseTimer !== null) window.clearTimeout(this.medallionPulseTimer);
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    if (this.pointerHintTimer !== null) window.clearTimeout(this.pointerHintTimer);

    this.container.innerHTML = '';
  }

  /* ------------------------------------------------------------------------
     Mode Transitions & Sub-Modals
     ------------------------------------------------------------------------ */
  private handleModeTransition(prev: GameMode, next: GameMode): void {
    // Loading screen fade out
    this.loadingEl.classList.toggle('is-hidden', next !== 'loading');

    // Main menu
    this.menuEl.classList.toggle('is-visible', next === 'menu');

    // HUD visible during gameplay
    this.hudEl.classList.toggle('is-visible', next === 'playing');

    // Pause menu
    const isPaused = next === 'paused';
    this.pauseBackdropEl.classList.toggle('is-open', isPaused && this.activeSubModal === 'none');
    if (!isPaused) {
      this.confirmResetBoxEl.classList.remove('is-open');
    }

    // Close sub-modals if entering gameplay/cutscene/finale
    if (next === 'playing' || next === 'cutscene' || next === 'finale') {
      if (this.activeSubModal !== 'none') {
        this.setSubModal('none');
      }
    }

    // Cinematic letterbox bars
    const cinematic = next === 'cutscene' || next === 'finale';
    this.letterboxTopEl.classList.toggle('is-active', cinematic);
    this.letterboxBottomEl.classList.toggle('is-active', cinematic);

    // Touch controls active only on touch devices during gameplay
    const showTouch = this.isTouchDevice && next === 'playing';
    this.touchLayerEl.classList.toggle('is-active', showTouch);
    if (!showTouch) {
      this.resetTouchInput();
    }

    // Brief pointer-lock hint on first gameplay entry on desktop
    if (next === 'playing' && !this.isTouchDevice && !this.pointerHintShownOnce && !document.pointerLockElement) {
      this.pointerHintShownOnce = true;
      this.showPointerHint();
    } else if (next !== 'playing') {
      this.hidePointerHint();
    }

    // Reset biome banner tracker when returning to menu so entering game greets the player again
    if (next === 'menu' && prev !== 'loading') {
      this.lastBiome = null;
    }
  }

  private setSubModal(modal: ActiveSubModal): void {
    this.activeSubModal = modal;

    this.settingsBackdropEl.classList.toggle('is-open', modal === 'settings');
    this.controlsBackdropEl.classList.toggle('is-open', modal === 'controls');
    this.creditsBackdropEl.classList.toggle('is-open', modal === 'credits');

    // Dim main menu gently behind open modal
    this.menuEl.classList.toggle('is-obstructed', this.currentMode === 'menu' && modal !== 'none');

    // Hide pause card cleanly while sub-modal is in front, restore when closed
    if (this.currentMode === 'paused') {
      this.pauseBackdropEl.classList.toggle('is-open', modal === 'none');
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Escape' && this.activeSubModal !== 'none') {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.setSubModal('none');
    }
  }

  /* ------------------------------------------------------------------------
     HUD Micro-Animations
     ------------------------------------------------------------------------ */
  private showBiomeBanner(biome: BiomeId, customTitle: string): void {
    const entry = BIOME_TITLES[biome];
    let primary = entry?.en ?? customTitle;
    let secondary = entry?.ru ?? '';

    if (customTitle && customTitle.includes('•')) {
      const parts = customTitle.split('•').map((s) => s.trim());
      if (parts[0]) primary = parts[0];
      if (parts[1]) secondary = parts[1];
    }

    this.biomePrimaryEl.textContent = primary;
    this.biomeSecondaryEl.textContent = secondary;
    this.biomeSecondaryEl.style.display = secondary ? '' : 'none';

    this.biomeBannerEl.classList.add('is-visible');
    if (this.biomeBannerTimer !== null) {
      window.clearTimeout(this.biomeBannerTimer);
    }
    this.biomeBannerTimer = window.setTimeout(() => {
      this.biomeBannerEl.classList.remove('is-visible');
      this.biomeBannerTimer = null;
    }, 3500);
  }

  private pulseSkeinPill(): void {
    this.skeinPillEl.classList.add('is-pulsing');
    if (this.skeinPulseTimer !== null) {
      window.clearTimeout(this.skeinPulseTimer);
    }
    this.skeinPulseTimer = window.setTimeout(() => {
      this.skeinPillEl.classList.remove('is-pulsing');
      this.skeinPulseTimer = null;
    }, 2200);
  }

  private pulseMedallion(): void {
    this.medallionEl.classList.remove('is-pulsing');
    // Reflow to restart animation if triggered rapidly
    void this.medallionEl.offsetWidth;
    this.medallionEl.classList.add('is-pulsing');
    if (this.medallionPulseTimer !== null) {
      window.clearTimeout(this.medallionPulseTimer);
    }
    this.medallionPulseTimer = window.setTimeout(() => {
      this.medallionEl.classList.remove('is-pulsing');
      this.medallionPulseTimer = null;
    }, 1200);
  }

  private showPointerHint(): void {
    this.pointerHintEl.classList.add('is-visible');
    if (this.pointerHintTimer !== null) {
      window.clearTimeout(this.pointerHintTimer);
    }
    this.pointerHintTimer = window.setTimeout(() => {
      this.hidePointerHint();
    }, 4500);
  }

  private hidePointerHint(): void {
    this.pointerHintEl.classList.remove('is-visible');
    if (this.pointerHintTimer !== null) {
      window.clearTimeout(this.pointerHintTimer);
      this.pointerHintTimer = null;
    }
  }

  /* ------------------------------------------------------------------------
     Settings Sync & Persistence
     ------------------------------------------------------------------------ */
  private emitSettingsChange(): void {
    this.syncSettingsControls();
    this.syncFpsVisibility();
    this.callbacks.onSettingsChange({ ...this.settings });
  }

  private applyPreset(preset: GraphicsPreset): void {
    const cfg = PRESET_CONFIGS[preset];
    this.settings.graphicsPreset = preset;
    this.settings.microfiberDensity = cfg.microfiberDensity;
    this.settings.shadowQuality = cfg.shadowQuality;
    this.settings.postProcessing = cfg.postProcessing;
    this.emitSettingsChange();
  }

  private syncSettingsControls(): void {
    (['low', 'medium', 'high', 'ultra'] as GraphicsPreset[]).forEach((p) => {
      this.presetButtons[p].classList.toggle('is-active', this.settings.graphicsPreset === p);
      this.presetButtons[p].setAttribute('aria-pressed', String(this.settings.graphicsPreset === p));
    });

    (['off', 'low', 'medium', 'high'] as ShadowQuality[]).forEach((q) => {
      this.shadowButtons[q].classList.toggle('is-active', this.settings.shadowQuality === q);
      this.shadowButtons[q].setAttribute('aria-pressed', String(this.settings.shadowQuality === q));
    });

    this.microfiberSlider.value = String(this.settings.microfiberDensity);
    this.microfiberValEl.textContent = `${Math.round(this.settings.microfiberDensity * 100)}%`;

    this.postProcToggle.classList.toggle('is-on', this.settings.postProcessing);
    this.postProcToggle.setAttribute('aria-checked', String(this.settings.postProcessing));

    this.masterVolSlider.value = String(this.settings.masterVolume);
    this.masterVolValEl.textContent = `${Math.round(this.settings.masterVolume * 100)}%`;

    this.musicVolSlider.value = String(this.settings.musicVolume);
    this.musicVolValEl.textContent = `${Math.round(this.settings.musicVolume * 100)}%`;

    this.sfxVolSlider.value = String(this.settings.sfxVolume);
    this.sfxVolValEl.textContent = `${Math.round(this.settings.sfxVolume * 100)}%`;

    this.sensSlider.value = String(this.settings.mouseSensitivity);
    this.sensValEl.textContent = `${this.settings.mouseSensitivity.toFixed(2)}×`;

    this.showFpsToggle.classList.toggle('is-on', this.settings.showFps);
    this.showFpsToggle.setAttribute('aria-checked', String(this.settings.showFps));
  }

  private syncSaveButtons(): void {
    if (this.hasSave) {
      this.menuContinueBtn.style.display = '';
      this.menuPlayBtn.classList.remove('tlt-btn-primary');
      this.menuPlayLabelEl.textContent = 'New Journey';
    } else {
      this.menuContinueBtn.style.display = 'none';
      this.menuPlayBtn.classList.add('tlt-btn-primary');
      this.menuPlayLabelEl.textContent = 'Play';
    }
  }

  private syncFpsVisibility(): void {
    this.fpsBadgeEl.classList.toggle('is-visible', this.settings.showFps);
  }

  private syncFullscreenLabel(): void {
    const active = Boolean(document.fullscreenElement);
    this.fullscreenBtn.textContent = active ? 'Exit Fullscreen' : 'Enter Fullscreen';
  }

  private async toggleFullscreen(): Promise<void> {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      this.showToast('Fullscreen unavailable in this window');
    }
    this.syncFullscreenLabel();
  }

  /* ------------------------------------------------------------------------
     Touch Controls Wiring
     ------------------------------------------------------------------------ */
  private emitTouchInput(): void {
    this.callbacks.onTouchInput?.({ ...this.touchState });
    // Clear one-frame look deltas after dispatch
    this.touchState.lookDeltaX = 0;
    this.touchState.lookDeltaY = 0;
  }

  private resetTouchInput(): void {
    this.joystickPointerId = null;
    this.lookPointerId = null;
    this.joystickBaseEl.classList.remove('is-dragging');
    this.joystickKnobEl.style.transform = 'translate(0px, 0px)';
    this.touchState = {
      moveX: 0,
      moveY: 0,
      lookDeltaX: 0,
      lookDeltaY: 0,
      jump: false,
      sprint: false,
      interact: false,
      grapple: false,
    };
    this.emitTouchInput();
  }

  private wireTouchControls(): void {
    const maxRadius = 38;

    const updateStick = (clientX: number, clientY: number) => {
      const rect = this.joystickBaseEl.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      this.joystickKnobEl.style.transform = `translate(${dx}px, ${dy}px)`;
      const normX = dx / maxRadius;
      const normY = dy / maxRadius;
      this.touchState.moveX = Math.abs(normX) < 0.08 ? 0 : normX;
      this.touchState.moveY = Math.abs(normY) < 0.08 ? 0 : -normY; // Up is +1 forward
      this.emitTouchInput();
    };

    this.joystickBaseEl.addEventListener('pointerdown', (e) => {
      if (this.joystickPointerId !== null) return;
      this.joystickPointerId = e.pointerId;
      this.joystickBaseEl.setPointerCapture(e.pointerId);
      this.joystickBaseEl.classList.add('is-dragging');
      updateStick(e.clientX, e.clientY);
    });

    this.joystickBaseEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joystickPointerId) return;
      updateStick(e.clientX, e.clientY);
    });

    const releaseStick = (e: PointerEvent) => {
      if (e.pointerId !== this.joystickPointerId) return;
      this.joystickPointerId = null;
      this.joystickBaseEl.classList.remove('is-dragging');
      this.joystickKnobEl.style.transform = 'translate(0px, 0px)';
      this.touchState.moveX = 0;
      this.touchState.moveY = 0;
      this.emitTouchInput();
    };
    this.joystickBaseEl.addEventListener('pointerup', releaseStick);
    this.joystickBaseEl.addEventListener('pointercancel', releaseStick);

    // Swipe-to-look zone
    this.touchLookZoneEl.addEventListener('pointerdown', (e) => {
      if (this.lookPointerId !== null) return;
      this.lookPointerId = e.pointerId;
      this.lookLastX = e.clientX;
      this.lookLastY = e.clientY;
      this.touchLookZoneEl.setPointerCapture(e.pointerId);
    });

    this.touchLookZoneEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.lookPointerId) return;
      this.touchState.lookDeltaX = e.clientX - this.lookLastX;
      this.touchState.lookDeltaY = e.clientY - this.lookLastY;
      this.lookLastX = e.clientX;
      this.lookLastY = e.clientY;
      this.emitTouchInput();
    });

    const releaseLook = (e: PointerEvent) => {
      if (e.pointerId !== this.lookPointerId) return;
      this.lookPointerId = null;
    };
    this.touchLookZoneEl.addEventListener('pointerup', releaseLook);
    this.touchLookZoneEl.addEventListener('pointercancel', releaseLook);

    const bindActionBtn = (
      selector: string,
      field: 'jump' | 'sprint' | 'interact' | 'grapple'
    ): HTMLButtonElement => {
      const btn = this.touchLayerEl.querySelector<HTMLButtonElement>(selector)!;
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        btn.setPointerCapture(e.pointerId);
        btn.classList.add('is-pressed');
        this.touchState[field] = true;
        this.emitTouchInput();
      });
      const release = (e: PointerEvent) => {
        e.stopPropagation();
        btn.classList.remove('is-pressed');
        this.touchState[field] = false;
        this.emitTouchInput();
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      return btn;
    };

    bindActionBtn('[data-touch="jump"]', 'jump');
    bindActionBtn('[data-touch="sprint"]', 'sprint');
    this.touchInteractBtn = bindActionBtn('[data-touch="interact"]', 'interact');
    this.touchGrappleBtn = bindActionBtn('[data-touch="grapple"]', 'grapple');
  }

  /* ------------------------------------------------------------------------
     DOM Construction
     ------------------------------------------------------------------------ */
  private buildDOM(): void {
    this.container.innerHTML = `
      <!-- 1. LOADING SCREEN -->
      <section class="tlt-loading tlt-linen-texture" data-role="loading" aria-label="Loading world">
        <div class="tlt-loading-frame">
          <div class="tlt-spool-wrap">${SPOOL_LOADING_SVG}</div>
          <h1 class="tlt-loading-title">THE LAST THREAD</h1>
          <p class="tlt-loading-subtitle">A Handcrafted World of Yarn</p>
          <div class="tlt-knit-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100">
            <div class="tlt-knit-progress-fill" data-role="loading-fill"></div>
          </div>
          <div class="tlt-loading-meta">
            <span class="tlt-loading-stage" data-role="loading-stage">Spinning wool fibers...</span>
            <span class="tlt-loading-pct" data-role="loading-pct">0%</span>
          </div>
        </div>
      </section>

      <!-- 2. MAIN MENU -->
      <section class="tlt-menu" data-role="menu" aria-label="Main Menu">
        <div class="tlt-menu-main">
          <div class="tlt-menu-emblem" aria-hidden="true">
            <svg class="tlt-emblem-thread" viewBox="0 0 48 16">
              <path d="M2 10 C12 2, 22 14, 34 6 C39 3, 43 5, 46 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
            </svg>
            <span class="tlt-menu-dots">
              <span class="tlt-menu-dot red"></span>
              <span class="tlt-menu-dot green"></span>
              <span class="tlt-menu-dot blue"></span>
              <span class="tlt-menu-dot yellow"></span>
            </span>
          </div>
          <h1 class="tlt-menu-title">THE LAST<br />THREAD</h1>
          <p class="tlt-menu-subtitle">A Handcrafted World of Yarn</p>

          <nav class="tlt-menu-nav" aria-label="Primary actions">
            <button type="button" class="tlt-btn tlt-btn-primary" data-action="continue">
              <span>Continue</span>
              <span class="tlt-btn-sub">Resume journey</span>
            </button>
            <button type="button" class="tlt-btn tlt-btn-primary" data-action="play">
              <span data-role="play-label">Play</span>
              <svg class="tlt-btn-stitch-icon" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 10h10M11 6l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button type="button" class="tlt-btn" data-action="open-settings">
              <span>Settings</span>
              <span class="tlt-btn-sub">Graphics &amp; Sound</span>
            </button>
            <button type="button" class="tlt-btn" data-action="open-controls">
              <span>Controls</span>
              <span class="tlt-btn-sub">Keys &amp; Touch</span>
            </button>
            <button type="button" class="tlt-btn" data-action="open-credits">
              <span>Credits</span>
              <span class="tlt-btn-sub">Atelier notes</span>
            </button>
          </nav>
        </div>

        <footer class="tlt-menu-footer">
          <div class="tlt-menu-badge">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 8v4h4l5 4V4L7 8H3zm11.5 2a3.5 3.5 0 0 0-1.5-2.9v5.8A3.5 3.5 0 0 0 14.5 10zm2.5 0a6 6 0 0 0-2.5-4.9v1.9a4.3 4.3 0 0 1 0 6v1.9A6 6 0 0 0 17 10z" fill="currentColor"/>
            </svg>
            <span>Best experienced with sound on • Desktop &amp; Touch</span>
          </div>
        </footer>
      </section>

      <!-- 3. MINIMALIST IN-GAME HUD -->
      <section class="tlt-hud" data-role="hud" aria-label="Game HUD">
        <div class="tlt-hud-tl">
          <div class="tlt-medallion" data-role="medallion" title="Restored Threads">
            <svg class="tlt-medallion-svg" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(245,236,220,0.28)" stroke-width="1.2" stroke-dasharray="3 3" />
              <path d="M32 14 L32 50 M14 32 L50 32" stroke="rgba(245,236,220,0.2)" stroke-width="1.1" stroke-dasharray="2 2.5" />
              <circle cx="32" cy="32" r="4" fill="rgba(245,236,220,0.2)" stroke="rgba(245,236,220,0.42)" stroke-width="1" />
              <circle class="tlt-spool-node is-dormant red" data-spool="red" cx="32" cy="13" r="6.2" stroke-width="1.6" />
              <circle class="tlt-spool-node is-dormant green" data-spool="green" cx="51" cy="32" r="6.2" stroke-width="1.6" />
              <circle class="tlt-spool-node is-dormant blue" data-spool="blue" cx="32" cy="51" r="6.2" stroke-width="1.6" />
              <circle class="tlt-spool-node is-dormant yellow" data-spool="yellow" cx="13" cy="32" r="6.2" stroke-width="1.6" />
            </svg>
          </div>
          <div class="tlt-skein-pill" data-role="skein-pill" title="Golden Skeins">
            <span class="tlt-skein-star" aria-hidden="true">✦</span>
            <span data-role="skein-count">0 / 12</span>
          </div>
        </div>

        <div class="tlt-biome-banner" data-role="biome-banner" aria-live="polite">
          <div class="tlt-biome-rule"><span class="tlt-biome-knot"></span></div>
          <div class="tlt-biome-primary" data-role="biome-primary">Colorless Valley</div>
          <div class="tlt-biome-secondary" data-role="biome-secondary">Бесцветная долина</div>
          <div class="tlt-biome-rule"><span class="tlt-biome-knot"></span></div>
        </div>

        <div class="tlt-hud-tr">
          <div class="tlt-fps-badge" data-role="fps-badge">
            <span data-role="fps-value">60</span>
            <span>FPS</span>
          </div>
          <button type="button" class="tlt-pause-icon-btn" data-action="pause-icon" aria-label="Pause (Esc)" title="Pause (Esc)">
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <rect x="4" y="3" width="3.2" height="12" rx="1.4" fill="currentColor" />
              <rect x="10.8" y="3" width="3.2" height="12" rx="1.4" fill="currentColor" />
            </svg>
          </button>
        </div>

        <div class="tlt-reticle" data-role="reticle" aria-hidden="true"></div>

        <div class="tlt-hud-bc">
          <div class="tlt-toast" data-role="toast" aria-live="polite"></div>
          <div class="tlt-prompt-pill" data-role="prompt-pill">
            <div class="tlt-prompt-key-wrap">
              <svg class="tlt-weave-ring" viewBox="0 0 42 42" aria-hidden="true">
                <circle class="tlt-weave-ring-bg" cx="21" cy="21" r="18" />
                <circle class="tlt-weave-ring-fg" data-role="weave-ring-fg" cx="21" cy="21" r="18" />
              </svg>
              <span class="tlt-prompt-key" data-role="prompt-key">E</span>
            </div>
            <span class="tlt-prompt-text" data-role="prompt-text"></span>
          </div>
          <div class="tlt-pointer-hint" data-role="pointer-hint">
            Click to look around • Esc to pause
          </div>
        </div>
      </section>

      <!-- 4. PAUSE MENU -->
      <div class="tlt-modal-backdrop" data-modal="pause" role="dialog" aria-modal="true" aria-label="Pause Menu">
        <div class="tlt-felt-card tlt-modal tlt-modal-narrow">
          ${CORNER_STITCH_SVG}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Paused</h2>
            <button type="button" class="tlt-close-btn" data-action="resume" aria-label="Resume game">×</button>
          </div>
          <div class="tlt-pause-stack">
            <button type="button" class="tlt-btn tlt-btn-primary tlt-btn-centered" data-action="resume">Resume</button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="open-settings">Settings</button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="open-controls">Controls</button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="ask-restart">New Game</button>
            <div class="tlt-confirm-box" data-role="confirm-reset">
              <p class="tlt-confirm-text">Begin a brand-new journey? Your current saved progress will be cleared.</p>
              <div class="tlt-confirm-actions">
                <button type="button" class="tlt-btn tlt-btn-danger tlt-btn-centered" data-action="confirm-restart">Start Fresh</button>
                <button type="button" class="tlt-btn tlt-btn-centered" data-action="cancel-restart">Cancel</button>
              </div>
            </div>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="main-menu">Return to Main Menu</button>
          </div>
        </div>
      </div>

      <!-- 5. SETTINGS MODAL -->
      <div class="tlt-modal-backdrop" data-modal="settings" role="dialog" aria-modal="true" aria-label="Settings">
        <div class="tlt-felt-card tlt-modal tlt-modal-settings">
          ${CORNER_STITCH_SVG}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Settings</h2>
            <button type="button" class="tlt-close-btn" data-action="close-submodal" aria-label="Close settings">×</button>
          </div>
          <div class="tlt-modal-body">
            <div class="tlt-settings-grid">
              <div class="tlt-settings-group">
                <h3 class="tlt-group-heading">Graphics &amp; Wool Craft</h3>

                <div class="tlt-setting-row is-stacked">
                  <div class="tlt-setting-label-wrap">
                    <span class="tlt-setting-label">Graphics Preset</span>
                    <span class="tlt-setting-desc">Adjusts wool density, shadows, resolution &amp; bloom</span>
                  </div>
                  <div class="tlt-segmented" role="group" aria-label="Graphics Preset">
                    <button type="button" class="tlt-seg-btn" data-preset="low">Low</button>
                    <button type="button" class="tlt-seg-btn" data-preset="medium">Medium</button>
                    <button type="button" class="tlt-seg-btn" data-preset="high">High</button>
                    <button type="button" class="tlt-seg-btn" data-preset="ultra">Ultra</button>
                  </div>
                </div>

                <div class="tlt-setting-row is-stacked">
                  <div class="tlt-setting-label-wrap">
                    <label class="tlt-setting-label" for="tlt-microfiber">Microfiber Density</label>
                    <span class="tlt-setting-desc">Wool sheen halo &amp; grass tuft lushness</span>
                  </div>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-microfiber" class="tlt-slider" type="range" min="0.25" max="1.5" step="0.05" />
                    <span class="tlt-setting-value" data-val="microfiber">100%</span>
                  </div>
                </div>

                <div class="tlt-setting-row is-stacked">
                  <span class="tlt-setting-label">Shadow Quality</span>
                  <div class="tlt-segmented" role="group" aria-label="Shadow Quality">
                    <button type="button" class="tlt-seg-btn" data-shadow="off">Off</button>
                    <button type="button" class="tlt-seg-btn" data-shadow="low">Low</button>
                    <button type="button" class="tlt-seg-btn" data-shadow="medium">Medium</button>
                    <button type="button" class="tlt-seg-btn" data-shadow="high">High</button>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <div class="tlt-setting-label-wrap">
                    <span class="tlt-setting-label">Post-Processing</span>
                    <span class="tlt-setting-desc">Warm bloom &amp; color grading</span>
                  </div>
                  <button type="button" class="tlt-toggle" role="switch" aria-checked="true" data-toggle="postProcessing" aria-label="Post-Processing"></button>
                </div>
              </div>

              <div class="tlt-settings-group">
                <h3 class="tlt-group-heading">Sound &amp; Controls</h3>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-master-vol">Master Volume</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-master-vol" class="tlt-slider" type="range" min="0" max="1" step="0.01" />
                    <span class="tlt-setting-value" data-val="masterVolume">80%</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-music-vol">Music Volume</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-music-vol" class="tlt-slider" type="range" min="0" max="1" step="0.01" />
                    <span class="tlt-setting-value" data-val="musicVolume">70%</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-sfx-vol">Sound Effects</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-sfx-vol" class="tlt-slider" type="range" min="0" max="1" step="0.01" />
                    <span class="tlt-setting-value" data-val="sfxVolume">85%</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <label class="tlt-setting-label" for="tlt-sensitivity">Mouse Sensitivity</label>
                  <div class="tlt-slider-wrap">
                    <input id="tlt-sensitivity" class="tlt-slider" type="range" min="0.25" max="2.5" step="0.05" />
                    <span class="tlt-setting-value" data-val="mouseSensitivity">1.00×</span>
                  </div>
                </div>

                <div class="tlt-setting-row">
                  <div class="tlt-setting-label-wrap">
                    <span class="tlt-setting-label">Show FPS Counter</span>
                    <span class="tlt-setting-desc">Subtle top-right badge</span>
                  </div>
                  <button type="button" class="tlt-toggle" role="switch" aria-checked="false" data-toggle="showFps" aria-label="Show FPS Counter"></button>
                </div>

                <div class="tlt-setting-row">
                  <span class="tlt-setting-label">Display</span>
                  <button type="button" class="tlt-inline-btn" data-action="fullscreen">Enter Fullscreen</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 6A. CONTROLS OVERLAY -->
      <div class="tlt-modal-backdrop" data-modal="controls" role="dialog" aria-modal="true" aria-label="Controls">
        <div class="tlt-felt-card tlt-modal tlt-modal-wide">
          ${CORNER_STITCH_SVG}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Controls</h2>
            <button type="button" class="tlt-close-btn" data-action="close-submodal" aria-label="Close controls">×</button>
          </div>
          <div class="tlt-modal-body">
            <div class="tlt-controls-grid">
              <div class="tlt-control-item">
                <span class="tlt-control-action">Move Stitch</span>
                <span class="tlt-keycap">W A S D</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Look Around</span>
                <span class="tlt-keycap">Mouse</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Jump / Launch Swing</span>
                <span class="tlt-keycap">Space</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Sprint</span>
                <span class="tlt-keycap">Shift</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Stitch / Unravel</span>
                <span class="tlt-keycap">E</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Grapple Thread</span>
                <span class="tlt-keycap">LMB</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Release Grapple</span>
                <span class="tlt-keycap">RMB</span>
              </div>
              <div class="tlt-control-item">
                <span class="tlt-control-action">Pause / Menu</span>
                <span class="tlt-keycap">Esc</span>
              </div>
            </div>
            <p class="tlt-controls-note">
              Touch screens automatically reveal a translucent left thumbstick, swipe-to-look area, and tactile buttons for Jump, Sprint, Stitch, and Grapple.
            </p>
          </div>
        </div>
      </div>

      <!-- 6B. CREDITS OVERLAY -->
      <div class="tlt-modal-backdrop" data-modal="credits" role="dialog" aria-modal="true" aria-label="Credits">
        <div class="tlt-felt-card tlt-modal">
          ${CORNER_STITCH_SVG}
          <div class="tlt-modal-header">
            <h2 class="tlt-modal-title">Credits</h2>
            <button type="button" class="tlt-close-btn" data-action="close-submodal" aria-label="Close credits">×</button>
          </div>
          <div class="tlt-modal-body tlt-credits-content">
            <p class="tlt-credits-lead">
              A quiet love letter to handcrafted worlds — spun from procedural wool shaders, Verlet yarn ribbons, and adaptive acoustic harmonies.
            </p>
            <div class="tlt-credits-list">
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">World &amp; Craft Direction</span>
                <span class="tlt-credit-name">The Last Thread Atelier</span>
              </div>
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">Textile Shaders &amp; Fibers</span>
                <span class="tlt-credit-name">Procedural Three.js WebGL2</span>
              </div>
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">Generative Soundscape</span>
                <span class="tlt-credit-name">Adaptive Web Audio Engine</span>
              </div>
              <div class="tlt-credit-row">
                <span class="tlt-credit-role">Artistic Inspiration</span>
                <span class="tlt-credit-name">Unravel • Yoshi's Woolly World • Journey</span>
              </div>
            </div>
            <p class="tlt-credits-foot">Every thread woven in real time inside your browser.</p>
          </div>
        </div>
      </div>

      <!-- 7. CINEMATIC LETTERBOX & FINALE -->
      <div class="tlt-letterbox-bar top" data-role="letterbox-top" aria-hidden="true"></div>
      <div class="tlt-letterbox-bar bottom" data-role="letterbox-bottom" aria-hidden="true"></div>
      <div class="tlt-finale-caption" data-role="finale-caption" aria-live="polite"></div>

      <section class="tlt-finale-card" data-role="finale-card" aria-label="Finale Title Card">
        <div class="tlt-finale-inner">
          ${CORNER_STITCH_SVG}
          <h1 class="tlt-finale-title">THE LAST THREAD</h1>
          <div class="tlt-finale-divider" aria-hidden="true">
            <span class="tlt-finale-knot"></span>
          </div>
          <p class="tlt-finale-quote">Every world begins with a single thread.</p>
          <div class="tlt-finale-actions">
            <button type="button" class="tlt-btn tlt-btn-primary tlt-btn-centered" data-action="continue-exploring">
              Continue Exploring
            </button>
            <button type="button" class="tlt-btn tlt-btn-centered" data-action="main-menu">
              Main Menu
            </button>
          </div>
        </div>
      </section>

      <!-- 8. TOUCH / MOBILE CONTROLS -->
      <div class="tlt-touch-layer" data-role="touch-layer" aria-label="Touch Controls">
        <div class="tlt-touch-look-zone" data-role="touch-look"></div>
        <div class="tlt-joystick-base" data-role="joystick-base">
          <div class="tlt-joystick-knob" data-role="joystick-knob"></div>
        </div>
        <div class="tlt-touch-buttons">
          <button type="button" class="tlt-touch-btn" data-touch="sprint">Sprint</button>
          <button type="button" class="tlt-touch-btn" data-touch="grapple">Grapple</button>
          <button type="button" class="tlt-touch-btn" data-touch="interact">Stitch</button>
          <button type="button" class="tlt-touch-btn" data-touch="jump">Jump</button>
        </div>
      </div>
    `;

    // Query refs
    const q = <T extends Element>(sel: string) => this.container.querySelector<T>(sel)!;

    this.loadingEl = q('[data-role="loading"]');
    this.loadingFillEl = q('[data-role="loading-fill"]');
    this.loadingStageEl = q('[data-role="loading-stage"]');
    this.loadingPctEl = q('[data-role="loading-pct"]');

    this.menuEl = q('[data-role="menu"]');
    this.menuContinueBtn = q('[data-action="continue"]');
    this.menuPlayBtn = q('[data-action="play"]');
    this.menuPlayLabelEl = q('[data-role="play-label"]');

    this.hudEl = q('[data-role="hud"]');
    this.medallionEl = q('[data-role="medallion"]');
    this.spoolNodes = {
      red: q('[data-spool="red"]'),
      green: q('[data-spool="green"]'),
      blue: q('[data-spool="blue"]'),
      yellow: q('[data-spool="yellow"]'),
    };
    this.skeinPillEl = q('[data-role="skein-pill"]');
    this.skeinCountEl = q('[data-role="skein-count"]');
    this.biomeBannerEl = q('[data-role="biome-banner"]');
    this.biomePrimaryEl = q('[data-role="biome-primary"]');
    this.biomeSecondaryEl = q('[data-role="biome-secondary"]');
    this.fpsBadgeEl = q('[data-role="fps-badge"]');
    this.fpsValueEl = q('[data-role="fps-value"]');
    this.reticleEl = q('[data-role="reticle"]');
    this.promptPillEl = q('[data-role="prompt-pill"]');
    this.promptKeyEl = q('[data-role="prompt-key"]');
    this.promptTextEl = q('[data-role="prompt-text"]');
    this.weaveRingFgEl = q('[data-role="weave-ring-fg"]');
    this.toastEl = q('[data-role="toast"]');
    this.pointerHintEl = q('[data-role="pointer-hint"]');

    this.pauseBackdropEl = q('[data-modal="pause"]');
    this.confirmResetBoxEl = q('[data-role="confirm-reset"]');

    this.settingsBackdropEl = q('[data-modal="settings"]');
    this.presetButtons = {
      low: q('[data-preset="low"]'),
      medium: q('[data-preset="medium"]'),
      high: q('[data-preset="high"]'),
      ultra: q('[data-preset="ultra"]'),
    };
    this.shadowButtons = {
      off: q('[data-shadow="off"]'),
      low: q('[data-shadow="low"]'),
      medium: q('[data-shadow="medium"]'),
      high: q('[data-shadow="high"]'),
    };
    this.microfiberSlider = q('#tlt-microfiber');
    this.microfiberValEl = q('[data-val="microfiber"]');
    this.postProcToggle = q('[data-toggle="postProcessing"]');
    this.masterVolSlider = q('#tlt-master-vol');
    this.masterVolValEl = q('[data-val="masterVolume"]');
    this.musicVolSlider = q('#tlt-music-vol');
    this.musicVolValEl = q('[data-val="musicVolume"]');
    this.sfxVolSlider = q('#tlt-sfx-vol');
    this.sfxVolValEl = q('[data-val="sfxVolume"]');
    this.sensSlider = q('#tlt-sensitivity');
    this.sensValEl = q('[data-val="mouseSensitivity"]');
    this.showFpsToggle = q('[data-toggle="showFps"]');
    this.fullscreenBtn = q('[data-action="fullscreen"]');

    this.controlsBackdropEl = q('[data-modal="controls"]');
    this.creditsBackdropEl = q('[data-modal="credits"]');

    this.letterboxTopEl = q('[data-role="letterbox-top"]');
    this.letterboxBottomEl = q('[data-role="letterbox-bottom"]');
    this.finaleCaptionEl = q('[data-role="finale-caption"]');
    this.finaleCardEl = q('[data-role="finale-card"]');

    this.touchLayerEl = q('[data-role="touch-layer"]');
    this.joystickBaseEl = q('[data-role="joystick-base"]');
    this.joystickKnobEl = q('[data-role="joystick-knob"]');
    this.touchLookZoneEl = q('[data-role="touch-look"]');

    this.wireActions();
    this.wireTouchControls();
  }

  private wireActions(): void {
    // Menu actions
    this.menuContinueBtn.addEventListener('click', () => this.callbacks.onContinue());
    this.menuPlayBtn.addEventListener('click', () => this.callbacks.onPlay());

    // Open sub-modals (shared by main menu & pause menu)
    this.container.querySelectorAll('[data-action="open-settings"]').forEach((el) => {
      el.addEventListener('click', () => this.setSubModal('settings'));
    });
    this.container.querySelectorAll('[data-action="open-controls"]').forEach((el) => {
      el.addEventListener('click', () => this.setSubModal('controls'));
    });
    this.container.querySelectorAll('[data-action="open-credits"]').forEach((el) => {
      el.addEventListener('click', () => this.setSubModal('credits'));
    });
    this.container.querySelectorAll('[data-action="close-submodal"]').forEach((el) => {
      el.addEventListener('click', () => this.setSubModal('none'));
    });

    // Click backdrop outside modal card to close sub-modals
    [this.settingsBackdropEl, this.controlsBackdropEl, this.creditsBackdropEl].forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) this.setSubModal('none');
      });
    });

    // Pause icon button
    this.container.querySelector('[data-action="pause-icon"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.callbacks.onPauseRequest) {
        this.callbacks.onPauseRequest();
      } else {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      }
    });

    // Pause menu buttons
    this.container.querySelectorAll('[data-action="resume"]').forEach((el) => {
      el.addEventListener('click', () => this.callbacks.onResume());
    });
    this.container.querySelector('[data-action="ask-restart"]')?.addEventListener('click', () => {
      this.confirmResetBoxEl.classList.toggle('is-open');
    });
    this.container.querySelector('[data-action="cancel-restart"]')?.addEventListener('click', () => {
      this.confirmResetBoxEl.classList.remove('is-open');
    });
    this.container.querySelector('[data-action="confirm-restart"]')?.addEventListener('click', () => {
      this.confirmResetBoxEl.classList.remove('is-open');
      this.callbacks.onRestart();
    });
    this.container.querySelectorAll('[data-action="main-menu"]').forEach((el) => {
      el.addEventListener('click', () => {
        this.confirmResetBoxEl.classList.remove('is-open');
        this.setSubModal('none');
        this.callbacks.onMainMenu();
      });
    });

    // Finale Continue Exploring
    this.container.querySelector('[data-action="continue-exploring"]')?.addEventListener('click', () => {
      if (this.callbacks.onContinueExploring) {
        this.callbacks.onContinueExploring();
      } else {
        this.callbacks.onResume();
      }
    });

    // Settings Controls
    (['low', 'medium', 'high', 'ultra'] as GraphicsPreset[]).forEach((preset) => {
      this.presetButtons[preset].addEventListener('click', () => this.applyPreset(preset));
    });

    (['off', 'low', 'medium', 'high'] as ShadowQuality[]).forEach((q) => {
      this.shadowButtons[q].addEventListener('click', () => {
        this.settings.shadowQuality = q;
        this.emitSettingsChange();
      });
    });

    this.microfiberSlider.addEventListener('input', () => {
      this.settings.microfiberDensity = parseFloat(this.microfiberSlider.value);
      this.emitSettingsChange();
    });

    this.postProcToggle.addEventListener('click', () => {
      this.settings.postProcessing = !this.settings.postProcessing;
      this.emitSettingsChange();
    });

    this.masterVolSlider.addEventListener('input', () => {
      this.settings.masterVolume = parseFloat(this.masterVolSlider.value);
      this.emitSettingsChange();
    });

    this.musicVolSlider.addEventListener('input', () => {
      this.settings.musicVolume = parseFloat(this.musicVolSlider.value);
      this.emitSettingsChange();
    });

    this.sfxVolSlider.addEventListener('input', () => {
      this.settings.sfxVolume = parseFloat(this.sfxVolSlider.value);
      this.emitSettingsChange();
    });

    this.sensSlider.addEventListener('input', () => {
      this.settings.mouseSensitivity = parseFloat(this.sensSlider.value);
      this.emitSettingsChange();
    });

    this.showFpsToggle.addEventListener('click', () => {
      this.settings.showFps = !this.settings.showFps;
      this.emitSettingsChange();
    });

    this.fullscreenBtn.addEventListener('click', () => {
      void this.toggleFullscreen();
    });
  }
}
