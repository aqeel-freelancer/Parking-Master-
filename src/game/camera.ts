import { CameraViewMode } from './types';

export interface ProjectedPoint {
  x: number;
  y: number;
  depth: number; // positive = further away from camera
  scale: number; // perspective scale factor
  visible: boolean;
}

export const CAMERA_MODES: CameraViewMode[] = [
  'follow',
  'rear',
  'front',
  'side_left',
  'side_right',
  'orbit',
  'interior',
];

export const CAMERA_MODE_LABELS: Record<CameraViewMode, string> = {
  follow: '360° Follow',
  rear: 'Rear Cam',
  front: 'Front Cam',
  side_left: 'Left Side',
  side_right: 'Right Side',
  orbit: 'Free Orbit',
  interior: 'Dashboard',
};

/**
 * Pure 2D mathematical 360-degree rotatable multi-angle camera controller.
 * Uses oblique/perspective projection onto HTML5 Canvas 2D — ZERO WebGL/Three.js.
 */
export class CameraController {
  public mode: CameraViewMode = 'follow';
  public yaw = 0;            // radians around world vertical axis (0 = looking north / -Y)
  public targetYaw = 0;
  public pitch = 0.56;       // elevation angle in radians (0.28 low hero .. 1.05 high overview)
  public targetPitch = 0.56;
  public zoom = 1.0;         // zoom multiplier (0.55 .. 2.2)
  public targetZoom = 1.0;
  public focusX = 0;         // world X target
  public focusY = 0;         // world Y target
  public userYawOffset = 0;  // added by drag-to-rotate in follow mode
  public basePixelsPerMeter = 42;
  public fovDistance = 38;   // pseudo-perspective focal distance in world meters

  private autoYawCooldown = 0;
  private screenCx = 640;
  private screenCy = 400;
  private screenH = 720;

  public setViewport(width: number, height: number) {
    this.screenCx = width * 0.5;
    this.screenH = height;
    // Place ground focus slightly lower when horizon skyline is visible
    this.screenCy = this.mode === 'interior' ? height * 0.56 : height * 0.58;
    const minDim = Math.min(width, height);
    this.basePixelsPerMeter = Math.max(24, Math.min(54, minDim * 0.056));
  }

  public setMode(mode: CameraViewMode) {
    this.mode = mode;
    if (mode === 'follow') {
      this.targetPitch = 0.54;
      this.targetZoom = 1.0;
      this.userYawOffset = 0;
    } else if (mode === 'rear') {
      this.targetPitch = 0.34;
      this.targetZoom = 1.25;
      this.userYawOffset = 0;
    } else if (mode === 'front') {
      this.targetPitch = 0.30;
      this.targetZoom = 1.25;
    } else if (mode === 'side_left' || mode === 'side_right') {
      this.targetPitch = 0.28;
      this.targetZoom = 1.3;
    } else if (mode === 'orbit') {
      this.targetPitch = 0.42;
      this.targetZoom = 1.15;
    } else if (mode === 'interior') {
      this.targetPitch = 0.16;
      this.targetZoom = 1.7;
    }
  }

  public cycleMode(): CameraViewMode {
    const idx = CAMERA_MODES.indexOf(this.mode);
    const next = CAMERA_MODES[(idx + 1) % CAMERA_MODES.length];
    this.setMode(next);
    return next;
  }

  public dragRotate(deltaPxX: number, deltaPxY: number, isShowcase = false) {
    const yawSpeed = 0.0075;
    const pitchSpeed = 0.0038;
    if (isShowcase) {
      this.targetYaw -= deltaPxX * yawSpeed;
      this.targetPitch = Math.max(0.18, Math.min(0.85, this.targetPitch + deltaPxY * pitchSpeed));
      this.autoYawCooldown = 2.8;
      return;
    }
    if (this.mode === 'follow') {
      this.userYawOffset -= deltaPxX * yawSpeed;
      this.autoYawCooldown = 2.5;
    } else if (this.mode === 'orbit' || this.mode === 'front' || this.mode === 'rear' || this.mode === 'side_left' || this.mode === 'side_right') {
      this.mode = 'orbit';
      this.targetYaw -= deltaPxX * yawSpeed;
    }
    this.targetPitch = Math.max(0.22, Math.min(0.95, this.targetPitch + deltaPxY * pitchSpeed));
  }

  public addZoom(delta: number) {
    this.targetZoom = Math.max(0.6, Math.min(2.15, this.targetZoom + delta));
  }

  public setZoom(zoom: number) {
    this.targetZoom = Math.max(0.6, Math.min(2.15, zoom));
  }

