import { CarInputState, CarSpec, LevelObstacle, ParkingBay, TrafficAgentDef, TrafficAgentState } from './types';

export interface VehiclePhysicsState {
  x: number;
  y: number;
  rotation: number;   // radians; 0 faces UP (-Y), + turns LEFT (CCW)
  speed: number;      // signed m/s (+ forward, - reverse)
  steerAngle: number; // radians; + left, - right
  wheelSpin: number;
  gearIndex: number;  // -1=R, 0=N, 1..5=forward
  rpmRatio: number;
  isBraking: boolean;
  isReversing: boolean;
  isSkidding: boolean;
  collisionCooldown: number;
  collisionFlash: number;
}

export function createInitialVehicleState(x: number, y: number, rotation: number): VehiclePhysicsState {
  return {
    x,
    y,
    rotation,
    speed: 0,
    steerAngle: 0,
    wheelSpin: 0,
    gearIndex: 0,
    rpmRatio: 0.12,
    isBraking: false,
    isReversing: false,
    isSkidding: false,
    collisionCooldown: 0,
    collisionFlash: 0,
  };
}

interface Vec2 {
  x: number;
  y: number;
}

export function getForward2D(rot: number): Vec2 {
  return { x: -Math.sin(rot), y: -Math.cos(rot) };
}

export function getRight2D(rot: number): Vec2 {
  return { x: Math.cos(rot), y: -Math.sin(rot) };
}

function getObbCorners(cx: number, cy: number, width: number, length: number, rot: number): Vec2[] {
  const fwd = getForward2D(rot);
  const right = getRight2D(rot);
  const hw = width * 0.5;
  const hl = length * 0.5;
  return [
    { x: cx + right.x * hw + fwd.x * hl, y: cy + right.y * hw + fwd.y * hl },
    { x: cx - right.x * hw + fwd.x * hl, y: cy - right.y * hw + fwd.y * hl },
    { x: cx - right.x * hw - fwd.x * hl, y: cy - right.y * hw - fwd.y * hl },
    { x: cx + right.x * hw - fwd.x * hl, y: cy + right.y * hw - fwd.y * hl },
  ];
}

