import { EnvironmentId, EnvironmentMeta, LevelObstacle } from './types';
import { CameraController } from './camera';

export const GARAGE_BACKDROP_URL = '/src/assets/images/bg_garage_showroom_1797742870671.jpg';
export const CITY_DAY_BACKDROP_URL = '/src/assets/images/bg_city_day_1797742871155.jpg';
export const CITY_NIGHT_BACKDROP_URL = '/src/assets/images/bg_city_night_1797742874268.jpg';
export const RAINY_BACKDROP_URL = '/src/assets/images/bg_rainy_sky_1797742873631.jpg';
export const SNOWY_BACKDROP_URL = '/src/assets/images/bg_snowy_mountains_1797742873955.jpg';
export const ROOFTOP_BACKDROP_URL = '/src/assets/images/bg_rooftop_sunset_1797742872172.jpg';

export const ENVIRONMENTS: EnvironmentMeta[] = [
  {
    id: 'city',
    name: 'Modern City Parking',
    subtitle: 'Glass skyscrapers, sunlit asphalt',
    price: 0,
    backdropUrl: CITY_DAY_BACKDROP_URL,
    skyTop: '#38bdf8',
    skyBottom: '#dbeafe',
    horizonFog: '#cbd5e1',
    groundColor: '#1e242e',
    roadColor: '#363d48',
    roadSecondary: '#2d333d',
    lineColor: '#f8fafc',
    curbColor: '#94a3b8',
    buildingColor: '#475569',
    buildingAccent: '#93c5fd',
    roofColor: '#334155',
    treeColor: '#2d6a4f',
    ambientDarkness: 0.0,
  },
  {
    id: 'mall',
    name: 'Shopping Mall Plaza',
    subtitle: 'Wide pedestrian bays & bright stripes',
    price: 0,
    backdropUrl: CITY_DAY_BACKDROP_URL,
    skyTop: '#60a5fa',
    skyBottom: '#e0f2fe',
    horizonFog: '#d1d5db',
    groundColor: '#2a303a',
    roadColor: '#404752',
    roadSecondary: '#353b45',
    lineColor: '#fde047',
    curbColor: '#cbd5e1',
    buildingColor: '#64748b',
    buildingAccent: '#fef08a',
    roofColor: '#475569',
    treeColor: '#3a7d44',
    ambientDarkness: 0.02,
  },
  {
    id: 'underground',
    name: 'Underground Garage',
    subtitle: 'Concrete columns & linear LED strips',
    price: 550,
    backdropUrl: GARAGE_BACKDROP_URL,
    skyTop: '#0b0e14',
    skyBottom: '#1c2330',
    horizonFog: '#141923',
    groundColor: '#181c23',
    roadColor: '#2b313c',
    roadSecondary: '#232832',
    lineColor: '#f59e0b',
    curbColor: '#eab308',
    buildingColor: '#333b48',
    buildingAccent: '#fbbf24',
    roofColor: '#1f2530',
    treeColor: '#334155',
    ambientDarkness: 0.28,
    isIndoor: true,
  },
  {
    id: 'airport',
    name: 'Airport Terminal Lot',
    subtitle: 'High-capacity tarmac & yellow taxi lines',
    price: 650,
    backdropUrl: CITY_DAY_BACKDROP_URL,
    skyTop: '#2563eb',
    skyBottom: '#bfdbfe',
    horizonFog: '#cbd5e1',
    groundColor: '#1f2937',
    roadColor: '#38404b',
    roadSecondary: '#2f3742',
    lineColor: '#facc15',
    curbColor: '#e2e8f0',
    buildingColor: '#526071',
    buildingAccent: '#38bdf8',
    roofColor: '#334155',
    treeColor: '#3f6212',
    ambientDarkness: 0.04,
  },
  {
    id: 'hotel',
    name: 'Luxury Hotel Courtyard',
    subtitle: 'Architectural stone pavers & valet bays',
    price: 0,
    backdropUrl: ROOFTOP_BACKDROP_URL,
    skyTop: '#1e3a8a',
    skyBottom: '#fdba74',
    horizonFog: '#475569',
    groundColor: '#262320',
    roadColor: '#443f3a',
    roadSecondary: '#39342f',
    lineColor: '#f5d0a9',
    curbColor: '#d6c6b2',
    buildingColor: '#57534e',
    buildingAccent: '#fde68a',
    roofColor: '#292524',
    treeColor: '#1e5631',
    ambientDarkness: 0.14,
  },
  {
    id: 'residential',
    name: 'Residential Street',
    subtitle: 'Quiet neighborhood trees & kerbside bays',
    price: 0,
    backdropUrl: CITY_DAY_BACKDROP_URL,
    skyTop: '#38bdf8',
    skyBottom: '#fef3c7',
    horizonFog: '#cbd5e1',
    groundColor: '#2a3a2d',
    roadColor: '#3e434a',
    roadSecondary: '#34393f',
    lineColor: '#f1f5f9',
    curbColor: '#a8a29e',
    buildingColor: '#78716c',
    buildingAccent: '#fed7aa',
    roofColor: '#57534e',
    treeColor: '#2b7a3d',
    ambientDarkness: 0.0,
  },
  {
    id: 'rooftop',
    name: 'Rooftop Sky Deck',
    subtitle: 'Golden-hour skyline perimeter parking',
    price: 800,
    backdropUrl: ROOFTOP_BACKDROP_URL,
    skyTop: '#1e1b4b',
    skyBottom: '#fb923c',
    horizonFog: '#3b2b3d',
    groundColor: '#1f232c',
    roadColor: '#373e4c',
    roadSecondary: '#2f3542',
    lineColor: '#fcd34d',
    curbColor: '#cbd5e1',
    buildingColor: '#334155',
    buildingAccent: '#f97316',
    roofColor: '#1e293b',
    treeColor: '#2f6a4f',
    ambientDarkness: 0.18,
    isRooftop: true,
  },
  {
    id: 'night',
    name: 'Night City Parking',
    subtitle: 'Illuminated skyline & halogen streetlamps',
    price: 900,
    backdropUrl: CITY_NIGHT_BACKDROP_URL,
    skyTop: '#020617',
    skyBottom: '#1e293b',
    horizonFog: '#0f172a',
    groundColor: '#0b0f17',
    roadColor: '#1e2430',
    roadSecondary: '#171c26',
    lineColor: '#f8fafc',
    curbColor: '#475569',
    buildingColor: '#1e293b',
    buildingAccent: '#38bdf8',
    roofColor: '#0f172a',
    treeColor: '#14332a',
    ambientDarkness: 0.44,
    isNight: true,
  },
  {
    id: 'rainy',
    name: 'Rainy City Lot',
    subtitle: 'Wet reflections, puddles & storm clouds',
    price: 950,
    backdropUrl: RAINY_BACKDROP_URL,
    skyTop: '#0f172a',
    skyBottom: '#334155',
    horizonFog: '#1e293b',
    groundColor: '#141922',
    roadColor: '#222833',
    roadSecondary: '#1b2029',
    lineColor: '#e2e8f0',
    curbColor: '#64748b',
    buildingColor: '#334155',
    buildingAccent: '#60a5fa',
    roofColor: '#1e293b',
    treeColor: '#1f4d3b',
    ambientDarkness: 0.30,
    isRainy: true,
    hasPuddles: true,
  },
  {
    id: 'snowy',
    name: 'Snowy Alpine Lot',
    subtitle: 'Frosted tarmac & mountain horizon',
    price: 1100,
    backdropUrl: SNOWY_BACKDROP_URL,
    skyTop: '#60a5fa',
    skyBottom: '#f1f5f9',
    horizonFog: '#dbeafe',
    groundColor: '#d4dce6',
    roadColor: '#4b5563',
    roadSecondary: '#3f4856',
    lineColor: '#f8fafc',
    curbColor: '#e2e8f0',
    buildingColor: '#64748b',
    buildingAccent: '#e0f2fe',
    roofColor: '#e2e8f0',
    treeColor: '#1e4635',
    ambientDarkness: 0.08,
    isSnowy: true,
  },
];

