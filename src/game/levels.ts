import { CarId, Difficulty, EnvironmentId, LevelData, LevelObstacle, ParkingRequirement, TrafficAgentDef } from './types';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EASY_ENVS: EnvironmentId[] = ['city', 'mall', 'residential', 'hotel', 'airport'];
const NORMAL_ENVS: EnvironmentId[] = ['city', 'mall', 'underground', 'airport', 'hotel', 'residential', 'rainy', 'night', 'snowy'];
const DIFFICULT_ENVS: EnvironmentId[] = ['underground', 'rooftop', 'rainy', 'night', 'snowy', 'city', 'airport', 'mall'];

const TRAFFIC_CARS: CarId[] = [
  'corolla', 'civic', 'alto', 'honda_city', 'bmw_m5',
  'c_class', 'audi_rs7', 'porsche_911', 'range_rover',
  'fortuner', 'tesla_model_s', 'ford_mustang', 'land_cruiser',
];

const TRAFFIC_COLORS = [
  '#f1f5f9', '#64748b', '#1e3a8a', '#991b1b', '#065f46',
  '#1f2937', '#334155', '#e2e8f0', '#b45309', '#0891b2',
];

function parkedCar(rand: () => number, x: number, y: number, rotation: number): LevelObstacle {
  const carId = TRAFFIC_CARS[Math.floor(rand() * TRAFFIC_CARS.length)];
  const color = TRAFFIC_COLORS[Math.floor(rand() * TRAFFIC_COLORS.length)];
  const isSuv = carId === 'land_cruiser' || carId === 'range_rover' || carId === 'fortuner';
  return {
    kind: 'car',
    x,
    y,
    width: isSuv ? 1.98 : carId === 'alto' ? 1.48 : 1.84,
    length: isSuv ? 4.95 : carId === 'alto' ? 3.40 : 4.65,
    rotation,
    color,
    carId,
  };
}

function coneObs(x: number, y: number): LevelObstacle {
  return { kind: 'cone', x, y, width: 0.45, length: 0.45, rotation: 0 };
}

function barrierObs(x: number, y: number, width: number, rotation = 0): LevelObstacle {
  return { kind: 'barrier', x, y, width, length: 0.58, rotation };
}

function pillarObs(x: number, y: number, size = 1.25): LevelObstacle {
  return { kind: 'pillar', x, y, width: size, length: size, rotation: 0 };
}

function planterObs(x: number, y: number, width = 2.6, length = 1.2, rotation = 0): LevelObstacle {
  return { kind: 'planter', x, y, width, length, rotation };
}

function createParkedRow(
  rand: () => number,
  centerX: number,
  rowY: number,
  bayIndex: number,
  totalSlots: number,
  slotWidth: number,
  bayRot: number,
  fillChance: number
): { bayX: number; obstacles: LevelObstacle[] } {
  const obs: LevelObstacle[] = [];
  const startX = centerX - ((totalSlots - 1) * slotWidth) * 0.5;
  const bayX = startX + bayIndex * slotWidth;
  for (let i = 0; i < totalSlots; i++) {
    if (i === bayIndex) continue;
    const isAdj = Math.abs(i - bayIndex) === 1;
    if (isAdj || rand() < fillChance) {
      obs.push(parkedCar(rand, startX + i * slotWidth, rowY, bayRot));
    }
  }
  return { bayX, obstacles: obs };
}

function makeTraffic(
  id: string,
  rand: () => number,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  speed: number
): TrafficAgentDef {
  const carId = TRAFFIC_CARS[Math.floor(rand() * TRAFFIC_CARS.length)];
  const color = TRAFFIC_COLORS[Math.floor(rand() * TRAFFIC_COLORS.length)];
  return {
    id,
    carId,
    color,
    startX,
    startY,
    endX,
    endY,
    speed,
    width: 1.84,
    length: 4.55,
    phase: rand(),
  };
}

