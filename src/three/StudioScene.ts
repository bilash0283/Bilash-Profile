import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  CAMERA_PRESETS,
  LIGHTING_MOODS,
  PORTFOLIO_PROJECTS,
  type CameraPresetId,
  type LightingMoodId,
  type PortfolioProject,
} from '../data/portfolio';
import { buildMonoliths, type MonolithItem } from './buildMonoliths';
import { buildWorkstation } from './buildWorkstation';

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _pointerNdc = new THREE.Vector2();

export interface HoverPayload {
  project: PortfolioProject | null;
  x: number;
  y: number;
}

export interface StudioSceneCallbacks {
  onSelectProject: (project: PortfolioProject) => void;
  onHoverProject: (payload: HoverPayload) => void;
  onWebGLUnavailable: () => void;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export class StudioScene {
  private container: HTMLElement;
  private callbacks: StudioSceneCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;

  private isSoftwareGl = false;
  private disposed = false;
  private contextLost = false;
  private frameId = 0;
  private clock = new THREE.Clock();

  private workstation!: ReturnType<typeof buildWorkstation>;
  private monoliths!: ReturnType<typeof buildMonoliths>;
  private envTexture!: THREE.Texture;

  // Atmospheric instanced particle field
  private particleMesh!: THREE.InstancedMesh;
  private particleGeo!: THREE.OctahedronGeometry;
  private particleMat!: THREE.MeshStandardMaterial;
  private particleSeeds: Array<{
    radius: number;
    angle: number;
    speed: number;
    yBase: number;
    yAmp: number;
    scale: number;
    phase: number;
  }> = [];

  // Lighting references for mood transitions
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;
  private bgColor = new THREE.Color(LIGHTING_MOODS[0].bgHex);
  private targetMood = LIGHTING_MOODS[0];

  // Smooth interactive state
  private targetExplode = 0;
  private currentExplode = 0;
  private autoRotateEnabled = true;
  private hoveredProjectId: string | null = null;
  private selectedProjectId: string | null = null;

  // Scripted camera fly-to state (cancelled immediately on user interaction)
  private cameraTransitionActive = false;
  private targetCamPos = new THREE.Vector3(0, 6.8, 13.8);
  private targetCamLook = new THREE.Vector3(0, 1.35, 0);

  // Pointer & raycaster
  private raycaster = new THREE.Raycaster();
  private lastRaycastTime = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // Bound event listeners
  private handleResizeBound: () => void;
  private handlePointerMoveBound: (e: PointerEvent) => void;
  private handlePointerDownBound: (e: PointerEvent) => void;
  private handlePointerUpBound: (e: PointerEvent) => void;
  private handleContextLostBound: (e: Event) => void;
  private handleContextRestoredBound: () => void;

  constructor(container: HTMLElement, callbacks: StudioSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.handleResizeBound = this.handleResize.bind(this);
    this.handlePointerMoveBound = this.handlePointerMove.bind(this);
    this.handlePointerDownBound = this.handlePointerDown.bind(this);
    this.handlePointerUpBound = this.handlePointerUp.bind(this);
    this.handleContextLostBound = this.handleContextLost.bind(this);
    this.handleContextRestoredBound = this.handleContextRestored.bind(this);

    this.init();
  }

  private init(): void {
    const probe = detectSoftwareWebGL();
    if (!probe.supported) {
      this.callbacks.onWebGLUnavailable();
      return;
    }
    this.isSoftwareGl = probe.isSoftwareGl;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // Renderer setup following modern PBR & software-GL guidelines
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    this.container.appendChild(canvas);

    // Scene & Horizon-matched exponential fog
    this.scene = new THREE.Scene();
    this.scene.background = this.bgColor;
    this.fog = new THREE.FogExp2(this.targetMood.bgHex, this.targetMood.fogDensity);
    this.scene.fog = this.fog;

    // Mandatory studio environment map via RoomEnvironment + PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // Camera with mobile-friendly FOV adaptation
    const aspect = width / Math.max(height, 1);
    const initialFov = aspect < 0.85 ? 56 : 44;
    this.camera = new THREE.PerspectiveCamera(initialFov, aspect, 0.1, 120);
    this.setInitialCameraForAspect(aspect);

    // Damped OrbitControls
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.055;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 22;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minPolarAngle = 0.18;
    this.controls.autoRotate = !this.isSoftwareGl && this.autoRotateEnabled;
    this.controls.autoRotateSpeed = 0.48;
    this.controls.target.copy(this.targetCamLook);
    this.controls.update();

    this.controls.addEventListener('start', () => {
      // Never fight manual user camera drag
      this.cameraTransitionActive = false;
    });

    // Raycaster strictly targets layer 1 proxy hitboxes
    this.raycaster.layers.set(1);

    // Studio Lighting Rig
    this.setupLighting();

    // Build Composite 3D Subjects
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.workstation = buildWorkstation(this.isSoftwareGl, maxAnisotropy);
    this.scene.add(this.workstation.group);

    this.monoliths = buildMonoliths(PORTFOLIO_PROJECTS, this.isSoftwareGl, maxAnisotropy);
    this.scene.add(this.monoliths.group);

    // Build Atmospheric Orbital Particle Field (InstancedMesh)
    this.setupOrbitalParticles();

    // Pre-warm shaders on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    window.addEventListener('resize', this.handleResizeBound);
    canvas.addEventListener('pointermove', this.handlePointerMoveBound);
    canvas.addEventListener('pointerdown', this.handlePointerDownBound);
    canvas.addEventListener('pointerup', this.handlePointerUpBound);
    canvas.addEventListener('webglcontextlost', this.handleContextLostBound);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestoredBound);

    // Start loop
    this.clock.start();
    this.tick();
  }

