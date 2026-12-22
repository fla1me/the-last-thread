import * as THREE from 'three';
import {
  BIOME_TITLES,
  COLOR_CHANNELS,
  ColorChannel,
  ColorWaveState,
  DebugAPI,
  GameMode,
  GameSettings,
  GraphicsPreset,
  HUDState,
  PRESET_CONFIGS,
  TouchInputState,
  createInitialColorWaveState,
} from './types';
import { Engine } from './engine/Engine';
import { SaveSystem } from './engine/SaveSystem';
import { bakeTextileTextures } from './materials/TextileTextures';
import { updateTextileUniforms } from './materials/TextileMaterials';
import {
  syncAtmosphericFogUniforms,
  syncYarnShaderFog,
  syncYarnShaderSun,
} from './materials/YarnShaders';
import { buildWorld, BuiltWorld } from './world/WorldBuilder';
import { StitchModel } from './character/StitchModel';
import { ThirdPersonCamera } from './character/ThirdPersonCamera';
import { PlayerController } from './character/PlayerController';
import { AudioEngine } from './audio/AudioEngine';
import { MechanicsManager } from './gameplay/MechanicsManager';
import { FinaleDirector } from './gameplay/FinaleDirector';
import { UIManager } from './ui/UIManager';

const _playerPos = new THREE.Vector3();
const _playerVel = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

class TheLastThreadApp {
  private readonly engine: Engine;
  private readonly saveSystem: SaveSystem;
  private readonly audio: AudioEngine;
  private readonly ui: UIManager;

  private settings: GameSettings;
  private colorWaveState: ColorWaveState = createInitialColorWaveState();

  private world!: BuiltWorld;
  private stitchModel!: StitchModel;
  private cameraCtrl!: ThirdPersonCamera;
  private player!: PlayerController;
  private mechanics!: MechanicsManager;
  private finale!: FinaleDirector;

  private mode: GameMode = 'loading';
  private loadingProgress = 0;
  private loadingStage = 'Preparing wool threads...';
  private playtimeSec = 0;
  private autoSaveTimer = 0;
  private elapsed = 0;
  private lastTimestamp = 0;
  private rafId = 0;
  private ready = false;
  private disposed = false;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
    const uiRoot = document.getElementById('ui-root') as HTMLElement | null;
    if (!canvas || !uiRoot) {
      throw new Error('Missing #game-canvas or #ui-root mount elements in index.html');
    }

    this.saveSystem = new SaveSystem();
    this.settings = this.saveSystem.loadSettings();

    this.engine = new Engine(canvas);
    this.engine.applySettings(this.settings);

    this.audio = new AudioEngine(this.settings);

    this.ui = new UIManager(uiRoot, this.settings, this.saveSystem.hasSave(), {
      onPlay: () => this.startNewGame(),
      onContinue: () => this.continueSavedGame(),
      onResume: () => this.resumeGame(),
      onRestart: () => this.startNewGame(),
      onMainMenu: () => this.returnToMainMenu(),
      onSettingsChange: (next) => this.applySettings(next),
      onTouchInput: (input) => this.handleTouchInput(input),
      onContinueExploring: () => this.continueAfterFinale(),
      onPauseRequest: () => this.pauseGame(),
    });

    this.pushLoadingHUD(0.03, 'Warming studio loom...');
    window.addEventListener('keydown', this.handleGlobalKeyDown);
    canvas.addEventListener('click', this.handleCanvasClick);