function getLevelName(id: number): string {
  const prefixes = [
    'Central Plaza', 'North Court', 'Harbor Lane', 'South Deck', 'Tower Bay',
    'Metro Stop', 'Skyline Pad', 'East Arcade', 'Grand Drive', 'Apex Bay',
    'Station Row', 'Valet Zone', 'Summit Lot', 'Express Bay', 'Master Gate',
  ];
  return `${prefixes[(id * 7) % prefixes.length]} #${id}`;
}

export function generateLevel(id: number): LevelData {
  const clampedId = Math.max(1, Math.min(500, Math.floor(id)));
  const rand = mulberry32(clampedId * 9176 + 2026);

  let difficulty: Difficulty;
  let tier: number;
  if (clampedId <= 150) {
    difficulty = 'easy';
    tier = (clampedId - 1) / 149;
  } else if (clampedId <= 350) {
    difficulty = 'normal';
    tier = (clampedId - 151) / 199;
  } else {
    difficulty = 'difficult';
    tier = (clampedId - 351) / 149;
  }

  const pool =
    difficulty === 'easy' ? EASY_ENVS :
    difficulty === 'normal' ? NORMAL_ENVS : DIFFICULT_ENVS;
  const environmentId = pool[(clampedId + Math.floor(clampedId / 8)) % pool.length];

  const arenaWidth = difficulty === 'easy' ? 30 : difficulty === 'normal' ? 34 : 36;
  const arenaHeight = difficulty === 'easy' ? 22 : difficulty === 'normal' ? 24 : 26;

  // Bay dimensions sized so even Toyota Land Cruiser / Range Rover (5.05m x 2.00m) fit comfortably
  const bayWidth =
    difficulty === 'easy' ? 3.45 - tier * 0.35 :
    difficulty === 'normal' ? 3.08 - tier * 0.24 :
    2.84 - tier * 0.16;
  const bayLength =
    difficulty === 'easy' ? 6.5 - tier * 0.3 :
    difficulty === 'normal' ? 6.2 - tier * 0.2 :
    6.0 - tier * 0.15;

  const posTolerance =
    difficulty === 'easy' ? 0.9 - tier * 0.2 :
    difficulty === 'normal' ? 0.65 - tier * 0.15 :
    0.48 - tier * 0.12;
  const angleTolerance =
    difficulty === 'easy' ? 0.35 - tier * 0.08 :
    difficulty === 'normal' ? 0.26 - tier * 0.06 :
    0.20 - tier * 0.04;

  // Realistic lot speed limit (km/h)
  const speedLimit =
    difficulty === 'easy' ? 30 :
    difficulty === 'normal' ? 25 : 20;

  let startX = 0;
  let startY = 6.5;
  let startRotation = 0;
  let bayX = 0;
  let bayY = -6.0;
  let bayRotation = 0;
  let requirement: ParkingRequirement = 'forward';
  let missionType = 'Forward Bay';
  let objective = 'Drive straight into the highlighted parking bay and stop.';
  const obstacles: LevelObstacle[] = [];
  const traffic: TrafficAgentDef[] = [];

  const mirror = clampedId % 2 === 0 ? 1 : -1;

  if (difficulty === 'easy') {
    const tpl = (clampedId - 1) % 6;
    if (tpl === 0) {
      missionType = 'Straight Park';
      objective = 'Drive straight into the marked bay and stop gently.';
      startX = (rand() - 0.5) * 4;
      startY = 6.2;
      bayX = (rand() - 0.5) * 5;
      bayY = -5.6;
      obstacles.push(coneObs(bayX - bayWidth * 0.68, bayY + 2.5));
      obstacles.push(coneObs(bayX + bayWidth * 0.68, bayY + 2.5));
      obstacles.push(barrierObs(bayX, bayY - bayLength * 0.66, bayWidth + 0.8));
    } else if (tpl === 1) {
      missionType = 'Between Cars';
      objective = 'Steer smoothly between the parked vehicles into the open bay.';
      startX = -5.5 * mirror;
      startY = 6.2;
      const row = createParkedRow(rand, 0, -5.8, 2 + (mirror > 0 ? 0 : -1), 5, bayWidth + 0.8, 0, 0.5 + tier * 0.35);
      bayX = row.bayX;
      bayY = -5.8;
      obstacles.push(...row.obstacles);
      obstacles.push(barrierObs(bayX, bayY - bayLength * 0.68, bayWidth + 0.6));
    } else if (tpl === 2) {
      missionType = 'Cone Lane';
      objective = 'Follow the cone corridor and settle inside the marked space.';
      startX = -8 * mirror;
      startY = 5.5;
      bayX = 7.5 * mirror;
      bayY = -5.5;
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        const cx = startX + (bayX - startX) * t * 0.72;
        const cy = 2.8 - t * 6.5;
        obstacles.push(coneObs(cx - 2.8, cy));
        obstacles.push(coneObs(cx + 2.8, cy));
      }
      obstacles.push(planterObs(bayX - 5.2 * mirror, bayY, 3.0, 1.3));
    } else if (tpl === 3) {
      missionType = 'Simple Reverse';
      objective = 'Reverse carefully into the highlighted bay facing outward.';
      requirement = 'reverse';
      startX = 4.5 * mirror;
      startY = -4.0;
      bayY = 5.5;
      const row = createParkedRow(rand, 0, 5.5, 2, 5, bayWidth + 0.9, 0, 0.55);
      bayX = row.bayX;
      obstacles.push(...row.obstacles);
    } else if (tpl === 4) {
      missionType = 'Angled Bay';
      objective = 'Align your vehicle smoothly with the diagonal parking bay.';
      startX = -7.5 * mirror;
      startY = 6.0;
      bayX = 5.5 * mirror;
      bayY = -5.0;
      bayRotation = -0.36 * mirror;
      obstacles.push(planterObs(-8.5 * mirror, -5.5, 3.2, 1.4));
      obstacles.push(parkedCar(rand, bayX + 4.4 * mirror, bayY - 0.8, bayRotation));
    } else {
      missionType = 'Corner Bay';
      objective = 'Curve around the island planter and park inside the bay.';
      startX = -9.5 * mirror;
      startY = 6.0;
      bayX = 9.0 * mirror;
      bayY = -4.5;
      bayRotation = -Math.PI * 0.5 * mirror;
      obstacles.push(planterObs(0, 1.0, 5.0, 1.5));
      obstacles.push(coneObs(4.5 * mirror, -4.5));
    }
  } else if (difficulty === 'normal') {
    const tpl = (clampedId - 151) % 6;
    if (tpl === 0) {
      missionType = 'Parallel Park';
      objective = 'Slide smoothly into the parallel kerbside bay between both cars.';
      requirement = 'parallel';
      startX = -3.0 * mirror;
      startY = 5.8;
      bayX = 8.0 * mirror;
      bayY = -1.0;
      const gap = bayLength + 0.95 - tier * 0.3;
      obstacles.push(parkedCar(rand, bayX, bayY - gap, 0));
      obstacles.push(parkedCar(rand, bayX, bayY + gap, 0));
      obstacles.push(barrierObs(bayX + 2.8 * mirror, bayY, bayLength * 2.8, Math.PI * 0.5));
      if (clampedId > 165) {
        traffic.push(makeTraffic('t1', rand, -3.5 * mirror, -9, -3.5 * mirror, 9, 3.8 + tier * 1.4));
      }
    } else if (tpl === 1) {
      missionType = 'Reverse Slot';
      objective = 'Back between the parked cars while watching crossing traffic.';
      requirement = 'reverse';
      startX = -7.5 * mirror;
      startY = 1.5;
      startRotation = -Math.PI * 0.48 * mirror;
      const row = createParkedRow(rand, 0, -6.5, 2 + (rand() > 0.5 ? 1 : -1), 6, bayWidth + 0.5, 0, 0.85);
      bayX = row.bayX;
      bayY = -6.5;
      obstacles.push(...row.obstacles);
      if (clampedId > 170) {
        traffic.push(makeTraffic('t1', rand, -13, 1.8, 13, 1.8, 3.4 + tier * 1.6));
      }
    } else if (tpl === 2) {
      missionType = 'Narrow Lane';
      objective = 'Thread through the narrow barrier chicane without hitting walls.';
      startX = -10.5 * mirror;
      startY = 7.0;
      bayX = 9.5 * mirror;
      bayY = -6.5;
      obstacles.push(barrierObs(-4.0 * mirror, 2.2, 8.5, 0));
      obstacles.push(barrierObs(4.5 * mirror, -1.8, 8.5, 0));
      obstacles.push(parkedCar(rand, bayX - 3.6 * mirror, bayY, 0));
      obstacles.push(parkedCar(rand, bayX + 3.6 * mirror, bayY, 0));
    } else if (tpl === 3) {
      missionType = 'Crossing Traffic';
      objective = 'Wait for a safe gap in moving traffic, then park cleanly.';
      startX = 0;
      startY = 8.2;
      bayX = (rand() - 0.5) * 8;
      bayY = -7.2;
      traffic.push(makeTraffic('t1', rand, -14, -1.2, 14, -1.2, 3.9 + tier * 1.8));
      traffic.push(makeTraffic('t2', rand, 14, 2.8, -14, 2.8, 3.5 + tier * 1.5));
      obstacles.push(parkedCar(rand, bayX - (bayWidth + 0.65), bayY, 0));
      obstacles.push(parkedCar(rand, bayX + (bayWidth + 0.65), bayY, 0));
    } else if (tpl === 4) {
      missionType = 'Multi-Turn Lot';
      objective = 'Navigate around the concrete columns and claim the corner bay.';
      startX = -11 * mirror;
      startY = 7.2;
      bayX = 9.5 * mirror;
      bayY = -7.0;
      obstacles.push(pillarObs(-5 * mirror, 2.2, 1.35));
      obstacles.push(pillarObs(3 * mirror, 2.2, 1.35));
      obstacles.push(pillarObs(-1 * mirror, -3.2, 1.35));
      obstacles.push(planterObs(6.5 * mirror, 4.5, 3.4, 1.3));
      obstacles.push(parkedCar(rand, bayX - (bayWidth + 0.55) * mirror, bayY, 0));
    } else {
      missionType = 'Express Timed';
      objective = 'Beat the countdown clock while observing the speed limit.';
      requirement = rand() > 0.5 ? 'reverse' : 'forward';
      startX = -11 * mirror;
      startY = 6.5;
      bayX = 10 * mirror;
      bayY = -6.0;
      obstacles.push(barrierObs(0, 0.5, 7.5, 0));
      obstacles.push(coneObs(-5 * mirror, -2.5));
      obstacles.push(coneObs(5 * mirror, -2.5));
      traffic.push(makeTraffic('t1', rand, -13, -1.5, 13, -1.5, 4.0 + tier * 1.2));
    }
  } else {
    // DIFFICULT: Levels 351–500
    const tpl = (clampedId - 351) % 6;
    if (tpl === 0) {
      missionType = 'Tight Parallel';
      objective = 'Fit inside a tight parallel bay while dodging active lane traffic.';
      requirement = 'parallel';
      startX = -3.8 * mirror;
      startY = 6.8;
      bayX = 9.2 * mirror;
      bayY = -1.2;
      const tightGap = bayLength + 0.48 - tier * 0.12;
      obstacles.push(parkedCar(rand, bayX, bayY - tightGap, 0));
      obstacles.push(parkedCar(rand, bayX, bayY + tightGap, 0));
      obstacles.push(barrierObs(bayX + 2.6 * mirror, bayY, bayLength * 3.0, Math.PI * 0.5));
      traffic.push(makeTraffic('t1', rand, -4.5 * mirror, -10, -4.5 * mirror, 10, 4.8 + tier * 1.8));
      obstacles.push(pillarObs(-10.5 * mirror, -4, 1.35));
      obstacles.push(pillarObs(-10.5 * mirror, 4, 1.35));
    } else if (tpl === 1) {
      missionType = 'Garage Reverse';
      objective = 'Reverse carefully between concrete columns into the narrow bay.';
      requirement = 'reverse';
      startX = -10.5 * mirror;
      startY = 4.2;
      startRotation = -Math.PI * 0.3 * mirror;
      bayX = 8.5 * mirror;
      bayY = -7.2;
      obstacles.push(pillarObs(-4 * mirror, 2.0, 1.4));
      obstacles.push(pillarObs(3.5 * mirror, 2.0, 1.4));
      obstacles.push(pillarObs(-1 * mirror, -3.5, 1.4));
      obstacles.push(pillarObs(bayX - bayWidth * 0.72, bayY, 1.0));
      obstacles.push(pillarObs(bayX + bayWidth * 0.72, bayY, 1.0));
      traffic.push(makeTraffic('t1', rand, -14, -1.0, 14, -1.0, 4.6 + tier * 1.6));
    } else if (tpl === 2) {
      missionType = 'Slalom Course';
      objective = 'Thread the tight slalom gates and center cleanly in the bay.';
      startX = -12.5 * mirror;
      startY = 7.5;
      bayX = 11.5 * mirror;
      bayY = -7.2;
      obstacles.push(coneObs(-7.5 * mirror, 3.5));
      obstacles.push(coneObs(-7.5 * mirror, -1.2));
      obstacles.push(coneObs(-2.0 * mirror, -3.5));
      obstacles.push(coneObs(-2.0 * mirror, 1.2));
      obstacles.push(coneObs(4.0 * mirror, 3.2));
      obstacles.push(coneObs(4.0 * mirror, -1.5));
      obstacles.push(barrierObs(bayX - bayWidth * 0.78, bayY, 1.0, Math.PI * 0.5));
      obstacles.push(barrierObs(bayX + bayWidth * 0.78, bayY, 1.0, Math.PI * 0.5));
    } else if (tpl === 3) {
      missionType = 'Rush Hour Grid';
      objective = 'Cross three lanes of moving traffic and park with minimal hits.';
      startX = 0;
      startY = 9.0;
      bayX = (rand() - 0.5) * 10;
      bayY = -8.2;
      traffic.push(makeTraffic('t1', rand, -15, -3.2, 15, -3.2, 5.0 + tier * 1.8));
      traffic.push(makeTraffic('t2', rand, 15, 0.4, -15, 0.4, 4.6 + tier * 2.0));
      traffic.push(makeTraffic('t3', rand, -15, 4.0, 15, 4.0, 4.3 + tier * 1.7));
      obstacles.push(parkedCar(rand, bayX - (bayWidth + 0.4), bayY, 0));
      obstacles.push(parkedCar(rand, bayX + (bayWidth + 0.4), bayY, 0));
    } else if (tpl === 4) {
      missionType = 'Alley Reverse';
      objective = 'Back around the blind barrier corner and align in the slot.';
      requirement = 'reverse';
      startX = 10.5 * mirror;
      startY = 7.0;
      startRotation = Math.PI * 0.5 * mirror;
      bayX = -9.5 * mirror;
      bayY = -7.2;
      obstacles.push(barrierObs(0, 1.5, 13.0, 0));
      obstacles.push(pillarObs(-3.5 * mirror, -4.0, 1.45));
      obstacles.push(parkedCar(rand, bayX + (bayWidth + 0.45) * mirror, bayY, 0));
      obstacles.push(parkedCar(rand, bayX - (bayWidth + 0.45) * mirror, bayY, 0));
    } else {
      missionType = 'Master Precision';
      objective = 'Zero margin for error: clear traffic and lock into the precision bay.';
      requirement = rand() > 0.45 ? 'reverse' : 'forward';
      startX = -12 * mirror;
      startY = 7.8;
      bayX = 10.5 * mirror;
      bayY = -7.5;
      bayRotation = requirement === 'reverse' ? 0.14 * mirror : -0.14 * mirror;
      obstacles.push(pillarObs(-5.5 * mirror, 3.0, 1.35));
      obstacles.push(pillarObs(1.5 * mirror, -2.5, 1.35));
      obstacles.push(planterObs(-4 * mirror, -6.8, 3.8, 1.4));
      obstacles.push(parkedCar(rand, bayX - (bayWidth + 0.45) * mirror, bayY, bayRotation));
      traffic.push(makeTraffic('t1', rand, -15, 0.5, 15, 0.5, 5.2 + tier * 1.5));
    }
  }

  // Filter out any accidental overlap with spawn or bay center
  const safeObstacles = obstacles.filter((o) => {
    const ds = Math.hypot(o.x - startX, o.y - startY);
    const db = Math.hypot(o.x - bayX, o.y - bayY);
    return ds > 3.2 && db > (o.kind === 'barrier' ? 1.9 : 2.15);
  });

  const timeLimit =
    difficulty === 'easy' ? 0 :
    difficulty === 'normal' ? Math.round(90 - tier * 18) :
    Math.round(75 - tier * 16);
  const parTime =
    difficulty === 'easy' ? 24 - Math.round(tier * 5) :
    difficulty === 'normal' ? 32 - Math.round(tier * 6) :
    38 - Math.round(tier * 8);
  const maxCollisions =
    difficulty === 'easy' ? 99 :
    difficulty === 'normal' ? 5 : 3;
  const coinReward =
    difficulty === 'easy' ? 100 + Math.floor(clampedId / 10) * 6 :
    difficulty === 'normal' ? 190 + Math.floor((clampedId - 150) / 10) * 10 :
    320 + Math.floor((clampedId - 350) / 10) * 14;

  return {
    id: clampedId,
    name: getLevelName(clampedId),
    difficulty,
    environmentId,
    missionType,
    objective,
    arenaWidth,
    arenaHeight,
    startX,
    startY,
    startRotation,
    bay: {
      x: bayX,
      y: bayY,
      width: bayWidth,
      length: bayLength,
      rotation: bayRotation,
      requirement,
    },
    obstacles: safeObstacles,
    traffic,
    timeLimit,
    parTime,
    speedLimit,
    maxCollisions,
    posTolerance,
    angleTolerance,
    coinReward,
  };
}