export function getEnvironment(id: EnvironmentId): EnvironmentMeta {
  return ENVIRONMENTS.find((e) => e.id === id) ?? ENVIRONMENTS[0];
}

export const getEnvironmentMeta = getEnvironment;

// Helper to draw a projected 3D box (pure 2D Canvas math, zero WebGL!)
export function drawProjectedBox(
  ctx: CanvasRenderingContext2D,
  cam: CameraController,
  cx: number,
  cy: number,
  width: number,
  length: number,
  height: number,
  rot: number,
  colors: {
    top: string;
    front: string;
    side: string;
    stroke?: string;
  },
  zBase = 0
) {
  const hw = width * 0.5;
  const hl = length * 0.5;
  const fx = -Math.sin(rot), fy = -Math.cos(rot);
  const rx = Math.cos(rot), ry = -Math.sin(rot);

  const corners = [
    { wx: cx - rx * hw + fx * hl, wy: cy - ry * hw + fy * hl }, // FL
    { wx: cx + rx * hw + fx * hl, wy: cy + ry * hw + fy * hl }, // FR
    { wx: cx + rx * hw - fx * hl, wy: cy + ry * hw - fy * hl }, // BR
    { wx: cx - rx * hw - fx * hl, wy: cy - ry * hw - fy * hl }, // BL
  ];

  const b = corners.map((c) => cam.project(c.wx, c.wy, zBase));
  const t = corners.map((c) => cam.project(c.wx, c.wy, zBase + height));

  // Build 4 vertical side faces and depth-sort them back-to-front
  const sideFaces = [0, 1, 2, 3].map((i) => {
    const j = (i + 1) % 4;
    const avgDepth = (b[i].depth + b[j].depth + t[i].depth + t[j].depth) * 0.25;
    return {
      pts: [b[i], b[j], t[j], t[i]],
      depth: avgDepth,
      color: i % 2 === 0 ? colors.front : colors.side,
    };
  });
  sideFaces.sort((a, bFace) => bFace.depth - a.depth);

  // Contact shadow base
  if (zBase === 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.moveTo(b[0].x, b[0].y + 2);
    for (let i = 1; i < 4; i++) ctx.lineTo(b[i].x, b[i].y + 2);
    ctx.closePath();
    ctx.fill();
  }

  for (const sf of sideFaces) {
    ctx.fillStyle = sf.color;
    ctx.beginPath();
    ctx.moveTo(sf.pts[0].x, sf.pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(sf.pts[i].x, sf.pts[i].y);
    ctx.closePath();
    ctx.fill();
    if (colors.stroke) {
      ctx.strokeStyle = colors.stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Top face
  ctx.fillStyle = colors.top;
  ctx.beginPath();
  ctx.moveTo(t[0].x, t[0].y);
  for (let i = 1; i < 4; i++) ctx.lineTo(t[i].x, t[i].y);
  ctx.closePath();
  ctx.fill();
  if (colors.stroke) {
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
}

export function drawEnvironmentObstacle(
  ctx: CanvasRenderingContext2D,
  cam: CameraController,
  obs: LevelObstacle,
  env: EnvironmentMeta
) {
  if (obs.kind === 'cone') {
    const base = cam.project(obs.x, obs.y, 0);
    const tip = cam.project(obs.x, obs.y, 0.72);
    const r = Math.max(4, cam.getPixelsPerMeter(obs.x, obs.y) * 0.24);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 1, r * 1.25, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rubber base
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, r * 1.15, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cone body
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(base.x - r * 0.85, base.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.lineTo(base.x + r * 0.85, base.y);
    ctx.closePath();
    ctx.fill();

    // White reflective collar
    const mx1 = base.x + (tip.x - base.x) * 0.45;
    const my1 = base.y + (tip.y - base.y) * 0.45;
    const mx2 = base.x + (tip.x - base.x) * 0.68;
    const my2 = base.y + (tip.y - base.y) * 0.68;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(mx1 - r * 0.45, my1);
    ctx.lineTo(mx2 - r * 0.26, my2);
    ctx.lineTo(mx2 + r * 0.26, my2);
    ctx.lineTo(mx1 + r * 0.45, my1);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (obs.kind === 'pillar') {
    // Concrete structural column with hazard base band
    drawProjectedBox(ctx, cam, obs.x, obs.y, obs.width, obs.length, 3.6, obs.rotation, {
      top: env.roofColor,
      front: env.isIndoor ? '#475569' : '#64748b',
      side: env.isIndoor ? '#334155' : '#4b5563',
      stroke: 'rgba(0,0,0,0.28)',
    });
    drawProjectedBox(ctx, cam, obs.x, obs.y, obs.width + 0.04, obs.length + 0.04, 0.9, obs.rotation, {
      top: '#eab308',
      front: '#eab308',
      side: '#1e293b',
      stroke: 'rgba(0,0,0,0.35)',
    }, 0.12);
    return;
  }

  if (obs.kind === 'barrier') {
    drawProjectedBox(ctx, cam, obs.x, obs.y, obs.width, obs.length, 0.85, obs.rotation, {
      top: '#cbd5e1',
      front: '#ef4444',
      side: '#f8fafc',
      stroke: 'rgba(0,0,0,0.3)',
    });
    return;
  }

  if (obs.kind === 'planter') {
    drawProjectedBox(ctx, cam, obs.x, obs.y, obs.width, obs.length, 0.52, obs.rotation, {
      top: '#3f3f46',
      front: '#94a3b8',
      side: '#64748b',
      stroke: 'rgba(0,0,0,0.25)',
    });
    // Hedge foliage mound
    drawProjectedBox(ctx, cam, obs.x, obs.y, obs.width * 0.88, obs.length * 0.78, 0.58, obs.rotation, {
      top: env.isSnowy ? '#e2e8f0' : env.treeColor,
      front: env.isSnowy ? '#cbd5e1' : '#1b4332',
      side: env.isSnowy ? '#94a3b8' : '#2d6a4f',
    }, 0.50);
    return;
  }

  if (obs.kind === 'tree') {
    const base = cam.project(obs.x, obs.y, 0);
    const trunkTop = cam.project(obs.x, obs.y, 2.1);
    const canopy = cam.project(obs.x, obs.y, 3.1);
    const ppm = cam.getPixelsPerMeter(obs.x, obs.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 2, ppm * 1.15, ppm * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = Math.max(3, ppm * 0.28);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(trunkTop.x, trunkTop.y);
    ctx.stroke();

    const grad = ctx.createRadialGradient(
      canopy.x - ppm * 0.3,
      canopy.y - ppm * 0.3,
      ppm * 0.2,
      canopy.x,
      canopy.y,
      ppm * 1.4
    );
    if (env.isSnowy) {
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(0.55, '#cbd5e1');
      grad.addColorStop(1, '#1e4635');
    } else {
      grad.addColorStop(0, '#40916c');
      grad.addColorStop(0.6, env.treeColor);
      grad.addColorStop(1, '#102a1f');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(canopy.x, canopy.y, Math.max(8, ppm * 1.28), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (obs.kind === 'lamp') {
    const base = cam.project(obs.x, obs.y, 0);
    const top = cam.project(obs.x, obs.y, 4.4);
    const ppm = cam.getPixelsPerMeter(obs.x, obs.y);
    // Warm pool on asphalt at night/rain/garage
    if (env.ambientDarkness >= 0.14) {
      const poolGrad = ctx.createRadialGradient(base.x, base.y, 2, base.x, base.y, ppm * 4.2);
      poolGrad.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
      poolGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(base.x, base.y, ppm * 4.2, ppm * 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(2, ppm * 0.12);
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();

    ctx.fillStyle = env.ambientDarkness >= 0.14 ? '#fef08a' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(top.x, top.y, Math.max(3, ppm * 0.22), 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Fallback wall / curb
  drawProjectedBox(ctx, cam, obs.x, obs.y, obs.width, obs.length, obs.kind === 'curb' ? 0.28 : 1.5, obs.rotation, {
    top: env.curbColor,
    front: env.buildingColor,
    side: env.roofColor,
    stroke: 'rgba(0,0,0,0.28)',
  });
}
