import * as THREE from 'three';
import { ColorWaveState, ShadowQuality } from '../types';
import { createGodRayMaterial, createSunsetSkyDomeMaterial } from '../materials/YarnShaders';

export class Lighting {
  readonly sunLight: THREE.DirectionalLight;
  readonly fillLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly ambientLight: THREE.AmbientLight;
  readonly fog: THREE.FogExp2;
  readonly skyDome: THREE.Mesh;
  readonly sunbeamGroup: THREE.Group;

  // Low golden-hour sunset sun positioned behind-right of the Great Tree (+X, low +Y, -Z)
  private readonly sunDirection = new THREE.Vector3(48, 66, -210).normalize();
  private readonly shadowDistance = 62;
  private readonly shadowOffset = new THREE.Vector3();
  private readonly snappedTarget = new THREE.Vector3();
  private currentShadowMapSize = 2048;

  // Atmospheric aerial colors (synced to shader height-mist & Mie sun-inscattering fog)
  // Cool misty periwinkle-slate away from sun; warm peach-gold toward sun (NO muddy sepia!)
  private readonly paleFogColor = new THREE.Color('#7a8ea8');
  private readonly warmFogColor = new THREE.Color('#849bb8');
  private readonly paleSunFogColor = new THREE.Color('#ebb88a');
  private readonly warmSunFogColor = new THREE.Color('#f7bc78');

  private readonly paleSun = new THREE.Color('#ffd9a3');
  private readonly warmSun = new THREE.Color('#ffd294');
  private readonly paleSkyHemi = new THREE.Color('#6b82b0');
  private readonly warmSkyHemi = new THREE.Color('#7692c4');
  private readonly paleGroundHemi = new THREE.Color('#26332c');
  private readonly warmGroundHemi = new THREE.Color('#2f3d32');

  private readonly currentFogColor = new THREE.Color('#7a8ea8');
  private readonly currentSunFogColor = new THREE.Color('#ebb88a');
  private currentMistHeight = 9.5;
  private currentWarmth = 0;

