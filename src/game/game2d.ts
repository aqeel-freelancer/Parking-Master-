import {
  CameraViewMode,
  CarCustomization,
  CarId,
  CarInputState,
  EnvironmentId,
  EnvironmentMeta,
  HudSnapshot,
  LevelData,
  ScreenMode,
  TrafficAgentState,
} from './types';
import {
  drawCachedCarSprite,
  drawCarMultiAngle,
  getCarSkin,
  getCarSpec,
} from './cars';
import {
  drawEnvironmentObstacle,
  GARAGE_BACKDROP_URL,
  getEnvironment,
} from './environments';
import {
  createInitialVehicleState,
  evaluateParking,
  getForward2D,
  initTrafficAgents,
  stepTrafficAgents,
  stepVehiclePhysics,
  VehiclePhysicsState,
} from './physics';
import { CameraController } from './camera';
import { SoundEngine } from './audio';
import { DEFAULT_CUSTOMIZATION } from './storage';

interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onLevelComplete: (time: number, collisions: number) => void;
  onLevelFailed: (reason: 'time' | 'collisions') => void;
  onCollision: (count: number) => void;
}

interface SkidPoint { x: number; y: number; alpha: number; }
interface Particle { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; maxLife: number; color: string; size: number; }
interface WeatherDrop { x: number; y: number; speed: number; len: number; drift: number; }