  private setInitialCameraForAspect(aspect: number): void {
    const preset = CAMERA_PRESETS[0];
    const zScale = aspect < 0.85 ? 1.28 : 1.0;
    this.camera.position.set(
      preset.position[0],
      preset.position[1] * (aspect < 0.85 ? 1.1 : 1.0),
      preset.position[2] * zScale,
    );
    this.targetCamPos.copy(this.camera.position);
    this.targetCamLook.set(...preset.target);
  }

  private setupLighting(): void {
    const mood = this.targetMood;

    // Cool sky/ground hemisphere fill
    this.hemiLight = new THREE.HemisphereLight(mood.hemiSky, mood.hemiGround, 0.85);
    this.hemiLight.position.set(0, 20, 0);
    this.scene.add(this.hemiLight);

    // Warm directional key light with tight shadow frustum
    this.keyLight = new THREE.DirectionalLight(mood.keyColor, mood.keyIntensity);
    this.keyLight.position.set(9, 14, 9);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 40;
    const d = 12;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Cool architectural rim light from rear-left
    this.rimLight = new THREE.DirectionalLight(mood.rimColor, mood.rimIntensity);
    this.rimLight.position.set(-10, 7, -10);
    this.scene.add(this.rimLight);

    // Studio softbox area lights on hardware GPU
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight(0xe0f2fe, 2.8, 7, 2.5);
      topSoftbox.position.set(0, 6.2, 2.2);
      topSoftbox.lookAt(0, 1.4, 0);
      this.scene.add(topSoftbox);
    }
  }

  private setupOrbitalParticles(): void {
    const count = 120;
    this.particleGeo = new THREE.OctahedronGeometry(0.055, 0);
    this.particleMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      metalness: 0.8,
    });

    this.particleMesh = new THREE.InstancedMesh(this.particleGeo, this.particleMat, count);
    // Moving orbital particles should not be prematurely culled
    this.particleMesh.frustumCulled = false;

    const palette = [0x38bdf8, 0x34d399, 0xf59e0b, 0x818cf8, 0x94a3b8];
    for (let i = 0; i < count; i++) {
      const radius = 4.6 + Math.random() * 8.5;
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.04 + Math.random() * 0.08) * (Math.random() > 0.5 ? 1 : -1);
      const yBase = 0.7 + Math.random() * 4.4;
      const yAmp = 0.15 + Math.random() * 0.35;
      const scale = 0.6 + Math.random() * 0.9;
      const phase = Math.random() * Math.PI * 2;

      this.particleSeeds.push({ radius, angle, speed, yBase, yAmp, scale, phase });
      this.particleMesh.setColorAt(i, new THREE.Color(palette[i % palette.length]));
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
    this.particleMesh.computeBoundingSphere();
    this.scene.add(this.particleMesh);
  }

  public setCameraPreset(presetId: CameraPresetId): void {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    this.selectedProjectId = null;
    const aspect = this.camera.aspect;
    const scaleZ = presetId === 'overview' && aspect < 0.85 ? 1.26 : 1.0;

    this.targetCamPos.set(
      preset.position[0],
      preset.position[1],
      preset.position[2] * scaleZ,
    );
    this.targetCamLook.set(...preset.target);
    this.cameraTransitionActive = true;
  }

  public focusProject(projectId: string): void {
    const item = this.monoliths.items.find((m) => m.project.id === projectId);
    if (!item) return;

    this.selectedProjectId = projectId;
    this.targetCamPos.copy(item.cameraFocusPos);
    this.targetCamLook.copy(item.cameraLookTarget);
    this.cameraTransitionActive = true;
  }

  public setLightingMood(moodId: LightingMoodId): void {
    const mood = LIGHTING_MOODS.find((m) => m.id === moodId);
    if (!mood) return;
    this.targetMood = mood;
  }

  public setExplodeProgress(value: number): void {
    this.targetExplode = THREE.MathUtils.clamp(value, 0, 1);
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotateEnabled = enabled;
    if (this.controls) {
      this.controls.autoRotate = !this.isSoftwareGl && enabled && !this.selectedProjectId;
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / Math.max(height, 1);

    this.camera.fov = aspect < 0.85 ? 56 : 44;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
  }

  private updatePointerNdc(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.disposed || this.contextLost) return;
    const now = performance.now();
    if (now - this.lastRaycastTime < 45) return;
    this.lastRaycastTime = now;

    this.updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.monoliths.hitProxies, false);

    if (hits.length > 0) {
      const hitId = String(hits[0].object.userData.projectId || '');
      const item = this.monoliths.items.find((m) => m.project.id === hitId) || null;
      if (item) {
        this.hoveredProjectId = item.project.id;
        this.renderer.domElement.style.cursor = 'pointer';
        this.callbacks.onHoverProject({
          project: item.project,
          x: e.clientX,
          y: e.clientY,
        });
        return;
      }
    }

    if (this.hoveredProjectId !== null) {
      this.hoveredProjectId = null;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHoverProject({ project: null, x: 0, y: 0 });
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  }

  private handlePointerUp(e: PointerEvent): void {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 8) return; // Dragged camera, not a tap/click

    this.updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.monoliths.hitProxies, false);
    if (hits.length > 0) {
      const hitId = String(hits[0].object.userData.projectId || '');
      const item = this.monoliths.items.find((m) => m.project.id === hitId);
      if (item) {
        this.focusProject(item.project.id);
        this.callbacks.onSelectProject(item.project);
      }
    }
  }

  private handleContextLost(e: Event): void {
    e.preventDefault();
    this.contextLost = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  }

  private handleContextRestored(): void {
    this.contextLost = false;
    this.clock.getDelta();
    this.tick();
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed || this.contextLost) return;

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const elapsed = this.clock.getElapsedTime();

    // 1. Damped lighting mood color transitions
    _vec3.set(
      ((this.targetMood.bgHex >> 16) & 255) / 255,
      ((this.targetMood.bgHex >> 8) & 255) / 255,
      (this.targetMood.bgHex & 255) / 255,
    );
    const bgSmooth = 1 - Math.exp(-4.5 * delta);
    this.bgColor.lerp(
      new THREE.Color(this.targetMood.bgHex),
      bgSmooth,
    );
    this.fog.color.copy(this.bgColor);
    this.fog.density = THREE.MathUtils.damp(this.fog.density, this.targetMood.fogDensity, 4.5, delta);
    this.keyLight.color.lerp(new THREE.Color(this.targetMood.keyColor), bgSmooth);
    this.keyLight.intensity = THREE.MathUtils.damp(this.keyLight.intensity, this.targetMood.keyIntensity, 4.5, delta);
    this.rimLight.color.lerp(new THREE.Color(this.targetMood.rimColor), bgSmooth);
    this.rimLight.intensity = THREE.MathUtils.damp(this.rimLight.intensity, this.targetMood.rimIntensity, 4.5, delta);

    // 2. Kinetic Gyroscope continuous rotation
    this.workstation.gyroOuter.rotation.y = elapsed * 0.55;
    this.workstation.gyroOuter.rotation.x = Math.sin(elapsed * 0.4) * 0.25;
    this.workstation.gyroInner.rotation.z = -elapsed * 0.8;
    this.workstation.gyroInner.rotation.y = elapsed * 0.45;
    this.workstation.gyroCore.rotation.y = elapsed * 0.9;
    this.workstation.gyroCore.rotation.z = elapsed * 0.5;

    // 3. Smooth Exploded-View kinematics via THREE.MathUtils.damp
    this.currentExplode = THREE.MathUtils.damp(this.currentExplode, this.targetExplode, 7.0, delta);
    for (let i = 0; i < this.workstation.explodableParts.length; i++) {
      const part = this.workstation.explodableParts[i];
      _vec3
        .copy(part.restPos)
        .addScaledVector(part.explodeOffset, this.currentExplode);
      part.object.position.copy(_vec3);
    }

    // 4. Monolith hover / selection lift & emissive accent
    for (let i = 0; i < this.monoliths.items.length; i++) {
      const item: MonolithItem = this.monoliths.items[i];
      const active =
        item.project.id === this.hoveredProjectId ||
        item.project.id === this.selectedProjectId;
      item.hoverAmount = THREE.MathUtils.damp(
        item.hoverAmount,
        active ? 1 : 0,
        8.0,
        delta,
      );
      item.group.position.y = item.baseY + item.hoverAmount * 0.16;
      item.crownMat.emissiveIntensity = 1.2 + item.hoverAmount * 1.4;
      item.screenMat.emissiveIntensity = 0.7 + item.hoverAmount * 0.35;
    }

    // 5. Update InstancedMesh orbital particles (zero GC allocations)
    for (let i = 0; i < this.particleSeeds.length; i++) {
      const p = this.particleSeeds[i];
      const a = p.angle + elapsed * p.speed;
      const y = p.yBase + Math.sin(elapsed * 0.8 + p.phase) * p.yAmp;
      _vec3.set(Math.cos(a) * p.radius, y, Math.sin(a) * p.radius);
      _euler.set(elapsed * 0.4 + p.phase, elapsed * 0.6, 0);
      _quat.setFromEuler(_euler);
      _scale.setScalar(p.scale);
      _mat4.compose(_vec3, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;

    // 6. Damped Camera Fly-To Transitions
    if (this.cameraTransitionActive) {
      const camFactor = 1 - Math.exp(-5.2 * delta);
      this.camera.position.lerp(this.targetCamPos, camFactor);
      this.controls.target.lerp(this.targetCamLook, camFactor);

      const posDist = _vec3.copy(this.camera.position).distanceTo(this.targetCamPos);
      const tgtDist = _vec3B.copy(this.controls.target).distanceTo(this.targetCamLook);
      if (posDist < 0.03 && tgtDist < 0.03) {
        this.cameraTransitionActive = false;
      }
    }

    this.controls.autoRotate =
      !this.isSoftwareGl &&
      this.autoRotateEnabled &&
      !this.cameraTransitionActive &&
      !this.selectedProjectId;
    this.controls.update();

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    const canvas = this.renderer?.domElement;
    window.removeEventListener('resize', this.handleResizeBound);
    if (canvas) {
      canvas.removeEventListener('pointermove', this.handlePointerMoveBound);
      canvas.removeEventListener('pointerdown', this.handlePointerDownBound);
      canvas.removeEventListener('pointerup', this.handlePointerUpBound);
      canvas.removeEventListener('webglcontextlost', this.handleContextLostBound);
      canvas.removeEventListener('webglcontextrestored', this.handleContextRestoredBound);
      if (canvas.parentElement === this.container) {
        this.container.removeChild(canvas);
      }
    }

    this.controls?.dispose();
    this.workstation?.dispose();
    this.monoliths?.dispose();
    this.particleGeo?.dispose();
    this.particleMat?.dispose();
    this.envTexture?.dispose();
    this.renderer?.dispose();
  }
}