  constructor(scene: THREE.Scene) {
    // Primary low golden-hour sunset directional sun
    this.sunLight = new THREE.DirectionalLight('#ffd294', 2.95);
    this.sunLight.position.copy(this.sunDirection).multiplyScalar(140);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 300;
    this.sunLight.shadow.camera.left = -this.shadowDistance;
    this.sunLight.shadow.camera.right = this.shadowDistance;
    this.sunLight.shadow.camera.top = this.shadowDistance;
    this.sunLight.shadow.camera.bottom = -this.shadowDistance;
    this.sunLight.shadow.bias = -0.00042;
    this.sunLight.shadow.normalBias = 0.034;
    this.sunLight.shadow.radius = 2.6;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // Subtle cool-sky opposing bounce fill so front-facing crochet stays crisp without killing shadows
    this.fillLight = new THREE.DirectionalLight('#b4c8e8', 0.44);
    this.fillLight.position.set(-38, 48, 68);
    this.fillLight.castShadow = false;
    scene.add(this.fillLight);

    // Painterly cool periwinkle-indigo sky & deep forest-moss ground HemisphereLight
    // Creates unmistakable warm-gold sunlit highlights vs cool slate-blue atmospheric shadows!
    this.hemiLight = new THREE.HemisphereLight('#6b82b0', '#26332c', 0.68);
    scene.add(this.hemiLight);

    // Minimal cool contact ambient
    this.ambientLight = new THREE.AmbientLight('#7f94b5', 0.1);
    scene.add(this.ambientLight);

    // Keep lightweight FogExp2 instance for uniform syncing, but do NOT attach muddy uniform
    // scene.fog — custom Height-Mist + Directional Sun-Inscattering aerial fog in our shaders
    // handles valley depth and distant blue-lavender mountains cleanly!
    this.fog = new THREE.FogExp2(this.paleFogColor.getHex(), 0.0018);
    scene.fog = null;
    scene.background = this.paleFogColor.clone();

    // Painterly Golden-Hour Sunset Sky Dome (cerulean-indigo zenith -> rose-peach -> apricot-gold)
    const skyGeo = new THREE.SphereGeometry(520, 36, 24);
    const skyMat = createSunsetSkyDomeMaterial({
      zenithColor: '#36588c',
      midSkyColor: '#d48672',
      horizonColor: '#f7bc74',
      sunGlowColor: '#fff5ce',
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.skyDome.renderOrder = -20;
    this.skyDome.frustumCulled = false;
    scene.add(this.skyDome);

    // Subtle volumetric diagonal golden sunbeams fanning from behind-right of the Great Tree
    this.sunbeamGroup = this.buildSunsetSunbeams();
    scene.add(this.sunbeamGroup);
  }

  private buildSunsetSunbeams(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'SunsetDiagonalSunbeams';

    const beamMat = createGodRayMaterial({
      color: '#ffd996',
      opacity: 0.085,
    });

    const beamSpecs: Array<{
      pos: [number, number, number];
      topR: number;
      botR: number;
      len: number;
      tiltX: number;
      tiltZ: number;
    }> = [
      // Fanning diagonally down-left from the sunset sun behind-right of the Great Tree
      { pos: [26, 44, -125], topR: 7.5, botR: 22.0, len: 105, tiltX: 0.24, tiltZ: 0.34 },
      { pos: [42, 48, -142], topR: 6.0, botR: 19.0, len: 112, tiltX: 0.22, tiltZ: 0.42 },
      { pos: [8, 40, -108], topR: 6.5, botR: 20.0, len: 96, tiltX: 0.28, tiltZ: 0.26 },
      { pos: [14, 30, 56], topR: 5.5, botR: 16.5, len: 74, tiltX: 0.26, tiltZ: 0.32 },
    ];

    const up = new THREE.Vector3(0, 1, 0);
    const baseQuat = new THREE.Quaternion().setFromUnitVectors(up, this.sunDirection);
    const tiltEuler = new THREE.Euler();
    const tiltQuat = new THREE.Quaternion();

    for (const spec of beamSpecs) {
      const geo = new THREE.CylinderGeometry(spec.topR, spec.botR, spec.len, 16, 1, true);
      const mesh = new THREE.Mesh(geo, beamMat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      tiltEuler.set(spec.tiltX * 0.25, 0, spec.tiltZ * 0.25);
      tiltQuat.setFromEuler(tiltEuler);
      mesh.quaternion.copy(baseQuat).multiply(tiltQuat);
      mesh.renderOrder = 4;
      group.add(mesh);
    }

    return group;
  }

  getSunDirection(): THREE.Vector3 {
    return this.sunDirection;
  }

  getFogColor(): THREE.Color {
    return this.currentFogColor;
  }

  getSunFogColor(): THREE.Color {
    return this.currentSunFogColor;
  }

  getMistHeight(): number {
    return this.currentMistHeight;
  }

  applyShadowQuality(quality: ShadowQuality, mapSize: number): void {
    if (quality === 'off') {
      this.sunLight.castShadow = false;
      return;
    }

    this.sunLight.castShadow = true;
    const desiredSize =
      quality === 'low' ? 512 : quality === 'medium' ? 1024 : Math.max(1024, mapSize);

    if (desiredSize !== this.currentShadowMapSize) {
      this.currentShadowMapSize = desiredSize;
      this.sunLight.shadow.mapSize.set(desiredSize, desiredSize);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
      this.sunLight.shadow.needsUpdate = true;
    }

    this.sunLight.shadow.radius = quality === 'low' ? 1.5 : quality === 'medium' ? 2.2 : 2.8;
  }

  setDrawDistance(drawDistance: number): void {
    // Store clean aerial density for shader-based height+Mie fog (no muddy FogExp2 wash)
    const density = THREE.MathUtils.clamp(0.62 / Math.max(220, drawDistance), 0.0014, 0.0024);
    this.fog.density = density;
    this.skyDome.scale.setScalar(1.0);
  }

  update(
    dt: number,
    focusPos: THREE.Vector3,
    cameraPos: THREE.Vector3,
    colorWaveState: ColorWaveState,
    _elapsed: number
  ): void {
    const activeCount =
      (colorWaveState.unlocked.red ? 0.2 : 0) +
      (colorWaveState.unlocked.green ? 0.27 : 0) +
      (colorWaveState.unlocked.blue ? 0.26 : 0) +
      (colorWaveState.unlocked.yellow ? 0.27 : 0);

    const smoothRate = 1 - Math.exp(-dt * 1.4);
    this.currentWarmth = THREE.MathUtils.lerp(this.currentWarmth, activeCount, smoothRate);

    const w = this.currentWarmth;
    this.currentFogColor.lerpColors(this.paleFogColor, this.warmFogColor, w);
    this.currentSunFogColor.lerpColors(this.paleSunFogColor, this.warmSunFogColor, w);
    this.fog.color.copy(this.currentFogColor);

    this.sunLight.color.lerpColors(this.paleSun, this.warmSun, w);
    this.sunLight.intensity = THREE.MathUtils.lerp(2.9, 3.2, w);
    this.hemiLight.color.lerpColors(this.paleSkyHemi, this.warmSkyHemi, w);
    this.hemiLight.groundColor.lerpColors(this.paleGroundHemi, this.warmGroundHemi, w);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.68, 0.78, w);

    // Keep sunset sky dome centered on camera
    this.skyDome.position.copy(cameraPos);

    // Texel-snapped sun shadow frustum around focus position (zero shadow shimmer)
    const texelSize = (this.shadowDistance * 2) / Math.max(512, this.currentShadowMapSize);
    this.snappedTarget.set(
      Math.round(focusPos.x / texelSize) * texelSize,
      Math.round(focusPos.y / texelSize) * texelSize,
      Math.round(focusPos.z / texelSize) * texelSize
    );

    this.sunLight.target.position.copy(this.snappedTarget);
    this.sunLight.target.updateMatrixWorld();

    this.shadowOffset.copy(this.sunDirection).multiplyScalar(140);
    this.sunLight.position.copy(this.snappedTarget).add(this.shadowOffset);
  }

  getWarmth(): number {
    return this.currentWarmth;
  }

  dispose(): void {
    this.skyDome.geometry.dispose();
    (this.skyDome.material as THREE.Material).dispose();
    const disposedMats = new Set<THREE.Material>();
    this.sunbeamGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mat = obj.material as THREE.Material;
        if (mat && !disposedMats.has(mat)) {
          disposedMats.add(mat);
          mat.dispose();
        }
      }
    });
    if (this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
    }
  }
}