export class ParkingGame2DEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private audio: SoundEngine;
  public camera = new CameraController();

  private rafId: number | null = null;
  private lastTs = 0;
  private screenMode: ScreenMode = 'menu';
  private activeQuality: '4k' | 'high' | 'balanced' = '4k';
  private configuredQuality: '4k' | 'high' | 'balanced' = '4k';
  private autoQuality = true;
  private steeringSensitivity = 1.0;
  private showGuidelines = true;

  // Adaptive FPS monitor
  private frameTimes: number[] = [];
  private fpsEstimate = 60;
  private autoQualityTimer = 0;

  // Loaded panoramic backdrop images cache
  private imageCache = new Map<string, HTMLImageElement>();

  // Viewport logical pixels
  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Level state
  private currentLevel: LevelData | null = null;
  private currentEnv: EnvironmentMeta = getEnvironment('city');
  private carId: CarId = 'corolla';
  private skinId = 'pearl_white';
  private custom: CarCustomization = { ...DEFAULT_CUSTOMIZATION };
  private freeDrive = false;

  // Showcase state
  private showcaseCarId: CarId = 'corolla';
  private showcaseSkinId = 'pearl_white';
  private showcaseCustom: CarCustomization = { ...DEFAULT_CUSTOMIZATION };
  private showcaseEnvId: EnvironmentId = 'city';

  // Physics & progression
  private vehicle: VehiclePhysicsState = createInitialVehicleState(0, 0, 0);
  private traffic: TrafficAgentState[] = [];
  private elapsedTime = 0;
  private collisions = 0;
  private parkHoldTimer = 0;
  private finishLocked = false;
  private screenShake = 0;
  private hudEmitTimer = 0;
  private animTime = 0;

  // Effects
  private skids: SkidPoint[] = [];
  private particles: Particle[] = [];
  private weather: WeatherDrop[] = [];
  private puddles: { x: number; y: number; rx: number; ry: number }[] = [];

  // Input state
  private keys = new Set<string>();
  private touchInput: CarInputState = {
    throttle: false,
    brake: false,
    left: false,
    right: false,
    handbrake: false,
    analogSteer: null,
    reverseGear: false,
  };

  // Drag-to-rotate camera interaction
  private isDraggingCam = false;
  private dragPointerId: number | null = null;
  private lastDragX = 0;
  private lastDragY = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks, audio: SoundEngine) {
    this.container = container;
    this.callbacks = callbacks;
    this.audio = audio;

    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.canvas.style.touchAction = 'none';
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('HTML5 Canvas 2D context unavailable');
    this.ctx = ctx;

    container.innerHTML = '';
    container.appendChild(this.canvas);

    this.preloadBackdrop(GARAGE_BACKDROP_URL);
    this.resize();
    this.bindEvents();
    this.initWeather();

    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  private preloadBackdrop(url: string): HTMLImageElement {
    const existing = this.imageCache.get(url);
    if (existing) return existing;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.src = url;
    this.imageCache.set(url, img);
    return img;
  }

  private initWeather() {
    this.weather = [];
    for (let i = 0; i < 110; i++) {
      this.weather.push({
        x: Math.random(),
        y: Math.random(),
        speed: 0.55 + Math.random() * 0.75,
        len: 14 + Math.random() * 20,
        drift: -0.06 - Math.random() * 0.04,
      });
    }
  }

  private generatePuddles(arenaW: number, arenaH: number) {
    this.puddles = [];
    for (let i = 0; i < 9; i++) {
      this.puddles.push({
        x: (Math.random() - 0.5) * arenaW * 0.78,
        y: (Math.random() - 0.5) * arenaH * 0.78,
        rx: 1.4 + Math.random() * 2.2,
        ry: 0.9 + Math.random() * 1.4,
      });
    }
  }

  private bindEvents() {
    window.addEventListener('resize', this.resize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
  }

  public dispose() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.remove();
  }

  private resize = () => {
    const rect = this.container.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || window.innerHeight);

    const maxDpr = this.activeQuality === '4k' ? 2.5 : this.activeQuality === 'high' ? 2.0 : 1.25;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = this.activeQuality === 'balanced' ? 'medium' : 'high';
    this.camera.setViewport(this.width, this.height);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    this.keys.add(code);
    if (this.screenMode === 'playing') {
      if (code === 'KeyR') this.resetLevel();
      if (code === 'KeyC') {
        const next = this.camera.cycleMode();
        this.camera.setViewport(this.width, this.height);
        this.audio.playClick();
        this.emitHudNow(next);
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.isDraggingCam = true;
    this.dragPointerId = e.pointerId;
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isDraggingCam || e.pointerId !== this.dragPointerId) return;
    const dx = e.clientX - this.lastDragX;
    const dy = e.clientY - this.lastDragY;
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
    const isShowcase = this.screenMode === 'menu' || this.screenMode === 'garage' || this.screenMode === 'collection';
    this.camera.dragRotate(dx, dy, isShowcase);
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId === this.dragPointerId) {
      this.isDraggingCam = false;
      this.dragPointerId = null;
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.camera.addZoom(e.deltaY > 0 ? -0.1 : 0.1);
  };

  // ---------- Public API ----------
  public configure(
    quality: '4k' | 'high' | 'balanced',
    steeringSensitivity: number,
    showGuidelines: boolean,
    autoQuality = true
  ) {
    this.configuredQuality = quality;
    this.activeQuality = quality;
    this.autoQuality = autoQuality;
    this.steeringSensitivity = steeringSensitivity;
    this.showGuidelines = showGuidelines;
    this.resize();
  }

  public setScreenMode(mode: ScreenMode) {
    this.screenMode = mode;
    if (mode !== 'playing') {
      this.audio.updateEngine(false, 0, false, 0, false, false, 0.016);
      this.keys.clear();
      this.touchInput = {
        throttle: false,
        brake: false,
        left: false,
        right: false,
        handbrake: false,
        analogSteer: null,
        reverseGear: false,
      };
    }
    if (mode === 'garage' || mode === 'menu') {
      this.camera.targetPitch = mode === 'garage' ? 0.30 : 0.34;
      this.camera.targetZoom = mode === 'garage' ? 1.55 : 1.38;
    } else if (mode === 'playing') {
      this.camera.setMode('follow');
      this.camera.setViewport(this.width, this.height);
    }
  }

  public setCameraMode(mode: CameraViewMode) {
    this.camera.setMode(mode);
    this.camera.setViewport(this.width, this.height);
    this.audio.playClick();
    this.emitHudNow(mode);
  }

  public cycleCameraMode(): CameraViewMode {
    const mode = this.camera.cycleMode();
    this.camera.setViewport(this.width, this.height);
    this.audio.playClick();
    this.emitHudNow(mode);
    return mode;
  }

  public setCameraZoom(zoom: number) {
    this.camera.setZoom(zoom);
  }

  public setTouchInput(patch: Partial<CarInputState>) {
    Object.assign(this.touchInput, patch);
  }

  public loadShowcase(carId: CarId, skinId: string, envId: EnvironmentId, custom?: CarCustomization) {
    this.showcaseCarId = carId;
    this.showcaseSkinId = skinId;
    this.showcaseEnvId = envId;
    this.showcaseCustom = custom ? { ...custom } : { ...DEFAULT_CUSTOMIZATION };
    this.currentEnv = getEnvironment(envId);
    this.preloadBackdrop(this.currentEnv.backdropUrl);
    this.preloadBackdrop(GARAGE_BACKDROP_URL);
    this.camera.targetPitch = this.screenMode === 'garage' ? 0.30 : 0.34;
    this.camera.targetZoom = this.screenMode === 'garage' ? 1.55 : 1.38;
  }

  public updateShowcaseCar(carId: CarId, skinId: string, custom?: CarCustomization) {
    this.showcaseCarId = carId;
    this.showcaseSkinId = skinId;
    if (custom) this.showcaseCustom = { ...custom };
  }

  public loadLevel(
    level: LevelData,
    carId: CarId,
    skinId: string,
    freeDrive = false,
    custom?: CarCustomization
  ) {
    this.currentLevel = level;
    this.currentEnv = getEnvironment(level.environmentId);
    this.preloadBackdrop(this.currentEnv.backdropUrl);
    this.carId = carId;
    this.skinId = skinId;
    this.custom = custom ? { ...custom } : { ...DEFAULT_CUSTOMIZATION };
    this.freeDrive = freeDrive;
    this.resetLevel();
  }

  public resetLevel() {
    if (!this.currentLevel) return;
    this.vehicle = createInitialVehicleState(
      this.currentLevel.startX,
      this.currentLevel.startY,
      this.currentLevel.startRotation
    );
    this.traffic = initTrafficAgents(this.currentLevel.traffic);
    this.elapsedTime = 0;
    this.collisions = 0;
    this.parkHoldTimer = 0;
    this.finishLocked = false;
    this.screenShake = 0;
    this.skids = [];
    this.particles = [];
    this.touchInput.reverseGear = false;
    this.generatePuddles(this.currentLevel.arenaWidth, this.currentLevel.arenaHeight);

    this.camera.focusX = this.vehicle.x;
    this.camera.focusY = this.vehicle.y;
    this.camera.yaw = this.vehicle.rotation;
    this.camera.targetYaw = this.vehicle.rotation;
    this.camera.userYawOffset = 0;
    this.camera.setMode('follow');
    this.camera.setViewport(this.width, this.height);
    this.emitHudNow();
  }

  private getCombinedInput(): CarInputState {
    return {
      throttle: this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchInput.throttle,
      brake: this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touchInput.brake,
      left: this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchInput.left,
      right: this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchInput.right,
      handbrake: this.keys.has('Space') || this.touchInput.handbrake,
      analogSteer: this.touchInput.analogSteer,
      reverseGear: this.touchInput.reverseGear,
    };
  }

  private spawnSparks(wx: number, wy: number) {
    const count = this.activeQuality === 'balanced' ? 6 : 14;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5;
      this.particles.push({
        x: wx,
        y: wy,
        z: 0.45,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: 1.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        color: i % 2 === 0 ? '#fef08a' : '#f97316',
        size: 2.2 + Math.random() * 2.2,
      });
    }
  }

  private emitHudNow(overrideCam?: CameraViewMode) {
    if (!this.currentLevel) return;
    const spec = getCarSpec(this.carId);
    const evalRes = evaluateParking(
      this.vehicle, spec, this.currentLevel.bay,
      this.currentLevel.posTolerance, this.currentLevel.angleTolerance
    );
    const speedKmh = Math.round(Math.abs(this.vehicle.speed) * 3.6);
    const gearLabel = this.vehicle.gearIndex === -1
      ? 'R'
      : this.vehicle.gearIndex === 0
      ? (this.touchInput.reverseGear ? 'R' : 'P')
      : `D${this.vehicle.gearIndex}`;

    this.callbacks.onHudUpdate({
      speedKmh,
      speedMs: Math.abs(this.vehicle.speed),
      speedLimitKmh: this.currentLevel.speedLimit,
      overSpeed: speedKmh > this.currentLevel.speedLimit + 2,
      steerAngleDeg: Math.round((-this.vehicle.steerAngle * 180) / Math.PI),
      rpmRatio: this.vehicle.rpmRatio,
      gearLabel,
      reverseMode: Boolean(this.touchInput.reverseGear) || this.vehicle.isReversing,
      timer: this.elapsedTime,
      timeLimit: this.currentLevel.timeLimit,
      collisions: this.collisions,
      maxCollisions: this.currentLevel.maxCollisions,
      parkingProgress: Math.min(1, this.parkHoldTimer / 1.15),
      inBay: evalRes.inBay,
      positionOk: evalRes.positionOk,
      angleOk: evalRes.angleOk,
      stoppedOk: evalRes.stoppedOk,
      directionOk: evalRes.directionOk,
      distanceToBay: Math.round(evalRes.distanceToBay * 10) / 10,
      angleErrorDeg: evalRes.angleErrorDeg,
      handbrakeActive: this.keys.has('Space') || this.touchInput.handbrake,
      isReversing: this.vehicle.isReversing,
      collisionFlash: this.vehicle.collisionFlash,
      freeDrive: this.freeDrive,
      cameraMode: overrideCam ?? this.camera.mode,
      cameraYawDeg: this.camera.getYawDeg(),
      cameraZoom: Math.round(this.camera.zoom * 100) / 100,
      levelId: this.currentLevel.id,
      levelName: this.currentLevel.name,
      objective: this.currentLevel.objective,
      missionType: this.currentLevel.missionType,
      difficulty: this.currentLevel.difficulty,
      environmentId: this.currentLevel.environmentId,
      environmentName: this.currentEnv.name,
      isRainy: Boolean(this.currentEnv.isRainy),
      trafficCount: this.traffic.length,
      fpsEstimate: Math.round(this.fpsEstimate),
      activeQuality: this.activeQuality,
    });
  }

  private loop = (ts: number) => {
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.animTime += rawDt;

    // Adaptive quality FPS monitor
    this.frameTimes.push(rawDt);
    if (this.frameTimes.length > 45) this.frameTimes.shift();
    const avgDt = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.fpsEstimate = 1 / Math.max(0.004, avgDt);

    if (this.autoQuality && this.screenMode === 'playing') {
      this.autoQualityTimer += rawDt;
      if (this.autoQualityTimer > 3.5) {
        this.autoQualityTimer = 0;
        if (this.fpsEstimate < 34 && this.activeQuality === '4k') {
          this.activeQuality = 'high';
          this.resize();
        } else if (this.fpsEstimate < 26 && this.activeQuality === 'high') {
          this.activeQuality = 'balanced';
          this.resize();
        } else if (this.fpsEstimate > 52 && this.activeQuality !== this.configuredQuality) {
          this.activeQuality = this.configuredQuality;
          this.resize();
        }
      }
    }

    if (this.screenMode === 'playing' && this.currentLevel) {
      this.stepGameplay(rawDt);
      this.renderGameplay(rawDt);
    } else {
      this.camera.update(rawDt, 0, 0, 0, 0, true, this.screenMode === 'garage' ? 0.14 : 0.24);
      this.renderShowcase();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private stepGameplay(dt: number) {
    if (!this.currentLevel) return;
    const spec = getCarSpec(this.carId);
    const input = this.getCombinedInput();

    if (!this.finishLocked) {
      this.elapsedTime += dt;
    }

    stepTrafficAgents(this.traffic, dt);

    const res = stepVehiclePhysics(
      this.vehicle,
      spec,
      input,
      this.currentLevel.obstacles,
      this.traffic,
      this.currentLevel.arenaWidth,
      this.currentLevel.arenaHeight,
      this.steeringSensitivity,
      dt
    );

    if (res.collided && !this.finishLocked) {
      this.collisions++;
      this.screenShake = Math.min(14, 6 + res.impactStrength * 8);
      this.spawnSparks(res.contactX, res.contactY);
      this.audio.playCollision(res.impactStrength);
      this.callbacks.onCollision(this.collisions);
      if (!this.freeDrive && this.collisions >= this.currentLevel.maxCollisions) {
        this.finishLocked = true;
        this.audio.playFail();
        this.callbacks.onLevelFailed('collisions');
      }
    }

    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 36);

    // Skid marks under rear tires
    if (this.vehicle.isSkidding || (Math.abs(this.vehicle.speed) > 4.5 && Math.abs(this.vehicle.steerAngle) > 0.38)) {
      const fwd = getForward2D(this.vehicle.rotation);
      const rgtX = Math.cos(this.vehicle.rotation), rgtY = -Math.sin(this.vehicle.rotation);
      for (const side of [-1, 1]) {
        this.skids.push({
          x: this.vehicle.x - fwd.x * spec.wheelbase * 0.45 + rgtX * side * spec.width * 0.38,
          y: this.vehicle.y - fwd.y * spec.wheelbase * 0.45 + rgtY * side * spec.width * 0.38,
          alpha: 0.42,
        });
      }
      if (this.skids.length > 180) this.skids.splice(0, 2);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z = Math.max(0, p.z + p.vz * dt);
      p.vz -= 9.5 * dt;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }

    // Audio engine synthesis
    this.audio.updateEngine(
      true,
      this.vehicle.rpmRatio,
      input.throttle,
      Math.abs(this.vehicle.speed),
      input.handbrake,
      this.vehicle.isReversing,
      dt
    );

    // Camera update
    this.camera.update(dt, this.vehicle.x, this.vehicle.y, this.vehicle.rotation, this.vehicle.speed, false);

    // Time limit check
    if (!this.finishLocked && !this.freeDrive && this.currentLevel.timeLimit > 0 && this.elapsedTime >= this.currentLevel.timeLimit) {
      this.finishLocked = true;
      this.audio.playFail();
      this.callbacks.onLevelFailed('time');
    }

    // Parking evaluation
    const evalRes = evaluateParking(
      this.vehicle, spec, this.currentLevel.bay,
      this.currentLevel.posTolerance, this.currentLevel.angleTolerance
    );
    if (!this.finishLocked && !this.freeDrive && evalRes.inBay && evalRes.stoppedOk) {
      this.parkHoldTimer += dt;
      if (Math.floor(this.parkHoldTimer * 5) > Math.floor((this.parkHoldTimer - dt) * 5)) {
        this.audio.playParkTick();
      }
      if (this.parkHoldTimer >= 1.15) {
        this.finishLocked = true;
        this.audio.playVictory();
        this.callbacks.onLevelComplete(this.elapsedTime, this.collisions);
      }
    } else {
      this.parkHoldTimer = Math.max(0, this.parkHoldTimer - dt * 1.8);
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.06) {
      this.hudEmitTimer = 0;
      this.emitHudNow();
    }
  }

  private drawPanoramicBackdrop(url: string, horizonY: number, env: EnvironmentMeta, isGarage = false) {
    const ctx = this.ctx;
    const img = this.imageCache.get(url);

    // Sky fallback gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(120, horizonY + 80));
    skyGrad.addColorStop(0, env.skyTop);
    skyGrad.addColorStop(1, env.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    if (img && img.complete && img.naturalWidth > 0) {
      if (isGarage) {
        // Fill full viewport maintaining aspect ratio cleanly (cover)
        const scale = Math.max(this.width / img.naturalWidth, this.height / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        // Subtle parallax shift as user rotates 360° around the showroom car
        const shift = ((this.camera.yaw / (Math.PI * 2)) * 120) % 120;
        ctx.drawImage(img, (this.width - dw) * 0.5 - shift * 0.25, (this.height - dh) * 0.5, dw, dh);
        return;
      }

      // Seamless horizontal wrap tied to 360° camera yaw!
      const bandH = Math.max(this.height * 0.48, horizonY + 90);
      const scale = bandH / img.naturalHeight;
      const tileW = img.naturalWidth * scale;
      const normYaw = (((this.camera.yaw / (Math.PI * 2)) % 1) + 1) % 1;
      const offsetX = -normYaw * tileW;
      for (let x = offsetX; x < this.width + tileW; x += tileW) {
        ctx.drawImage(img, x, 0, tileW + 1, bandH);
      }
      // Subtle atmospheric blend at horizon
      const fogGrad = ctx.createLinearGradient(0, Math.max(0, bandH - 110), 0, bandH + 40);
      fogGrad.addColorStop(0, 'rgba(0,0,0,0)');
      fogGrad.addColorStop(0.7, env.horizonFog);
      fogGrad.addColorStop(1, env.groundColor);
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, Math.max(0, bandH - 110), this.width, 160);
    }
  }

  private renderShowcase() {
    const ctx = this.ctx;
    const isGarage = this.screenMode === 'garage';
    const env = getEnvironment(this.showcaseEnvId);
    const backdropUrl = isGarage ? GARAGE_BACKDROP_URL : env.backdropUrl;
    const horizonY = this.camera.getHorizonY();

    this.drawPanoramicBackdrop(backdropUrl, horizonY, env, isGarage);

    // Subtle dark vignette for foreground readability
    const vig = ctx.createRadialGradient(
      this.width * 0.5, this.height * 0.55, Math.min(this.width, this.height) * 0.22,
      this.width * 0.5, this.height * 0.55, Math.max(this.width, this.height) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isGarage ? 'rgba(6,9,14,0.45)' : 'rgba(6,9,14,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    // Showroom / menu turntable plinth (pure 2D ellipse projection)
    const center = this.camera.project(0, 0, 0);
    const cx = isGarage ? this.width * 0.5 : this.width * 0.58;
    const cy = isGarage ? this.height * 0.62 : this.height * 0.64;
    const ppm = Math.min(this.width, this.height) * (isGarage ? 0.115 : 0.105) * (this.camera.zoom / 1.4);

    // Floor reflection glow under turntable
    const glow = ctx.createRadialGradient(cx, cy + ppm * 0.18, ppm * 0.4, cx, cy + ppm * 0.18, ppm * 3.8);
    glow.addColorStop(0, isGarage ? 'rgba(245, 158, 11, 0.20)' : 'rgba(56, 189, 248, 0.16)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ppm * 0.2, ppm * 3.8, ppm * 1.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Precision metallic turntable ring
    ctx.strokeStyle = isGarage ? 'rgba(245, 158, 11, 0.48)' : 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ppm * 0.22, ppm * 3.05, ppm * 1.05, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle 360° degree tick marks around turntable
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI * 2) / 36 - this.camera.yaw;
      const major = i % 9 === 0;
      const rx1 = Math.cos(a) * ppm * (major ? 2.86 : 2.95);
      const ry1 = Math.sin(a) * ppm * (major ? 0.98 : 1.01);
      const rx2 = Math.cos(a) * ppm * 3.12;
      const ry2 = Math.sin(a) * ppm * 1.08;
      ctx.strokeStyle = major ? 'rgba(245, 158, 11, 0.8)' : 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + rx1, cy + ppm * 0.22 + ry1);
      ctx.lineTo(cx + rx2, cy + ppm * 0.22 + ry2);
      ctx.stroke();
    }

    // Hero Car rendered smoothly at live 360° angle!
    const spec = getCarSpec(this.showcaseCarId);
    const skin = getCarSkin(this.showcaseSkinId, spec.defaultColor);
    drawCarMultiAngle(ctx, {
      spec,
      skin,
      custom: this.showcaseCustom,
      cx,
      cy,
      ppm,
      relYaw: -this.camera.yaw,
      pitch: this.camera.pitch,
      steerAngle: Math.sin(this.animTime * 0.55) * 0.18,
      headlightsOn: true,
      ambientDarkness: isGarage ? 0.24 : env.ambientDarkness,
    });
    // Keep unused center reference satisfied
    void center;

    if (env.isRainy || env.isSnowy) {
      this.renderWeather(0.016, env);
    }
  }

  private renderGameplay(dt: number) {
    if (!this.currentLevel) return;
    const ctx = this.ctx;
    const lvl = this.currentLevel;
    const env = this.currentEnv;
    const cam = this.camera;

    const horizonY = cam.getHorizonY();

    ctx.save();
    if (this.screenShake > 0.2) {
      ctx.translate(
        (Math.random() - 0.5) * this.screenShake,
        (Math.random() - 0.5) * this.screenShake
      );
    }

    // 1. 360° panoramic skyline backdrop
    this.drawPanoramicBackdrop(env.backdropUrl, horizonY, env, false);

    // 2. Ground plane base below horizon
    ctx.fillStyle = env.groundColor;
    ctx.fillRect(0, horizonY - 2, this.width, this.height - horizonY + 12);

    // 3. Projected asphalt parking lot deck
    const hw = lvl.arenaWidth * 0.5;
    const hh = lvl.arenaHeight * 0.5;
    const lotCorners = [
      cam.project(-hw, -hh, 0),
      cam.project(hw, -hh, 0),
      cam.project(hw, hh, 0),
      cam.project(-hw, hh, 0),
    ];
    ctx.fillStyle = env.roadColor;
    ctx.beginPath();
    ctx.moveTo(lotCorners[0].x, lotCorners[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(lotCorners[i].x, lotCorners[i].y);
    ctx.closePath();
    ctx.fill();

    // Subtle concrete/asphalt expansion grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    const step = 4;
    for (let gx = -Math.floor(hw / step) * step; gx <= hw; gx += step) {
      const a = cam.project(gx, -hh, 0);
      const b = cam.project(gx, hh, 0);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (let gy = -Math.floor(hh / step) * step; gy <= hh; gy += step) {
      const a = cam.project(-hw, gy, 0);
      const b = cam.project(hw, gy, 0);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // Center drive lane dashed markings
    ctx.save();
    ctx.strokeStyle = env.lineColor;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    const laneA = cam.project(-hw + 1.5, 0, 0);
    const laneB = cam.project(hw - 1.5, 0, 0);
    ctx.beginPath(); ctx.moveTo(laneA.x, laneA.y); ctx.lineTo(laneB.x, laneB.y); ctx.stroke();
    ctx.restore();

    // Perimeter curb border
    ctx.strokeStyle = env.curbColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lotCorners[0].x, lotCorners[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(lotCorners[i].x, lotCorners[i].y);
    ctx.closePath();
    ctx.stroke();

    // Wet puddles (rainy environment)
    if (env.hasPuddles) {
      for (const pd of this.puddles) {
        const pc = cam.project(pd.x, pd.y, 0);
        const ppm = cam.getPixelsPerMeter(pd.x, pd.y);
        ctx.fillStyle = 'rgba(148, 197, 255, 0.14)';
        ctx.beginPath();
        ctx.ellipse(pc.x, pc.y, pd.rx * ppm, pd.ry * ppm * Math.sin(cam.pitch), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tire skid marks on ground
    for (const sk of this.skids) {
      const p = cam.project(sk.x, sk.y, 0);
      ctx.fillStyle = `rgba(10,12,16,${sk.alpha})`;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }

    // 4. Parking Bay Floor Decal
    const spec = getCarSpec(this.carId);
    const evalRes = evaluateParking(this.vehicle, spec, lvl.bay, lvl.posTolerance, lvl.angleTolerance);
    this.drawParkingBay(ctx, cam, lvl.bay, evalRes.inBay, evalRes.stoppedOk, env);

    // 5. Optional dynamic guideline curve from car to bay center
    if (this.showGuidelines && cam.mode !== 'interior' && !evalRes.inBay) {
      this.drawGuideline(ctx, cam, lvl.bay);
    }

    // 6. Depth-sorted world objects (Obstacles + Traffic + Player Car)
    type DrawItem = { depth: number; draw: () => void };
    const items: DrawItem[] = [];

    for (const obs of lvl.obstacles) {
      const d = cam.getGroundDepth(obs.x, obs.y);
      if (obs.kind === 'car') {
        const oSpec = getCarSpec(obs.carId ?? 'corolla');
        const oSkin = getCarSkin(undefined, obs.color ?? '#64748b');
        items.push({
          depth: d,
          draw: () => {
            const p = cam.project(obs.x, obs.y, 0);
            if (!p.visible) return;
            drawCachedCarSprite(
              ctx, oSpec, oSkin, p.x, p.y,
              cam.getPixelsPerMeter(obs.x, obs.y),
              obs.rotation - cam.yaw,
              cam.pitch,
              Boolean(env.isNight || env.isIndoor),
              env.ambientDarkness
            );
          },
        });
      } else {
        items.push({
          depth: d,
          draw: () => drawEnvironmentObstacle(ctx, cam, obs, env),
        });
      }
    }

    for (const t of this.traffic) {
      const d = cam.getGroundDepth(t.x, t.y);
      const tSpec = getCarSpec(t.def.carId);
      const tSkin = getCarSkin(undefined, t.def.color);
      items.push({
        depth: d,
        draw: () => {
          const p = cam.project(t.x, t.y, 0);
          if (!p.visible) return;
          drawCachedCarSprite(
            ctx, tSpec, tSkin, p.x, p.y,
            cam.getPixelsPerMeter(t.x, t.y),
            t.rotation - cam.yaw,
            cam.pitch,
            true,
            env.ambientDarkness
          );
        },
      });
    }

    // Player vehicle (hidden from exterior when sitting in Interior Dashboard view)
    if (cam.mode !== 'interior') {
      const pDepth = cam.getGroundDepth(this.vehicle.x, this.vehicle.y);
      const pSkin = getCarSkin(this.skinId, spec.defaultColor);
      items.push({
        depth: pDepth,
        draw: () => {
          const p = cam.project(this.vehicle.x, this.vehicle.y, 0);
          if (!p.visible) return;
          drawCarMultiAngle(ctx, {
            spec,
            skin: pSkin,
            custom: this.custom,
            cx: p.x,
            cy: p.y,
            ppm: cam.getPixelsPerMeter(this.vehicle.x, this.vehicle.y),
            relYaw: this.vehicle.rotation - cam.yaw,
            pitch: cam.pitch,
            steerAngle: this.vehicle.steerAngle,
            wheelSpin: this.vehicle.wheelSpin,
            braking: this.vehicle.isBraking,
            reversing: this.vehicle.isReversing || Boolean(this.touchInput.reverseGear),
            headlightsOn: Boolean(env.isNight || env.isRainy || env.isIndoor || env.isRooftop),
            ambientDarkness: env.ambientDarkness,
          });
        },
      });
    }

    // Painter's algorithm: farthest drawn first
    items.sort((a, b) => b.depth - a.depth);
    for (const item of items) item.draw();

    // 7. Sparks particles
    for (const pt of this.particles) {
      const sp = cam.project(pt.x, pt.y, pt.z);
      ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 8. Rain / Snow atmosphere
    if (env.isRainy || env.isSnowy) {
      this.renderWeather(dt, env);
    }

    // 9. Collision flash vignette
    if (this.vehicle.collisionFlash > 0.02) {
      ctx.fillStyle = `rgba(239, 68, 68, ${this.vehicle.collisionFlash * 0.24})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }

  private drawParkingBay(
    ctx: CanvasRenderingContext2D,
    cam: CameraController,
    bay: LevelData['bay'],
    inBay: boolean,
    stoppedOk: boolean,
    env: EnvironmentMeta
  ) {
    const hw = bay.width * 0.5;
    const hl = bay.length * 0.5;
    const fx = -Math.sin(bay.rotation), fy = -Math.cos(bay.rotation);
    const rx = Math.cos(bay.rotation), ry = -Math.sin(bay.rotation);

    const pts = [
      cam.project(bay.x - rx * hw + fx * hl, bay.y - ry * hw + fy * hl, 0.02),
      cam.project(bay.x + rx * hw + fx * hl, bay.y + ry * hw + fy * hl, 0.02),
      cam.project(bay.x + rx * hw - fx * hl, bay.y + ry * hw - fy * hl, 0.02),
      cam.project(bay.x - rx * hw - fx * hl, bay.y - ry * hw - fy * hl, 0.02),
    ];

    const pulse = 0.55 + Math.sin(this.animTime * 4.5) * 0.25;
    const color = inBay
      ? (stoppedOk ? '#10b981' : '#f59e0b')
      : env.lineColor === '#fde047' ? '#facc15' : '#38bdf8';

    // Fill bay pad
    ctx.fillStyle = inBay
      ? (stoppedOk ? `rgba(16, 185, 129, ${0.22 + pulse * 0.14})` : 'rgba(245, 158, 11, 0.22)')
      : `rgba(56, 189, 248, ${0.10 + pulse * 0.08})`;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fill();

    // Thick border
    ctx.strokeStyle = color;
    ctx.lineWidth = inBay ? 4 : 3;
    ctx.stroke();

    // Center "P" / direction chevron
    const center = cam.project(bay.x, bay.y, 0.04);
    const ppm = cam.getPixelsPerMeter(bay.x, bay.y);
    ctx.fillStyle = color;
    ctx.font = `700 ${Math.max(12, Math.min(28, Math.round(ppm * 0.65)))}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = bay.requirement === 'reverse' ? 'REV' : bay.requirement === 'parallel' ? 'PAR' : 'P';
    ctx.fillText(label, center.x, center.y);

    // Subtle corner beacons rising vertically so bay stays visible even from low 360° angles
    const beaconH = inBay && stoppedOk ? 1.5 : 0.9 + pulse * 0.35;
    for (let i = 0; i < 4; i++) {
      const base = pts[i];
      const top = cam.project(
        bay.x + (i === 1 || i === 2 ? rx : -rx) * hw + (i < 2 ? fx : -fx) * hl,
        bay.y + (i === 1 || i === 2 ? ry : -ry) * hw + (i < 2 ? fy : -fy) * hl,
        beaconH
      );
      ctx.strokeStyle = inBay && stoppedOk ? 'rgba(16,185,129,0.7)' : 'rgba(245,158,11,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(top.x, top.y);
      ctx.stroke();
    }
  }

  private drawGuideline(ctx: CanvasRenderingContext2D, cam: CameraController, bay: LevelData['bay']) {
    const start = cam.project(this.vehicle.x, this.vehicle.y, 0.05);
    const end = cam.project(bay.x, bay.y, 0.05);
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -this.animTime * 28;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.restore();
  }

  private renderWeather(dt: number, env: EnvironmentMeta) {
    const ctx = this.ctx;
    const isRain = Boolean(env.isRainy);
    ctx.save();
    const limit = this.activeQuality === 'balanced' ? 45 : this.weather.length;
    for (let i = 0; i < limit; i++) {
      const w = this.weather[i];
      w.y += w.speed * dt * (isRain ? 1.8 : 0.28);
      w.x += w.drift * dt * (isRain ? 1.2 : 0.35);
      if (w.y > 1) { w.y = -0.05; w.x = Math.random() * 1.15; }
      if (w.x < -0.05) w.x = 1.05;
      const sx = w.x * this.width;
      const sy = w.y * this.height;
      if (isRain) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - w.len * 0.28, sy + w.len);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.65)';
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8 + (i % 3) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
