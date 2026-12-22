import * as THREE from 'three';
import { ColorWaveState, ShadowQuality } from '../types';
import { createSunsetSkyDomeMaterial } from '../materials/YarnShaders';

export class Lighting {
  readonly sunLight: THREE.DirectionalLight;
  readonly fillLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly ambientLight: THREE.AmbientLight;
  readonly fog: THREE.FogExp2;
  readonly skyDome: THREE.Mesh;

  // Exact alignment with WorldBuilder's Golden Yarn Sun at (48, 66, -210) behind-right of Great Tree!
  private readonly sunDirection = new THREE.Vector3(48, 66, -210).normalize();
  private readonly shadowDistance = 60;
  private readonly shadowOffset = new THREE.Vector3();
  private readonly snappedTarget = new THREE.Vector3();
  private currentShadowMapSize = 2048;

  // Atmospheric aerial perspective (subtle warm lavender-apricot haze; never milky white!)
  private readonly paleFog = new THREE.Color('#b6a8a2');
  private readonly warmFog = new THREE.Color('#d8b696');
  private readonly paleSun = new THREE.Color('#ffd39a');
  private readonly warmSun = new THREE.Color('#ffbd6b');
  private readonly paleSkyHemi = new THREE.Color('#6f88a8');
  private readonly warmSkyHemi = new THREE.Color('#7da3c8');
  private readonly paleGroundHemi = new THREE.Color('#3b4a52');
  private readonly warmGroundHemi = new THREE.Color('#5a5f4d');

  private currentWarmth = 0;

  constructor(scene: THREE.Scene) {
    // Primary low golden-hour sunset directional sun
    this.sunLight = new THREE.DirectionalLight('#ffd39a', 2.7);
    this.sunLight.position.copy(this.sunDirection).multiplyScalar(135);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 290;
    this.sunLight.shadow.camera.left = -this.shadowDistance;
    this.sunLight.shadow.camera.right = this.shadowDistance;
    this.sunLight.shadow.camera.top = this.shadowDistance;
    this.sunLight.shadow.camera.bottom = -this.shadowDistance;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.036;
    this.sunLight.shadow.radius = 2.6;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // Gentle warm front-right sky bounce fill so camera-facing crochet stitches read clearly
    // while preserving dramatic golden-hour backlit shadows
    this.fillLight = new THREE.DirectionalLight('#e8c49e', 0.52);
    this.fillLight.position.set(42, 54, 62);
    this.fillLight.castShadow = false;
    scene.add(this.fillLight);

    // Painterly dusk-slate sky & cool-teal forest shadow HemisphereLight
    this.hemiLight = new THREE.HemisphereLight('#6f88a8', '#3b4a52', 0.62);
    scene.add(this.hemiLight);

    // Subtle cool-neutral contact ambient (preserves dark crochet loop cavities)
    this.ambientLight = new THREE.AmbientLight('#8f9bab', 0.12);
    scene.add(this.ambientLight);

    // Subtle aerial perspective haze so Great Tree & snowy knitted mountains remain crisp
    this.fog = new THREE.FogExp2(this.paleFog.getHex(), 0.00155);
    scene.fog = this.fog;
    scene.background = this.paleFog.clone();

    // Painterly Golden-Hour Sunset Sky Dome (camera-centered, always inside far plane, zero clipping)
    const skyGeo = new THREE.SphereGeometry(480, 32, 20);
    const skyMat = createSunsetSkyDomeMaterial({
      zenithColor: '#284569',
      midSkyColor: '#c97c5d',
      horizonColor: '#f5ba6e',
      sunGlowColor: '#fff3c4',
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.skyDome.renderOrder = -20;
    this.skyDome.frustumCulled = false;
    scene.add(this.skyDome);
  }

  getSunDirection(): THREE.Vector3 {
    return this.sunDirection;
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
    // Keep delicate golden-hour aerial perspective without obscuring Great Tree or distant peaks
    const density = THREE.MathUtils.clamp(0.56 / Math.max(220, drawDistance), 0.00125, 0.0023);
    this.fog.density = density;
    // Keep sky dome at fixed large radius (480m) strictly behind sunOrb and mountains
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
    this.fog.color.lerpColors(this.paleFog, this.warmFog, w);
    this.sunLight.color.lerpColors(this.paleSun, this.warmSun, w);
    this.sunLight.intensity = THREE.MathUtils.lerp(2.7, 3.08, w);
    this.hemiLight.color.lerpColors(this.paleSkyHemi, this.warmSkyHemi, w);
    this.hemiLight.groundColor.lerpColors(this.paleGroundHemi, this.warmGroundHemi, w);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.62, 0.72, w);

    // Keep sunset sky dome centered on camera
    this.skyDome.position.copy(cameraPos);

    // Snap sun shadow frustum to texel grid around focus position to eliminate shadow shimmer
    const texelSize = (this.shadowDistance * 2) / Math.max(512, this.currentShadowMapSize);
    this.snappedTarget.set(
      Math.round(focusPos.x / texelSize) * texelSize,
      Math.round(focusPos.y / texelSize) * texelSize,
      Math.round(focusPos.z / texelSize) * texelSize
    );

    this.sunLight.target.position.copy(this.snappedTarget);
    this.sunLight.target.updateMatrixWorld();

    this.shadowOffset.copy(this.sunDirection).multiplyScalar(135);
    this.sunLight.position.copy(this.snappedTarget).add(this.shadowOffset);
  }

  getWarmth(): number {
    return this.currentWarmth;
  }

  dispose(): void {
    this.skyDome.geometry.dispose();
    (this.skyDome.material as THREE.Material).dispose();
    if (this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
    }
  }
}