let cachedLevels: LevelData[] | null = null;
export function getAllLevels(): LevelData[] {
  if (!cachedLevels) {
    cachedLevels = Array.from({ length: 500 }, (_, i) => generateLevel(i + 1));
  }
  return cachedLevels;
}

export function getLevelById(id: number): LevelData {
  const all = getAllLevels();
  return all[Math.max(0, Math.min(499, id - 1))];
}

export function createFreeDriveLevel(environmentId: EnvironmentId): LevelData {
  return {
    id: 0,
    name: 'Free Drive Lot',
    difficulty: 'easy',
    environmentId,
    missionType: 'Practice',
    objective: 'Explore freely, rotate the 360° camera, and practice precision parking.',
    arenaWidth: 38,
    arenaHeight: 26,
    startX: -8,
    startY: 7,
    startRotation: 0,
    bay: { x: 8, y: -6, width: 3.4, length: 6.5, rotation: 0, requirement: 'any' },
    obstacles: [
      coneObs(-2, 2), coneObs(-2, -2), coneObs(-2, -6),
      parkedCar(() => 0.2, 8, 2, 0),
      parkedCar(() => 0.7, 13, -6, 0),
      planterObs(-12, -6, 4.0, 1.5),
    ],
    traffic: [
      makeTraffic('fd1', () => 0.3, -15, 0.5, 15, 0.5, 3.6),
    ],
    timeLimit: 0,
    parTime: 60,
    speedLimit: 40,
    maxCollisions: 999,
    posTolerance: 0.9,
    angleTolerance: 0.4,
    coinReward: 0,
  };
}