function projectCorners(corners: Vec2[], axis: Vec2): [number, number] {
  let min = corners[0].x * axis.x + corners[0].y * axis.y;
  let max = min;
  for (let i = 1; i < 4; i++) {
    const p = corners[i].x * axis.x + corners[i].y * axis.y;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return [min, max];
}

function testObbOverlap(
  aCenter: Vec2,
  aW: number,
  aL: number,
  aRot: number,
  bCenter: Vec2,
  bW: number,
  bL: number,
  bRot: number
): { hit: boolean; mtvX: number; mtvY: number; depth: number; contactX: number; contactY: number } {
  const ra = Math.hypot(aW, aL) * 0.5;
  const rb = Math.hypot(bW, bL) * 0.5;
  const dx = aCenter.x - bCenter.x;
  const dy = aCenter.y - bCenter.y;
  if (dx * dx + dy * dy > (ra + rb) * (ra + rb)) {
    return { hit: false, mtvX: 0, mtvY: 0, depth: 0, contactX: 0, contactY: 0 };
  }

  const aC = getObbCorners(aCenter.x, aCenter.y, aW, aL, aRot);
  const bC = getObbCorners(bCenter.x, bCenter.y, bW, bL, bRot);
  const axes = [getForward2D(aRot), getRight2D(aRot), getForward2D(bRot), getRight2D(bRot)];

  let minOverlap = Infinity;
  let bestAxis: Vec2 = { x: 0, y: 0 };

  for (const axis of axes) {
    const [aMin, aMax] = projectCorners(aC, axis);
    const [bMin, bMax] = projectCorners(bC, axis);
    const overlap = Math.min(aMax, bMax) - Math.max(aMin, bMin);
    if (overlap <= 0) {
      return { hit: false, mtvX: 0, mtvY: 0, depth: 0, contactX: 0, contactY: 0 };
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      bestAxis = axis;
    }
  }

  const sign = dx * bestAxis.x + dy * bestAxis.y < 0 ? -1 : 1;
  return {
    hit: true,
    mtvX: bestAxis.x * sign * minOverlap,
    mtvY: bestAxis.y * sign * minOverlap,
    depth: minOverlap,
    contactX: (aCenter.x + bCenter.x) * 0.5,
    contactY: (aCenter.y + bCenter.y) * 0.5,
  };
}

export function initTrafficAgents(defs: TrafficAgentDef[]): TrafficAgentState[] {
  return defs.map((def) => {
    const dx = def.endX - def.startX;
    const dy = def.endY - def.startY;
    const rot = Math.atan2(-dx, -dy);
    const progress = def.phase;
    return {
      def,
      x: def.startX + dx * progress,
      y: def.startY + dy * progress,
      rotation: rot,
      progress,
      dir: 1,
      wheelPhase: 0,
    };
  });
}

export function stepTrafficAgents(agents: TrafficAgentState[], dt: number) {
  for (const a of agents) {
    const dx = a.def.endX - a.def.startX;
    const dy = a.def.endY - a.def.startY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    a.progress += (a.def.speed / dist) * dt;
    if (a.progress > 1) a.progress -= 1;
    a.x = a.def.startX + dx * a.progress;
    a.y = a.def.startY + dy * a.progress;
    a.rotation = Math.atan2(-dx, -dy);
    a.wheelPhase += a.def.speed * dt * 2.5;
  }
}

export interface PhysicsStepResult {
  collided: boolean;
  impactStrength: number;
  contactX: number;
  contactY: number;
}

export function stepVehiclePhysics(
  state: VehiclePhysicsState,
  spec: CarSpec,
  input: CarInputState,
  obstacles: LevelObstacle[],
  traffic: TrafficAgentState[],
  arenaW: number,
  arenaH: number,
  steerSensitivity: number,
  dt: number
): PhysicsStepResult {
  const safeDt = Math.min(dt, 0.05);
  if (state.collisionCooldown > 0) state.collisionCooldown = Math.max(0, state.collisionCooldown - safeDt);
  if (state.collisionFlash > 0) state.collisionFlash = Math.max(0, state.collisionFlash - safeDt * 2.4);

  let rawSteer = 0;
  if (typeof input.analogSteer === 'number' && Math.abs(input.analogSteer) > 0.01) {
    rawSteer = Math.max(-1, Math.min(1, input.analogSteer));
  } else {
    if (input.left) rawSteer += 1;
    if (input.right) rawSteer -= 1;
  }

  // Speed-dependent steering taper
  const speedRatio = Math.min(1, Math.abs(state.speed) / spec.maxSpeed);
  const maxAllowedSteer = spec.maxSteerAngle * (1 - 0.38 * speedRatio);
  const targetSteer = rawSteer * maxAllowedSteer * Math.max(0.65, Math.min(1.4, steerSensitivity));
  const steerRate = spec.steerSpeed * (Math.abs(targetSteer) < Math.abs(state.steerAngle) ? 1.6 : 1.0);
  const steerDelta = targetSteer - state.steerAngle;
  const maxStep = steerRate * safeDt;
  state.steerAngle += Math.max(-maxStep, Math.min(maxStep, steerDelta));

  let accel = 0;
  state.isBraking = false;
  state.isSkidding = false;

  const wantForward = input.throttle && !input.reverseGear;
  const wantReverse = input.brake || (input.throttle && Boolean(input.reverseGear));

  if (input.handbrake) {
    state.isBraking = true;
    state.isSkidding = Math.abs(state.speed) > 2.2;
    const decel = spec.braking * 1.15;
    if (Math.abs(state.speed) < decel * safeDt) state.speed = 0;
    else state.speed -= Math.sign(state.speed) * decel * safeDt;
  } else if (input.brake && Boolean(input.reverseGear)) {
    // Dedicated brake pedal while in Reverse gear
    state.isBraking = true;
    const decel = spec.braking * 1.05;
    if (Math.abs(state.speed) < decel * safeDt) state.speed = 0;
    else state.speed -= Math.sign(state.speed) * decel * safeDt;
  } else if (wantForward) {
    if (state.speed < -0.25) {
      state.isBraking = true;
      accel = spec.braking;
    } else {
      accel = spec.acceleration * (1 - 0.4 * speedRatio);
    }
  } else if (wantReverse) {
    if (state.speed > 0.25) {
      state.isBraking = true;
      accel = -spec.braking;
    } else {
      accel = -spec.acceleration * 0.62 * (1 - Math.min(1, Math.abs(state.speed) / spec.maxReverse));
    }
  } else {
    const drag = 2.5 + Math.abs(state.speed) * 0.25;
    if (Math.abs(state.speed) < drag * safeDt) state.speed = 0;
    else state.speed -= Math.sign(state.speed) * drag * safeDt;
  }

  state.speed += accel * safeDt;
  state.speed = Math.max(-spec.maxReverse, Math.min(spec.maxSpeed, state.speed));
  state.isReversing = state.speed < -0.08;

  if (Math.abs(state.speed) < 0.08 && !input.throttle && !input.brake) {
    state.gearIndex = 0;
  } else if (state.speed < -0.05) {
    state.gearIndex = -1;
  } else {
    const f = Math.abs(state.speed) / spec.maxSpeed;
    state.gearIndex = f < 0.22 ? 1 : f < 0.44 ? 2 : f < 0.66 ? 3 : f < 0.84 ? 4 : 5;
  }

  if (state.gearIndex === 0) state.rpmRatio = input.throttle ? 0.65 : 0.12;
  else if (state.gearIndex === -1) state.rpmRatio = 0.16 + Math.min(0.84, Math.abs(state.speed) / spec.maxReverse);
  else state.rpmRatio = Math.min(1, 0.2 + ((Math.abs(state.speed) / spec.maxSpeed) * 0.8));

  // Bicycle steering integration
  const omega = (state.speed / spec.wheelbase) * Math.tan(state.steerAngle) * (input.handbrake ? 1.25 : 1.0);
  state.rotation += omega * safeDt;

  const fwd = getForward2D(state.rotation);
  state.x += fwd.x * state.speed * safeDt;
  state.y += fwd.y * state.speed * safeDt;
  state.wheelSpin += state.speed * safeDt * 2.5;

  const hitW = spec.width * 0.94;
  const hitL = spec.length * 0.95;
  let collided = false;
  let maxImpact = 0;
  let contactX = state.x;
  let contactY = state.y;

  // Static obstacles collision
  for (const obs of obstacles) {
    const res = testObbOverlap(
      { x: state.x, y: state.y },
      hitW,
      hitL,
      state.rotation,
      { x: obs.x, y: obs.y },
      obs.width,
      obs.length,
      obs.rotation
    );
    if (res.hit) {
      state.x += res.mtvX * 1.04;
      state.y += res.mtvY * 1.04;
      const impact = Math.min(1, Math.abs(state.speed) / 6.0);
      if (impact > maxImpact) {
        maxImpact = impact;
        contactX = res.contactX;
        contactY = res.contactY;
      }
      state.speed *= -0.22;
      if (Math.abs(state.speed) < 0.2) state.speed = 0;
      if (state.collisionCooldown <= 0 && (impact > 0.08 || res.depth > 0.05)) {
        collided = true;
        state.collisionCooldown = 0.5;
        state.collisionFlash = 1.0;
      }
    }
  }

  // Moving traffic collision
  for (const t of traffic) {
    const res = testObbOverlap(
      { x: state.x, y: state.y },
      hitW,
      hitL,
      state.rotation,
      { x: t.x, y: t.y },
      t.def.width * 0.94,
      t.def.length * 0.94,
      t.rotation
    );
    if (res.hit) {
      state.x += res.mtvX * 1.15;
      state.y += res.mtvY * 1.15;
      const impact = Math.max(0.45, Math.min(1, Math.abs(state.speed) / 5.0 + 0.35));
      if (impact > maxImpact) {
        maxImpact = impact;
        contactX = res.contactX;
        contactY = res.contactY;
      }
      state.speed *= -0.35;
      if (state.collisionCooldown <= 0) {
        collided = true;
        state.collisionCooldown = 0.55;
        state.collisionFlash = 1.0;
      }
    }
  }

  // Perimeter curb wall clamp
  const halfW = arenaW * 0.5 - 0.15;
  const halfH = arenaH * 0.5 - 0.15;
  const margin = Math.max(spec.width, spec.length) * 0.38;
  let wallHit = false;
  if (state.x < -halfW + margin) { state.x = -halfW + margin; wallHit = true; }
  if (state.x > halfW - margin) { state.x = halfW - margin; wallHit = true; }
  if (state.y < -halfH + margin) { state.y = -halfH + margin; wallHit = true; }
  if (state.y > halfH - margin) { state.y = halfH - margin; wallHit = true; }
  if (wallHit) {
    const impact = Math.min(1, Math.abs(state.speed) / 6.0);
    if (impact > maxImpact) maxImpact = impact;
    contactX = state.x;
    contactY = state.y;
    state.speed *= -0.25;
    if (state.collisionCooldown <= 0 && impact > 0.08) {
      collided = true;
      state.collisionCooldown = 0.5;
      state.collisionFlash = 1.0;
    }
  }

  return { collided, impactStrength: Math.max(0.25, maxImpact), contactX, contactY };
}

export function normalizeAngle(a: number): number {
  let res = a % (Math.PI * 2);
  if (res > Math.PI) res -= Math.PI * 2;
  if (res < -Math.PI) res += Math.PI * 2;
  return res;
}

export interface ParkingEvaluation {
  distanceToBay: number;
  positionOk: boolean;
  angleOk: boolean;
  directionOk: boolean;
  stoppedOk: boolean;
  inBay: boolean;
  angleErrorDeg: number;
}

export function evaluateParking(
  state: VehiclePhysicsState,
  spec: CarSpec,
  bay: ParkingBay,
  posTolerance: number,
  angleTolerance: number
): ParkingEvaluation {
  const dx = state.x - bay.x;
  const dy = state.y - bay.y;
  const dist = Math.hypot(dx, dy);

  const bayFwd = getForward2D(bay.rotation);
  const bayRight = getRight2D(bay.rotation);
  const localRight = dx * bayRight.x + dy * bayRight.y;
  const localFwd = dx * bayFwd.x + dy * bayFwd.y;

  const allowedHalfW = Math.max(0.32, (bay.width - spec.width) * 0.5 + posTolerance * 0.65);
  const allowedHalfL = Math.max(0.45, (bay.length - spec.length) * 0.5 + posTolerance * 0.85);
  const positionOk = Math.abs(localRight) <= allowedHalfW && Math.abs(localFwd) <= allowedHalfL;

  const diffFwd = Math.abs(normalizeAngle(state.rotation - bay.rotation));
  const diffRev = Math.abs(normalizeAngle(state.rotation - (bay.rotation + Math.PI)));

  let angleError = Math.min(diffFwd, diffRev);
  let directionOk = true;
  if (bay.requirement === 'forward') {
    angleError = diffFwd;
    directionOk = diffFwd <= Math.PI * 0.5;
  } else if (bay.requirement === 'reverse') {
    angleError = diffRev;
    directionOk = diffRev <= Math.PI * 0.5;
  }

  const angleOk = angleError <= angleTolerance;
  const stoppedOk = Math.abs(state.speed) <= 0.48;
  const inBay = positionOk && angleOk && directionOk;

  return {
    distanceToBay: dist,
    positionOk,
    angleOk,
    directionOk,
    stoppedOk,
    inBay,
    angleErrorDeg: Math.round((angleError * 180) / Math.PI),
  };
}