    void this.boot();
  }

  private async boot(): Promise<void> {
    try {
      await nextFrame();

      const textures = await bakeTextileTextures(
        (progress, stage) => {
          this.pushLoadingHUD(0.05 + progress * 0.72, stage);
        },
        { maxAnisotropy: this.engine.getMaxAnisotropy() }
      );

      this.pushLoadingHUD(0.82, 'Weaving 320m textile world...');
      await nextFrame();
      this.world = buildWorld(this.engine.scene, textures);

      // Avoid double sky-dome draw: Lighting owns the camera-centered SunsetSkyDome
      const duplicateSky = this.world.root.getObjectByName('SunsetSkyDome');
      if (duplicateSky) {
        duplicateSky.visible = false;
      }

      // Align ColorWaveState origins with actual world shrines
      for (const s of this.world.stitchables) {
        if (s.colorChannel) {
          this.colorWaveState.origins[s.colorChannel].copy(s.position);
        }
      }

      this.pushLoadingHUD(0.90, 'Knitting Stitch & yarn physics...');
      await nextFrame();

      this.stitchModel = new StitchModel(textures, this.engine.scene);
      this.engine.scene.add(this.stitchModel.root);

      this.cameraCtrl = new ThirdPersonCamera(this.engine.camera, this.engine.canvas);
      this.cameraCtrl.setSensitivity(this.settings.mouseSensitivity);
      this.cameraCtrl.setEnabled(false);

      this.player = new PlayerController(
        this.stitchModel,
        this.cameraCtrl,
        this.engine.scene,
        textures,
        {
          onFootstep: (surface, isRun) => this.audio.playFootstep(surface, isRun),
          onJump: () => this.audio.playJump(),
          onLand: (impactSpeed) => this.audio.playLand(impactSpeed),
          onGrappleLatch: () => this.audio.playGrappleLatch(),
          onGrappleRelease: () => this.audio.playGrappleRelease(),
          onInteractPress: () => {
            if (this.mode === 'playing') {
              this.mechanics.handleInteractPress();
            }
          },
          onPrimaryAction: () => {
            if (this.mode !== 'playing') return false;
            return this.mechanics.handlePrimaryAction();
          },
        }
      );

      const sp = this.world.spawnPosition;
      // Stitch local +Z is face-forward, so yaw = Math.PI faces North (-Z) toward the gorge & Great Tree
      this.player.teleport(sp.x, sp.y, sp.z, Math.PI);
      this.player.setControlEnabled(false);

      this.pushLoadingHUD(0.96, 'Tuning yarn acoustics & stories...');
      await nextFrame();

      this.audio.setWaterfallPosition(this.world.waterfallPosition);

      this.mechanics = new MechanicsManager(
        this.engine.scene,
        this.world,
        this.player,
        this.stitchModel,
        this.cameraCtrl,
        this.audio,
        this.colorWaveState,
        {
          onSaveRequested: () => this.persistSave(),
          onToast: (msg) => this.ui.showToast(msg, 3200),
          onColorRestored: (_channel) => {
            this.persistSave();
          },
          onFinaleTriggered: () => this.startFinale(),
          onCutsceneDof: (strength) => this.engine.setCutsceneDof(strength),
        }
      );

      this.finale = new FinaleDirector(
        this.engine.scene,
        this.world,
        this.player,
        this.stitchModel,
        this.cameraCtrl,
        this.audio,
        this.colorWaveState,
        {
          onCutsceneDof: (strength) => this.engine.setCutsceneDof(strength),
          onComplete: () => {
            this.persistSave();
          },
        }
      );

      // Sync sun, height-based valley mist & directional Mie aerial perspective initially
      syncYarnShaderSun(
        this.engine.lighting.getSunDirection(),
        this.engine.lighting.sunLight.color
      );
      syncYarnShaderFog(this.engine.lighting.fog);
      syncAtmosphericFogUniforms({
        fogColor: this.engine.lighting.getFogColor(),
        sunFogColor: this.engine.lighting.getSunFogColor(),
        mistColor: '#dde3ee',
        mistHeight: this.engine.lighting.getMistHeight(),
        mistDensity: 0.78,
        aerialDensity: this.engine.lighting.fog.density,
      });
      updateTextileUniforms(
        0.016,
        this.colorWaveState,
        this.settings.microfiberDensity,
        this.world.spawnPosition
      );

      // Scenic menu diorama camera framing Stitch on right third gazing across gorge toward Great Tree
      this.cameraCtrl.setMenuMode(true, sp.clone(), this.world.greatTreePosition.clone());
      this.engine.setCutsceneDof(0.24, 0.56, 0.50);

      this.pushLoadingHUD(1.0, 'Ready');
      await nextFrame();

      this.ready = true;
      this.mode = 'menu';
      this.exposeDebugAPI();

      // Render one immediate frame and start loop
      this.lastTimestamp = performance.now();
      this.updateFrame(0.016);
      this.rafId = requestAnimationFrame(this.loop);
    } catch (err) {
      console.error('THE LAST THREAD boot failed:', err);
      this.pushLoadingHUD(0, 'Failed to initialize WebGL2 textile engine.');
    }
  }

  private pushLoadingHUD(progress: number, stage: string): void {
    this.loadingProgress = THREE.MathUtils.clamp(progress, 0, 1);
    this.loadingStage = stage;
    this.ui.updateHUD({
      mode: 'loading',
      biome: 'valley',
      biomeTitle: BIOME_TITLES.valley.display,
      promptText: '',
      promptKey: '',
      unlockedColors: { ...this.colorWaveState.unlocked },
      skeinsCollected: 0,
      skeinsTotal: 12,
      fps: this.engine.getFps(),
      isStitching: false,
      stitchProgress: 0,
      grappleAvailable: false,
      isSwinging: false,
      canUnravel: false,
      loadingProgress: this.loadingProgress,
      loadingStage: this.loadingStage,
      finaleCaption: '',
      hasSave: this.saveSystem.hasSave(),
    });
  }

  private applySettings(next: GameSettings): void {
    this.settings = { ...next };
    this.saveSystem.saveSettings(this.settings);
    this.engine.applySettings(this.settings);
    this.audio.applySettings(this.settings);
    this.ui.setSettings(this.settings);
    if (this.cameraCtrl) {
      this.cameraCtrl.setSensitivity(this.settings.mouseSensitivity);
    }
  }

  private handleTouchInput(input: TouchInputState): void {
    if (!this.ready || this.mode !== 'playing') return;
    this.player.setTouchInput(input);
    if (input.lookDeltaX !== 0 || input.lookDeltaY !== 0) {
      this.cameraCtrl.applyLookDelta(input.lookDeltaX, input.lookDeltaY);
    }
    if (input.interact) {
      this.mechanics.handleInteractPress();
    }
    if (input.grapple) {
      if (this.player.isSwinging()) {
        this.player.releaseGrapple(true);
      } else {
        this.player.tryGrapple();
      }
    }
  }

  private startNewGame(): void {
    if (!this.ready) return;
    this.audio.unlock();
    this.audio.playUiClick();

    this.finale.stop(true);
    this.mechanics.resetAll();
    this.saveSystem.clearSave();
    this.ui.setHasSave(false);
    this.playtimeSec = 0;
    this.autoSaveTimer = 0;

    const sp = this.world.spawnPosition;
    this.player.teleport(sp.x, sp.y, sp.z, Math.PI);
    this.cameraCtrl.setMenuMode(false);
    this.cameraCtrl.releaseCinematic(0);
    this.cameraCtrl.setAngles(0, 0.26);
    this.cameraCtrl.snapToTarget(this.player.getPosition(_playerPos));
    this.cameraCtrl.setEnabled(true);
    this.player.setControlEnabled(true);
    this.engine.setCutsceneDof(0);

    this.mode = 'playing';
  }

  private continueSavedGame(): void {
    if (!this.ready) return;
    const saved = this.saveSystem.loadSave();
    if (!saved) {
      this.startNewGame();
      return;
    }

    this.audio.unlock();
    this.audio.playUiClick();

    this.finale.stop(true);
    this.mechanics.resetAll();
    this.mechanics.applySaveData(saved);
    this.playtimeSec = saved.playtimeSec;
    this.autoSaveTimer = 0;

    const [px, py, pz] = saved.playerPos;
    const safeY = Math.max(py, this.world.terrain.getHeightAt(px, pz) + 0.15);
    this.player.teleport(px, safeY, pz, 0);

    this.cameraCtrl.setMenuMode(false);
    this.cameraCtrl.releaseCinematic(0);
    this.cameraCtrl.setAngles(0, 0.26);
    this.cameraCtrl.snapToTarget(this.player.getPosition(_playerPos));
    this.cameraCtrl.setEnabled(true);
    this.player.setControlEnabled(true);
    this.engine.setCutsceneDof(0);

    this.mode = 'playing';
    this.ui.showToast('Journey resumed', 2200);
  }

  private pauseGame(): void {
    if (!this.ready) return;
    if (this.mode !== 'playing' && this.mode !== 'cutscene') return;
    this.audio.playUiClick();
    this.mode = 'paused';
    this.player.setControlEnabled(false);
    this.cameraCtrl.setEnabled(false);
    this.cameraCtrl.exitPointerLock();
    this.persistSave();
  }

  private resumeGame(): void {
    if (!this.ready || this.mode !== 'paused') return;
    this.audio.unlock();
    this.audio.playUiClick();
    this.mode = this.mechanics.isCutsceneActive() ? 'cutscene' : 'playing';
    this.player.setControlEnabled(this.mode === 'playing');
    this.cameraCtrl.setEnabled(true);
  }

  private returnToMainMenu(): void {
    if (!this.ready) return;
    this.audio.playUiClick();
    if (this.mode === 'playing' || this.mode === 'paused') {
      this.persistSave();
    }
    this.finale.stop(true);
    this.mechanics.cancelActiveWeaving();
    this.engine.setCutsceneDof(0);
    this.player.setControlEnabled(false);
    this.cameraCtrl.setEnabled(false);
    this.cameraCtrl.exitPointerLock();
    this.cameraCtrl.releaseCinematic(0);

    const sp = this.world.spawnPosition;
    this.player.teleport(sp.x, sp.y, sp.z, Math.PI);
    this.cameraCtrl.setMenuMode(true, sp.clone(), this.world.greatTreePosition.clone());
    this.engine.setCutsceneDof(0.24, 0.56, 0.50);
    this.ui.setHasSave(this.saveSystem.hasSave());
    this.mode = 'menu';
  }

  private startFinale(): void {
    if (!this.ready || this.mode === 'finale') return;
    this.audio.unlock();
    this.cameraCtrl.exitPointerLock();
    this.cameraCtrl.setMenuMode(false);
    this.cameraCtrl.setEnabled(false);
    this.player.setControlEnabled(false);
    this.mode = 'finale';
    this.finale.start();
  }

  private continueAfterFinale(): void {
    if (!this.ready) return;
    this.audio.playUiClick();
    this.finale.stop(true);
    this.engine.setCutsceneDof(0);

    const altar = this.world.finaleAltarPosition;
    this.player.teleport(altar.x, altar.y + 0.15, altar.z + 5, 0);
    this.cameraCtrl.releaseCinematic(0);
    this.cameraCtrl.setAngles(0, 0.28);
    this.cameraCtrl.snapToTarget(this.player.getPosition(_playerPos));
    this.cameraCtrl.setEnabled(true);
    this.player.setControlEnabled(true);
    this.mode = 'playing';
    this.ui.showToast('The world glows in full color', 3000);
  }

  private persistSave(): void {
    if (!this.ready) return;
    this.player.getPosition(_playerPos);
    const data = this.mechanics.createSaveData(_playerPos, this.playtimeSec);
    this.saveSystem.saveGame(data);
    this.ui.setHasSave(true);
  }

  private readonly handleGlobalKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Escape') {
      if (this.ui.isSubModalOpen()) {
        this.ui.closeSettings();
        return;
      }
      if (this.mode === 'playing') {
        e.preventDefault();
        this.pauseGame();
      } else if (this.mode === 'paused') {
        e.preventDefault();
        this.resumeGame();
      }
    }
  };

  private readonly handleCanvasClick = (): void => {
    this.audio.unlock();
    if (this.mode === 'playing' && !this.ui.isSubModalOpen()) {
      this.cameraCtrl.requestPointerLock();
    }
  };

  private readonly loop = (now: number): void => {
    if (this.disposed) return;
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const dt = THREE.MathUtils.clamp(rawDt, 0.001, 0.066);

    this.updateFrame(dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateFrame(dt: number): void {
    this.engine.recordFrameDelta(dt);

    const isPaused = this.mode === 'paused';
    const simDt = isPaused ? 0 : dt;
    this.elapsed += simDt;

    if (this.mode === 'playing') {
      this.playtimeSec += simDt;
      this.autoSaveTimer += simDt;
      if (this.autoSaveTimer >= 25) {
        this.autoSaveTimer = 0;
        this.persistSave();
      }
    }

    // 1. Update Finale or Gameplay Mechanics & Player
    if (this.mode === 'finale') {
      this.finale.update(simDt);
      this.player.getPosition(_playerPos);
      this.player.getVelocity(_playerVel);
    } else {
      const gameplayActive = this.mode === 'playing';
      if (!isPaused) {
        this.mechanics.update(simDt, gameplayActive);

        // Switch seamlessly between playing and color-wave cutscene
        if (this.mode === 'playing' && this.mechanics.isCutsceneActive()) {
          this.mode = 'cutscene';
          this.player.setControlEnabled(false);
        } else if (this.mode === 'cutscene' && !this.mechanics.isCutsceneActive()) {
          this.mode = 'playing';
          this.player.setControlEnabled(true);
        }

        if (this.mode === 'playing' || this.mode === 'cutscene' || this.mode === 'menu') {
          this.player.update(
            simDt,
            this.world.terrain,
            this.world.colliders,
            this.world.grapplePoints
          );
        }
      }

      this.player.getPosition(_playerPos);
      this.player.getVelocity(_playerVel);

      if (!isPaused) {
        this.cameraCtrl.update(
          simDt,
          _playerPos,
          _playerVel,
          this.world.terrain,
          this.world.colliders,
          {
            isRunning: this.player.isRunning(),
            isSwinging: this.player.isSwinging(),
            isStitching: this.mechanics.getInteractionState().isStitching,
          }
        );
      }
    }

    // 2. Update Textile Shaders, Lighting, World & Audio
    const biome = this.world.terrain.getBiomeAt(_playerPos.x, _playerPos.z);

    updateTextileUniforms(
      simDt,
      this.colorWaveState,
      this.settings.microfiberDensity,
      _playerPos
    );

    const shadowFocus =
      this.mode === 'finale' || this.mode === 'menu'
        ? this.engine.camera.position
        : _playerPos;

    this.engine.lighting.update(
      simDt,
      shadowFocus,
      this.engine.camera.position,
      this.colorWaveState,
      this.elapsed
    );

    syncYarnShaderSun(
      this.engine.lighting.getSunDirection(),
      this.engine.lighting.sunLight.color
    );
    syncYarnShaderFog(this.engine.lighting.fog);
    syncAtmosphericFogUniforms({
      fogColor: this.engine.lighting.getFogColor(),
      sunFogColor: this.engine.lighting.getSunFogColor(),
      mistHeight: this.engine.lighting.getMistHeight(),
      aerialDensity: this.engine.lighting.fog.density,
    });

    if (!isPaused) {
      this.world.update(
        simDt,
        this.elapsed,
        _playerPos,
        this.colorWaveState,
        this.settings.graphicsPreset,
        this.settings.microfiberDensity
      );
    }

    this.engine.camera.getWorldDirection(_camForward);
    this.audio.update(dt, _playerPos, _camForward, biome, isPaused);

    // 3. Render Frame
    this.engine.render();

    // 4. Push Cached HUD State
    const interaction = this.mechanics.getInteractionState();
    const grappleTarget = this.player.getAvailableGrapplePoint();
    const isSwinging = this.player.isSwinging();

    let promptKey = interaction.promptKey;
    let promptText = interaction.promptText;
    if (!promptText && this.mode === 'playing') {
      if (isSwinging) {
        promptKey = 'SPACE / RMB';
        promptText = 'Launch or Release Thread';
      } else if (grappleTarget) {
        promptKey = 'LMB';
        promptText = grappleTarget.label
          ? `Grapple ${grappleTarget.label}`
          : 'Grapple Yarn Button';
      }
    }

    const hudState: HUDState = {
      mode: this.mode,
      biome,
      biomeTitle: BIOME_TITLES[biome].display,
      promptText,
      promptKey,
      unlockedColors: { ...this.colorWaveState.unlocked },
      skeinsCollected: interaction.skeinsCollected,
      skeinsTotal: interaction.skeinsTotal,
      fps: this.engine.getFps(),
      isStitching: interaction.isStitching,
      stitchProgress: interaction.stitchProgress,
      grappleAvailable: grappleTarget !== null,
      isSwinging,
      canUnravel: interaction.canUnravel,
      loadingProgress: 1,
      loadingStage: 'Ready',
      finaleCaption: this.mode === 'finale' ? this.finale.getCaption() : '',
      finaleEnded: this.mode === 'finale' && this.finale.isEnded(),
      hasSave: this.saveSystem.hasSave(),
    };
    this.ui.updateHUD(hudState);
  }

  private exposeDebugAPI(): void {
    const api: DebugAPI = {
      getState: () => {
        this.player.getPosition(_playerPos);
        const biome = this.world.terrain.getBiomeAt(_playerPos.x, _playerPos.z);
        return {
          mode: this.mode,
          biome,
          playerPos: [
            Number(_playerPos.x.toFixed(2)),
            Number(_playerPos.y.toFixed(2)),
            Number(_playerPos.z.toFixed(2)),
          ],
          unlockedColors: { ...this.colorWaveState.unlocked },
          restoredIds: this.world.stitchables.filter((s) => s.restored).map((s) => s.id),
          unraveledIds: this.world.unravelPuzzles.filter((u) => u.unraveled).map((u) => u.id),
          collectedIds: this.world.skeins.filter((k) => k.collected).map((k) => k.id),
          skeinsCollected: this.world.skeins.filter((k) => k.collected).length,
          skeinsTotal: this.world.skeins.length,
          preset: this.settings.graphicsPreset,
          fps: this.engine.getFps(),
          stitchables: this.world.stitchables.map((s) => ({
            id: s.id,
            label: s.label,
            restored: s.restored,
            pos: [
              Number(s.position.x.toFixed(2)),
              Number(s.position.y.toFixed(2)),
              Number(s.position.z.toFixed(2)),
            ],
          })),
          grapplePoints: this.world.grapplePoints.map((g) => ({
            id: g.id,
            pos: [
              Number(g.position.x.toFixed(2)),
              Number(g.position.y.toFixed(2)),
              Number(g.position.z.toFixed(2)),
            ],
          })),
          unravelPuzzles: this.world.unravelPuzzles.map((u) => ({
            id: u.id,
            unraveled: u.unraveled,
            pos: [
              Number(u.position.x.toFixed(2)),
              Number(u.position.y.toFixed(2)),
              Number(u.position.z.toFixed(2)),
            ],
          })),
        };
      },

      setPreset: (preset: GraphicsPreset) => {
        const cfg = PRESET_CONFIGS[preset];
        if (!cfg) return;
        this.applySettings({
          ...this.settings,
          graphicsPreset: preset,
          shadowQuality: cfg.shadowQuality,
          postProcessing: cfg.postProcessing,
          microfiberDensity: cfg.microfiberDensity,
        });
      },

      setSettings: (partial: Partial<GameSettings>) => {
        this.applySettings({ ...this.settings, ...partial });
      },

      teleport: (x: number, y: number, z: number) => {
        const groundY = this.world.terrain.getHeightAt(x, z);
        const targetY = Number.isFinite(y) ? Math.max(y, groundY + 0.05) : groundY + 0.2;
        this.cameraCtrl.releaseCinematic(0);
        this.player.teleport(x, targetY, z);
        this.cameraCtrl.snapToTarget(this.player.getPosition(_playerPos));
      },

      lookAt: (x: number, y: number, z: number) => {
        this.cameraCtrl.releaseCinematic(0);
        this.cameraCtrl.lookAtWorldPoint(_tmpVec.set(x, y, z));
        this.cameraCtrl.snapToTarget(this.player.getPosition(_playerPos));
      },

      setCameraPose: (pos: [number, number, number], target: [number, number, number]) => {
        this.cameraCtrl.setMenuMode(false);
        this.cameraCtrl.setCameraPose(
          _tmpVec.set(pos[0], pos[1], pos[2]),
          _tmpVec2.set(target[0], target[1], target[2])
        );
      },

      releaseCamera: () => {
        this.cameraCtrl.releaseCinematic(0);
        this.cameraCtrl.snapToTarget(this.player.getPosition(_playerPos));
      },

      unlockColor: (channel: ColorChannel) => {
        if (!COLOR_CHANNELS.includes(channel)) return;
        this.mechanics.unlockColor(channel, false, true);
      },

      unlockAllColors: () => {
        this.mechanics.unlockAllColors(true);
      },

      stitchNearest: () => this.mechanics.stitchNearest(),

      stitchById: (id: string, instant = true) => this.mechanics.stitchById(id, instant),

      unravelById: (id: string, instant = true) => this.mechanics.unravelById(id, instant),

      triggerFinale: () => {
        this.mechanics.unlockAllColors(true);
        this.startFinale();
      },

      setFinaleTime: (sec: number) => {
        if (this.mode !== 'finale') {
          this.mechanics.unlockAllColors(true);
          this.startFinale();
        }
        this.finale.setTime(sec);
      },

      startGame: (continueSave = false) => {
        if (continueSave && this.saveSystem.hasSave()) {
          this.continueSavedGame();
        } else {
          this.startNewGame();
        }
      },

      openSettings: () => {
        this.ui.openSettings();
      },

      closeSettings: () => {
        this.ui.closeSettings();
      },

      getFps: () => this.engine.getFps(),
    };

    window.__TLT__ = api;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleGlobalKeyDown);
    this.engine.canvas.removeEventListener('click', this.handleCanvasClick);
    this.finale?.dispose();
    this.mechanics?.dispose();
    this.player?.dispose();
    this.stitchModel?.dispose();
    this.cameraCtrl?.dispose();
    this.audio.dispose();
    this.ui.dispose();
    this.engine.dispose();
  }
}

new TheLastThreadApp();