  public update(
    dt: number,
    carX: number,
    carY: number,
    carRotation: number,
    carSpeed: number,
    isShowcase: boolean,
    showcaseOrbitSpeed = 0.24
  ) {
    const safeDt = Math.min(dt, 0.05);
    const smooth = 1 - Math.exp(-safeDt * 7.5);
    const posSmooth = 1 - Math.exp(-safeDt * 9.0);

    if (isShowcase) {
      this.focusX += (0 - this.focusX) * posSmooth;
      this.focusY += (0 - this.focusY) * posSmooth;
      if (this.autoYawCooldown > 0) {
        this.autoYawCooldown = Math.max(0, this.autoYawCooldown - safeDt);
      } else {
        this.targetYaw += showcaseOrbitSpeed * safeDt;
      }
      this.yaw += normalizeAngleDiff(this.targetYaw - this.yaw) * smooth;
      this.pitch += (this.targetPitch - this.pitch) * smooth;
      this.zoom += (this.targetZoom - this.zoom) * smooth;
      return;
    }

    // Track car center (slightly lead ahead when moving forward/backward)
    const fwdX = -Math.sin(carRotation);
    const fwdY = -Math.cos(carRotation);
    const lead = this.mode === 'interior' ? 4.2 : Math.max(-1.2, Math.min(2.2, carSpeed * 0.35));
    const goalX = carX + fwdX * lead;
    const goalY = carY + fwdY * lead;
    this.focusX += (goalX - this.focusX) * posSmooth;
    this.focusY += (goalY - this.focusY) * posSmooth;

    if (this.mode === 'follow') {
      if (this.autoYawCooldown > 0) {
        this.autoYawCooldown = Math.max(0, this.autoYawCooldown - safeDt);
      } else {
        this.userYawOffset *= Math.exp(-safeDt * 1.4);
      }
      this.targetYaw = carRotation + this.userYawOffset;
    } else if (this.mode === 'rear' || this.mode === 'interior') {
      this.targetYaw = carRotation;
    } else if (this.mode === 'front') {
      this.targetYaw = carRotation + Math.PI;
    } else if (this.mode === 'side_left') {
      this.targetYaw = carRotation - Math.PI * 0.5;
    } else if (this.mode === 'side_right') {
      this.targetYaw = carRotation + Math.PI * 0.5;
    }

    this.yaw += normalizeAngleDiff(this.targetYaw - this.yaw) * (this.mode === 'interior' ? 1 - Math.exp(-safeDt * 14) : smooth);
    this.pitch += (this.targetPitch - this.pitch) * smooth;
    this.zoom += (this.targetZoom - this.zoom) * smooth;
  }

  /**
   * Projects a world coordinate (wx, wy on ground plane, wz height up in meters)
   * onto 2D screen canvas coordinates matching the current 360-degree yaw, pitch, and zoom.
   *
   * Coordinate convention (matches physics.ts):
   * +X right, +Y down on ground, rotation=0 faces -Y (UP/NORTH).
   */
  public project(wx: number, wy: number, wz = 0): ProjectedPoint {
    const dx = wx - this.focusX;
    const dy = wy - this.focusY;

    // Rotate ground plane so camera yaw aligns with looking along -Y
    // Matches physics.ts: fwd = (-sin rot, -cos rot), right = (cos rot, -sin rot).
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    const rx = dx * c - dy * s;
    const ry = dx * s + dy * c; // negative ry = forward/into screen (away from viewer)

    const cosP = Math.cos(this.pitch);
    const sinP = Math.sin(this.pitch);

    // Depth away from camera (positive = farther away into the screen)
    const depth = -ry * cosP - wz * sinP;
    const fov = this.fovDistance;
    const safeDenom = Math.max(4.5, fov + depth);
    const persp = fov / safeDenom;

    // Screen-space Y displacement: ground ry projects with sinP, height wz lifts upward
    const syWorld = ry * sinP - wz * cosP;
    const ppm = this.basePixelsPerMeter * this.zoom * persp;

    return {
      x: this.screenCx + rx * ppm,
      y: this.screenCy + syWorld * ppm,
      depth,
      scale: persp * this.zoom,
      visible: depth > -fov + 3.5,
    };
  }

  /** Depth helper (larger = draw first / further back) */
  public getGroundDepth(wx: number, wy: number): number {
    const dx = wx - this.focusX;
    const dy = wy - this.focusY;
    const s = Math.sin(this.yaw);
    const c = Math.cos(this.yaw);
    const ry = dx * s + dy * c;
    return -ry;
  }

  /** Screen-space scale factor (pixels per meter) at a world point */
  public getPixelsPerMeter(wx: number, wy: number): number {
    return this.basePixelsPerMeter * this.project(wx, wy, 0).scale;
  }

  /** Normalized yaw in degrees 0..359 */
  public getYawDeg(): number {
    const deg = ((-this.yaw * 180) / Math.PI) % 360;
    return Math.round((deg + 360) % 360);
  }

  /** Returns Y position of horizon line on screen for seamless sky panorama blending */
  public getHorizonY(): number {
    const t = (this.pitch - 0.16) / (0.95 - 0.16);
    const clamped = Math.max(0, Math.min(1, t));
    return this.screenH * (0.44 - clamped * 0.28);
  }
}

export function normalizeAngleDiff(diff: number): number {
  let d = diff % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
