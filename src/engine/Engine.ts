import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GameSettings, PRESET_CONFIGS } from '../types';
import { Lighting } from './Lighting';

const CINEMATIC_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uVignetteStrength: { value: 0.28 },
    uWarmth: { value: 0.0 },
    uDofStrength: { value: 0.0 },
    uDofFocusRadius: { value: 0.34 },
    uDofFocusCenter: { value: new THREE.Vector2(0.54, 0.52) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uVignetteStrength;
    uniform float uWarmth;
    uniform float uDofStrength;
    uniform float uDofFocusRadius;
    uniform vec2 uDofFocusCenter;

    varying vec2 vUv;

    void main() {
      vec4 baseSample = texture2D(tDiffuse, vUv);
      vec3 col = baseSample.rgb;

      // Miniature diorama / cutscene soft radial Depth-of-Field bokeh
      if (uDofStrength > 0.005) {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 delta = (vUv - uDofFocusCenter) * vec2(aspect * 0.72, 1.0);
        float dist = length(delta);
        float blurMask = smoothstep(uDofFocusRadius, uDofFocusRadius + 0.44, dist) * uDofStrength;
        if (blurMask > 0.005) {
          vec2 texel = (1.0 / max(uResolution, vec2(1.0))) * (1.8 + blurMask * 6.5);
          vec3 acc = col * 0.20;
          // Ring 1 (8 taps)
          acc += texture2D(tDiffuse, vUv + vec2( texel.x,  0.0)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2(-texel.x,  0.0)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0,  texel.y)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0, -texel.y)).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( texel.x,  texel.y) * 0.707).rgb * 0.075;
          acc += texture2D(tDiffuse, vUv + vec2(-texel.x,  texel.y) * 0.707).rgb * 0.075;
          acc += texture2D(tDiffuse, vUv + vec2( texel.x, -texel.y) * 0.707).rgb * 0.075;
          acc += texture2D(tDiffuse, vUv + vec2(-texel.x, -texel.y) * 0.707).rgb * 0.075;
          // Ring 2 (4 wider taps for creamy stop-motion bokeh)
          vec2 t2 = texel * 1.85;
          acc += texture2D(tDiffuse, vUv + vec2( t2.x,  t2.y) * 0.707).rgb * 0.04;
          acc += texture2D(tDiffuse, vUv + vec2(-t2.x,  t2.y) * 0.707).rgb * 0.04;
          acc += texture2D(tDiffuse, vUv + vec2( t2.x, -t2.y) * 0.707).rgb * 0.04;
          acc += texture2D(tDiffuse, vUv + vec2(-t2.x, -t2.y) * 0.707).rgb * 0.04;
          col = mix(col, acc, clamp(blurMask, 0.0, 0.90));
        }
      }

      col = max(col, vec3(0.0));

      // Golden-hour stop-motion split-toning: cool slate-teal shadows + warm apricot highlights
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float shadowMask = 1.0 - smoothstep(0.05, 0.42, luma);
      float highMask = smoothstep(0.45, 0.95, luma);

      vec3 shadowTone = mix(vec3(0.95, 0.985, 1.04), vec3(0.92, 0.98, 1.05), uWarmth);
      vec3 highlightTone = mix(vec3(1.04, 1.00, 0.94), vec3(1.07, 1.01, 0.92), uWarmth);
      col *= mix(vec3(1.0), shadowTone, shadowMask * 0.55);
      col *= mix(vec3(1.0), highlightTone, highMask * 0.60);

      // Gentle sculptural contrast S-curve for deep crochet crevices
      vec3 curved = col * col * (3.0 - 2.0 * clamp(col, 0.0, 1.0));
      col = mix(col, curved, 0.16);

      // Tasteful saturation boost (lush yarn warmth without neon clipping)
      float postLuma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float sat = mix(1.05, 1.13, uWarmth);
      col = mix(vec3(postLuma), col, sat);

      // Soft warm-charcoal diorama vignette
      vec2 vPos = vUv - 0.5;
      float vig = 1.0 - dot(vPos, vPos) * (1.28 * uVignetteStrength);
      col *= clamp(vig, 0.58, 1.0);

      gl_FragColor = vec4(col, baseSample.a);
    }
  `,
};

export class Engine {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly lighting: Lighting;

  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly gradePass: ShaderPass;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private postProcessingEnabled = true;
  private pixelRatioCap = 2.0;

  // Rolling FPS tracker
  private fpsSamples: number[] = [];
  private currentFps = 60;
  private targetDof = 0;
  private currentDof = 0;
  private targetFocusCenter = new THREE.Vector2(0.54, 0.52);

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(window.innerWidth, 1);
    const height = Math.max(window.innerHeight, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelRatioCap));
    this.renderer.setSize(width, height, false);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(54, width / height, 0.12, 620);
    this.camera.position.set(0, 14, 114);

    // Rich golden-hour sunset PMREM environment (warm apricot sky + cool teal shadow bounce)
    this.buildGoldenHourEnvironment();

    // Lighting & Sunset Sky
    this.lighting = new Lighting(this.scene);

    // Post-processing pipeline
    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.pixelRatioCap));
    this.composer.setSize(width, height);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.28, // golden sunset halation on sun, fuzz rim highlights, shrines, Great Tree crown
      0.52,
      0.90
    );
    this.composer.addPass(this.bloomPass);

    this.gradePass = new ShaderPass(CINEMATIC_GRADE_SHADER);
    this.gradePass.uniforms.uResolution.value.set(width, height);
    this.composer.addPass(this.gradePass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);

    window.addEventListener('resize', this.handleResize);
  }

  private buildGoldenHourEnvironment(): void {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#6f859d');

    // Upper dusk-blue sky dome
    const skyPanelMat = new THREE.MeshBasicMaterial({ color: '#6b88a8', side: THREE.BackSide });
    const skySphere = new THREE.Mesh(new THREE.SphereGeometry(22, 20, 14), skyPanelMat);
    envScene.add(skySphere);

    // Warm apricot-gold horizon ring
    const horizonMat = new THREE.MeshBasicMaterial({ color: '#f0b175', side: THREE.BackSide });
    const horizonBand = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 9, 24, 1, true),
      horizonMat
    );
    horizonBand.position.y = 1.5;
    envScene.add(horizonBand);

    // Glowing low golden sun disc behind-right of the Great Tree (+X, low +Y, -Z)
    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.35, 1.35) })
    );
    sunDisc.position.set(5.8, 4.8, -16.5);
    sunDisc.lookAt(0, 0, 0);
    envScene.add(sunDisc);

    // Cool forest-slate ground bounce (keeps shadowed wool plush and painterly!)
    const bounceFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 42),
      new THREE.MeshBasicMaterial({ color: '#455966' })
    );
    bounceFloor.rotation.x = -Math.PI / 2;
    bounceFloor.position.y = -7;
    envScene.add(bounceFloor);

    // Warm golden front-bounce panel so Stitch's glossy button eyes get a soft warm catchlight
    const frontBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 8),
      new THREE.MeshBasicMaterial({ color: '#d8a67c' })
    );
    frontBounce.position.set(4, 3, 14);
    frontBounce.lookAt(0, 0, 0);
    envScene.add(frontBounce);

    this.envRenderTarget = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.44;

    skySphere.geometry.dispose();
    skyPanelMat.dispose();
    horizonBand.geometry.dispose();
    horizonMat.dispose();
    sunDisc.geometry.dispose();
    (sunDisc.material as THREE.Material).dispose();
    bounceFloor.geometry.dispose();
    (bounceFloor.material as THREE.Material).dispose();
    frontBounce.geometry.dispose();
    (frontBounce.material as THREE.Material).dispose();
    pmrem.dispose();
  }

  applySettings(settings: GameSettings): void {
    const preset = PRESET_CONFIGS[settings.graphicsPreset];
    this.pixelRatioCap = preset.pixelRatioCap;
    this.postProcessingEnabled = settings.postProcessing;

    const dpr = Math.min(window.devicePixelRatio || 1, this.pixelRatioCap);
    this.renderer.setPixelRatio(dpr);
    this.composer.setPixelRatio(dpr);

    this.renderer.shadowMap.enabled = settings.shadowQuality !== 'off';
    this.lighting.applyShadowQuality(settings.shadowQuality, preset.shadowMapSize);

    // Keep far plane >= 620 so 480m camera-centered sunset sky dome & distant alpine peaks never clip
    this.camera.far = Math.max(preset.drawDistance, 620);
    this.camera.updateProjectionMatrix();
    this.lighting.setDrawDistance(preset.drawDistance);

    this.bloomPass.enabled = settings.postProcessing;
    this.handleResize();
  }

  setCutsceneDof(strength: number, focusX = 0.54, focusY = 0.52): void {
    this.targetDof = THREE.MathUtils.clamp(strength, 0, 1);
    this.targetFocusCenter.set(focusX, focusY);
  }

  getMaxAnisotropy(): number {
    return Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
  }

  getFps(): number {
    return Math.round(this.currentFps);
  }

  recordFrameDelta(dt: number): void {
    if (dt <= 0.0001) return;
    const instantFps = Math.min(240, 1 / dt);
    this.fpsSamples.push(instantFps);
    if (this.fpsSamples.length > 30) {
      this.fpsSamples.shift();
    }
    let sum = 0;
    for (let i = 0; i < this.fpsSamples.length; i++) {
      sum += this.fpsSamples[i];
    }
    this.currentFps = sum / this.fpsSamples.length;

    const rate = 1 - Math.exp(-dt * 4.5);
    this.currentDof = THREE.MathUtils.lerp(this.currentDof, this.targetDof, rate);
    this.gradePass.uniforms.uDofStrength.value = this.currentDof;
    this.gradePass.uniforms.uDofFocusCenter.value.lerp(this.targetFocusCenter, rate);
    this.gradePass.uniforms.uWarmth.value = this.lighting.getWarmth();
  }

  render(): void {
    if (this.postProcessingEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private readonly handleResize = (): void => {
    const width = Math.max(window.innerWidth, 1);
    const height = Math.max(window.innerHeight, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, this.pixelRatioCap);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);

    this.composer.setPixelRatio(dpr);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
    this.gradePass.uniforms.uResolution.value.set(width * dpr, height * dpr);
  };

  dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.lighting.dispose();
    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
    }
    this.composer.dispose();
    this.renderer.dispose();
  }
}
