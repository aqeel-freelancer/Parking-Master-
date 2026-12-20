import { CarCustomization, CarId, CarSkin, CarSpec, RimStyle, SpoilerStyle, TintLevel } from './types';
import { DEFAULT_CUSTOMIZATION } from './storage';

export const CAR_SPECS: CarSpec[] = [
  {
    id: 'corolla',
    name: 'Toyota Corolla',
    brand: 'Toyota',
    category: 'Sedan',
    bodyType: 'sedan',
    price: 0,
    length: 4.63, width: 1.78, height: 1.44,
    hoodLength: 0.25, cabinLength: 0.49, trunkLength: 0.26,
    groundClearance: 0.16, wheelbase: 2.70, wheelRadius: 0.33, wheelWidth: 0.21,
    maxSpeed: 10.6, maxReverse: 5.2, acceleration: 6.2, braking: 9.8,
    maxSteerAngle: 0.62, steerSpeed: 3.1,
    handlingRating: 8, speedRating: 6, brakingRating: 8,
    defaultColor: '#f1f5f9', secondaryColor: '#1e293b',
    description: 'Balanced everyday sedan with effortless visibility and predictable steering.',
    grilleStyle: 'horizontal', headlightStyle: 'sleek', taillightStyle: 'split',
  },
  {
    id: 'alto',
    name: 'Suzuki Alto',
    brand: 'Suzuki',
    category: 'Hatchback',
    bodyType: 'hatch',
    price: 0,
    length: 3.40, width: 1.48, height: 1.49,
    hoodLength: 0.18, cabinLength: 0.69, trunkLength: 0.13,
    groundClearance: 0.17, wheelbase: 2.46, wheelRadius: 0.28, wheelWidth: 0.16,
    maxSpeed: 9.4, maxReverse: 4.9, acceleration: 5.6, braking: 9.2,
    maxSteerAngle: 0.69, steerSpeed: 3.5,
    handlingRating: 10, speedRating: 4, brakingRating: 7,
    defaultColor: '#cbd5e1', secondaryColor: '#334155',
    description: 'Ultra-compact city hatchback that slips cleanly into the tightest parking gaps.',
    grilleStyle: 'slats', headlightStyle: 'tall', taillightStyle: 'split',
  },
  {
    id: 'honda_city',
    name: 'Honda City',
    brand: 'Honda',
    category: 'Compact Sedan',
    bodyType: 'sedan',
    price: 650,
    length: 4.55, width: 1.75, height: 1.48,
    hoodLength: 0.24, cabinLength: 0.51, trunkLength: 0.25,
    groundClearance: 0.16, wheelbase: 2.60, wheelRadius: 0.32, wheelWidth: 0.20,
    maxSpeed: 10.8, maxReverse: 5.3, acceleration: 6.4, braking: 9.9,
    maxSteerAngle: 0.63, steerSpeed: 3.2,
    handlingRating: 8, speedRating: 6, brakingRating: 8,
    defaultColor: '#334155', secondaryColor: '#0f172a',
    description: 'Agile urban compact sedan with crisp turn-in and compact rear overhang.',
    grilleStyle: 'bars', headlightStyle: 'sleek', taillightStyle: 'blade',
  },
  {
    id: 'civic',
    name: 'Honda Civic',
    brand: 'Honda',
    category: 'Sport Sedan',
    bodyType: 'fastback',
    price: 1100,
    length: 4.67, width: 1.80, height: 1.41,
    hoodLength: 0.27, cabinLength: 0.50, trunkLength: 0.23,
    groundClearance: 0.14, wheelbase: 2.74, wheelRadius: 0.34, wheelWidth: 0.22,
    maxSpeed: 12.2, maxReverse: 5.5, acceleration: 7.4, braking: 10.8,
    maxSteerAngle: 0.62, steerSpeed: 3.2,
    handlingRating: 9, speedRating: 7, brakingRating: 8,
    defaultColor: '#dc2626', secondaryColor: '#111827',
    description: 'Low-slung athletic fastback sedan tuned for responsive precision maneuvers.',
    grilleStyle: 'horizontal', headlightStyle: 'matrix', taillightStyle: 'cshape',
    defaultSpoiler: 'lip',
  },
  {
    id: 'c_class',
    name: 'Mercedes-Benz C-Class',
    brand: 'Mercedes-Benz',
    category: 'Luxury Sedan',
    bodyType: 'sedan',
    price: 1850,
    length: 4.75, width: 1.82, height: 1.44,
    hoodLength: 0.29, cabinLength: 0.46, trunkLength: 0.25,
    groundClearance: 0.14, wheelbase: 2.86, wheelRadius: 0.35, wheelWidth: 0.23,
    maxSpeed: 12.6, maxReverse: 5.6, acceleration: 7.9, braking: 11.4,
    maxSteerAngle: 0.60, steerSpeed: 3.0,
    handlingRating: 8, speedRating: 8, brakingRating: 9,
    defaultColor: '#94a3b8', secondaryColor: '#0f172a',
    description: 'Refined German executive sedan with silky braking and composed weight transfer.',
    grilleStyle: 'slats', headlightStyle: 'sleek', taillightStyle: 'blade',
  },
  {
    id: 'fortuner',
    name: 'Toyota Fortuner',
    brand: 'Toyota',
    category: 'Full-Size SUV',
    bodyType: 'suv',
    price: 2300,
    length: 4.80, width: 1.86, height: 1.84,
    hoodLength: 0.25, cabinLength: 0.62, trunkLength: 0.13,
    groundClearance: 0.27, wheelbase: 2.75, wheelRadius: 0.40, wheelWidth: 0.26,
    maxSpeed: 10.9, maxReverse: 5.0, acceleration: 6.5, braking: 9.4,
    maxSteerAngle: 0.56, steerSpeed: 2.6,
    handlingRating: 6, speedRating: 6, brakingRating: 7,
    defaultColor: '#0f172a', secondaryColor: '#475569',
    description: 'Commanding body-on-frame SUV requiring wider arcs and confident spatial awareness.',
    grilleStyle: 'bars', headlightStyle: 'matrix', taillightStyle: 'blade',
    roofRails: true,
  },
  {
    id: 'ford_mustang',
    name: 'Ford Mustang',
    brand: 'Ford',
    category: 'Muscle Coupe',
    bodyType: 'muscle',
    price: 2700,
    length: 4.79, width: 1.92, height: 1.38,
    hoodLength: 0.34, cabinLength: 0.43, trunkLength: 0.23,
    groundClearance: 0.14, wheelbase: 2.72, wheelRadius: 0.36, wheelWidth: 0.26,
    maxSpeed: 13.4, maxReverse: 5.8, acceleration: 8.6, braking: 11.2,
    maxSteerAngle: 0.59, steerSpeed: 3.0,
    handlingRating: 7, speedRating: 9, brakingRating: 8,
    defaultColor: '#1d4ed8', secondaryColor: '#f8fafc',
    description: 'Long sculpted hood and V8 punch — rewarding throttle control in tight turns.',
    grilleStyle: 'hex', headlightStyle: 'sleek', taillightStyle: 'tribar',
    defaultSpoiler: 'lip',
  },
  {
    id: 'tesla_model_s',
    name: 'Tesla Model S',
    brand: 'Tesla',
    category: 'Electric Flagship',
    bodyType: 'fastback',
    price: 3200,
    length: 4.97, width: 1.96, height: 1.44,
    hoodLength: 0.26, cabinLength: 0.52, trunkLength: 0.22,
    groundClearance: 0.14, wheelbase: 2.96, wheelRadius: 0.36, wheelWidth: 0.25,
    maxSpeed: 14.0, maxReverse: 6.2, acceleration: 9.8, braking: 12.6,
    maxSteerAngle: 0.59, steerSpeed: 3.2,
    handlingRating: 8, speedRating: 9, brakingRating: 10,
    defaultColor: '#e2e8f0', secondaryColor: '#0f172a',
    description: 'Instant electric torque and strong regenerative braking for feather-light stops.',
    grilleStyle: 'flush', headlightStyle: 'strip', taillightStyle: 'bar',
  },
  {
    id: 'bmw_m5',
    name: 'BMW M5',
    brand: 'BMW',
    category: 'Performance Sedan',
    bodyType: 'sedan',
    price: 3800,
    length: 4.96, width: 1.90, height: 1.47,
    hoodLength: 0.29, cabinLength: 0.46, trunkLength: 0.25,
    groundClearance: 0.13, wheelbase: 2.98, wheelRadius: 0.36, wheelWidth: 0.26,
    maxSpeed: 14.1, maxReverse: 6.0, acceleration: 9.2, braking: 12.4,
    maxSteerAngle: 0.60, steerSpeed: 3.1,
    handlingRating: 9, speedRating: 9, brakingRating: 9,
    defaultColor: '#0f3d7a', secondaryColor: '#111827',
    description: 'Twin-turbo executive powerhouse balancing wide stance with surgical chassis control.',
    grilleStyle: 'kidney', headlightStyle: 'angel', taillightStyle: 'split',
    defaultSpoiler: 'lip',
  },
  {
    id: 'audi_rs7',
    name: 'Audi RS7',
    brand: 'Audi',
    category: 'Sportback',
    bodyType: 'fastback',
    price: 4400,
    length: 5.01, width: 1.95, height: 1.42,
    hoodLength: 0.28, cabinLength: 0.50, trunkLength: 0.22,
    groundClearance: 0.13, wheelbase: 2.93, wheelRadius: 0.37, wheelWidth: 0.26,
    maxSpeed: 14.4, maxReverse: 6.0, acceleration: 9.4, braking: 12.6,
    maxSteerAngle: 0.59, steerSpeed: 3.1,
    handlingRating: 9, speedRating: 9, brakingRating: 10,
    defaultColor: '#475569', secondaryColor: '#0f172a',
    description: 'Wide muscular Sportback featuring unmistakable RS honeycomb intake and LED bar.',
    grilleStyle: 'hex', headlightStyle: 'matrix', taillightStyle: 'bar',
  },
  {
    id: 'range_rover',
    name: 'Range Rover',
    brand: 'Land Rover',
    category: 'Luxury SUV',
    bodyType: 'suv',
    price: 4900,
    length: 5.05, width: 2.00, height: 1.87,
    hoodLength: 0.26, cabinLength: 0.63, trunkLength: 0.11,
    groundClearance: 0.26, wheelbase: 2.99, wheelRadius: 0.42, wheelWidth: 0.27,
    maxSpeed: 12.0, maxReverse: 5.3, acceleration: 7.4, braking: 10.6,
    maxSteerAngle: 0.57, steerSpeed: 2.7,
    handlingRating: 7, speedRating: 7, brakingRating: 8,
    defaultColor: '#1f2937', secondaryColor: '#9ca3af',
    description: 'Flagship British luxury SUV with monumental presence and calm precision steering.',
    grilleStyle: 'mesh', headlightStyle: 'strip', taillightStyle: 'split',
    roofRails: true,
  },
  {
    id: 'land_cruiser',
    name: 'Toyota Land Cruiser',
    brand: 'Toyota',
    category: 'Expedition SUV',
    bodyType: 'suv',
    price: 5400,
    length: 4.99, width: 1.98, height: 1.94,
    hoodLength: 0.26, cabinLength: 0.64, trunkLength: 0.10,
    groundClearance: 0.29, wheelbase: 2.85, wheelRadius: 0.43, wheelWidth: 0.28,
    maxSpeed: 11.4, maxReverse: 5.1, acceleration: 6.9, braking: 10.0,
    maxSteerAngle: 0.55, steerSpeed: 2.5,
    handlingRating: 6, speedRating: 7, brakingRating: 8,
    defaultColor: '#f8fafc', secondaryColor: '#1e293b',
    description: 'Legendary full-size 4x4 flagship — the ultimate test of clearance and mirrors.',
    grilleStyle: 'bars', headlightStyle: 'matrix', taillightStyle: 'blade',
    roofRails: true,
  },
  {
    id: 'nissan_gtr',
    name: 'Nissan GTR',
    brand: 'Nissan',
    category: 'Track Coupe',
    bodyType: 'coupe',
    price: 6200,
    length: 4.71, width: 1.90, height: 1.37,
    hoodLength: 0.29, cabinLength: 0.45, trunkLength: 0.26,
    groundClearance: 0.12, wheelbase: 2.78, wheelRadius: 0.36, wheelWidth: 0.27,
    maxSpeed: 15.0, maxReverse: 6.2, acceleration: 10.2, braking: 13.0,
    maxSteerAngle: 0.61, steerSpeed: 3.3,
    handlingRating: 9, speedRating: 10, brakingRating: 10,
    defaultColor: '#b91c1c', secondaryColor: '#111827',
    description: 'All-wheel-drive icon with razor response and signature quad round taillights.',
    grilleStyle: 'vented', headlightStyle: 'sleek', taillightStyle: 'quad_round',
    defaultSpoiler: 'sport',
  },
  {
    id: 'porsche_911',
    name: 'Porsche 911',
    brand: 'Porsche',
    category: 'Sports Car',
    bodyType: 'coupe',
    price: 7200,
    length: 4.52, width: 1.85, height: 1.30,
    hoodLength: 0.26, cabinLength: 0.48, trunkLength: 0.26,
    groundClearance: 0.11, wheelbase: 2.45, wheelRadius: 0.35, wheelWidth: 0.26,
    maxSpeed: 15.2, maxReverse: 6.3, acceleration: 10.4, braking: 13.4,
    maxSteerAngle: 0.64, steerSpeed: 3.5,
    handlingRating: 10, speedRating: 10, brakingRating: 10,
    defaultColor: '#d97706', secondaryColor: '#0f172a',
    description: 'Compact wheelbase and iconic rounded haunches make every tight bay effortless.',
    grilleStyle: 'splitter', headlightStyle: 'round', taillightStyle: 'bar',
    defaultSpoiler: 'lip',
  },
  {
    id: 'lamborghini',
    name: 'Lamborghini',
    brand: 'Lamborghini',
    category: 'Exotic Supercar',
    bodyType: 'supercar',
    price: 9500,
    length: 4.54, width: 2.04, height: 1.17,
    hoodLength: 0.23, cabinLength: 0.47, trunkLength: 0.30,
    groundClearance: 0.10, wheelbase: 2.62, wheelRadius: 0.36, wheelWidth: 0.29,
    maxSpeed: 16.0, maxReverse: 6.4, acceleration: 11.2, braking: 14.0,
    maxSteerAngle: 0.60, steerSpeed: 3.5,
    handlingRating: 10, speedRating: 10, brakingRating: 10,
    defaultColor: '#eab308', secondaryColor: '#0a0d12',
    description: 'Razor-low exotic wedge built with carbon intakes, Y-DRLs, and blistering stopping power.',
    grilleStyle: 'splitter', headlightStyle: 'ydrl', taillightStyle: 'yshape',
    defaultSpoiler: 'gt',
  },
];

export const CAR_SKINS: CarSkin[] = [
  { id: 'pearl_white', name: 'Pearl White', hex: '#f1f5f9', accentHex: '#94a3b8', pattern: 'pearl', price: 0 },
  { id: 'glacier_silver', name: 'Glacier Silver', hex: '#94a3b8', accentHex: '#e2e8f0', pattern: 'metallic', price: 0 },
  { id: 'obsidian_black', name: 'Obsidian Black', hex: '#141923', accentHex: '#334155', pattern: 'metallic', price: 0 },
  { id: 'crimson_red', name: 'Crimson Red', hex: '#b91c1c', accentHex: '#fecaca', pattern: 'metallic', price: 0 },
  { id: 'cobalt_blue', name: 'Cobalt Blue', hex: '#1d4ed8', accentHex: '#93c5fd', pattern: 'metallic', price: 180 },
  { id: 'nardo_grey', name: 'Nardo Grey', hex: '#64748b', accentHex: '#0f172a', pattern: 'solid', price: 240 },
  { id: 'emerald_british', name: 'Racing Green', hex: '#065f46', accentHex: '#d97706', pattern: 'metallic', price: 260 },
  { id: 'giallo_gold', name: 'Giallo Gold', hex: '#eab308', accentHex: '#0f172a', pattern: 'pearl', price: 320 },
  { id: 'matte_stealth', name: 'Matte Stealth', hex: '#272c36', accentHex: '#f59e0b', pattern: 'matte', price: 380 },
  { id: 'miami_cyan', name: 'Miami Cyan', hex: '#0891b2', accentHex: '#f8fafc', pattern: 'metallic', price: 360 },
  { id: 'papaya_orange', name: 'Papaya Orange', hex: '#ea580c', accentHex: '#0f172a', pattern: 'metallic', price: 400 },
  { id: 'heritage_stripe', name: 'GT Racing Stripe', hex: '#1e3a8a', accentHex: '#f8fafc', pattern: 'stripe', price: 480 },
  { id: 'midnight_violet', name: 'Midnight Violet', hex: '#4c1d95', accentHex: '#c4b5fd', pattern: 'pearl', price: 450 },
  { id: 'two_tone_champagne', name: 'Champagne Duo', hex: '#b49a74', accentHex: '#0f172a', pattern: 'twotone', price: 520 },
];

export const RIM_OPTIONS: { id: RimStyle; name: string }[] = [
  { id: 'sport', name: '5-Spoke Sport' },
  { id: 'mesh', name: 'Multi-Mesh' },
  { id: 'turbine', name: 'Aero Turbine' },
  { id: 'blade', name: 'Split Blade' },
  { id: 'classic', name: 'Concave Classic' },
];

export const SPOILER_OPTIONS: { id: SpoilerStyle; name: string }[] = [
  { id: 'none', name: 'Clean' },
  { id: 'lip', name: 'Ducktail Lip' },
  { id: 'sport', name: 'Sport Wing' },
  { id: 'gt', name: 'Carbon GT' },
];

export const TINT_OPTIONS: { id: TintLevel; name: string; alpha: number }[] = [
  { id: 'clear', name: 'Clear', alpha: 0.56 },
  { id: 'smoke', name: 'Smoke', alpha: 0.78 },
  { id: 'limo', name: 'Limo Dark', alpha: 0.93 },
];

export const RIM_COLOR_SWATCHES = ['#cbd5e1', '#1e293b', '#b45309', '#f8fafc', '#475569'];
export const CALIPER_SWATCHES = ['#ef4444', '#f59e0b', '#0ea5e9', '#10b981', '#e2e8f0'];

export function getCarSpec(id: CarId): CarSpec {
  return CAR_SPECS.find((c) => c.id === id) ?? CAR_SPECS[0];
}

export function getCarSkin(skinId: string | undefined, fallbackColor: string): CarSkin {
  if (skinId) {
    const found = CAR_SKINS.find((s) => s.id === skinId);
    if (found) return found;
  }
  return {
    id: 'custom',
    name: 'Custom',
    hex: fallbackColor,
    accentHex: '#e2e8f0',
    pattern: 'metallic',
    price: 0,
  };
}

// ---------- Color math for realistic clearcoat shading ----------
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
    : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function shadeRgb(r: number, g: number, b: number, factor: number, specAdd = 0): string {
  const nr = Math.max(0, Math.min(255, Math.round(r * factor + specAdd)));
  const ng = Math.max(0, Math.min(255, Math.round(g * factor + specAdd)));
  const nb = Math.max(0, Math.min(255, Math.round(b * factor + specAdd)));
  return `rgb(${nr},${ng},${nb})`;
}

// ---------- Pure 2D Local Automotive Mesh Projection ----------
interface Vec3 { x: number; y: number; z: number; }
interface Proj3 { sx: number; sy: number; depth: number; }

interface Face3D {
  pts: Vec3[];
  color: string;
  stroke?: string;
  strokeWidth?: number;
  highlight?: string;
  highlightGrad?: boolean;
  glossy?: boolean;
  isGlass?: boolean;
  isEmissive?: boolean;
  depthBias?: number;
  normalHint?: Vec3;
}

/**
 * Projects a vehicle-local point (x = right, y = forward+, z = up+)
 * into 2D screen coordinates for a given relative azimuth `relYaw` and elevation `pitch`.
 *
 * relYaw = carRotation - cameraYaw:
 * - relYaw = 0: car faces AWAY from camera (we see REAR)
 * - relYaw = Math.PI: car faces TOWARD camera (we see FRONT)
 * - relYaw = +Math.PI/2: car faces LEFT of screen (we see RIGHT side)
 */
function makeLocalProjector(
  relYaw: number,
  pitch: number,
  ppm: number,
  cx: number,
  cy: number
) {
  const cY = Math.cos(relYaw);
  const sY = Math.sin(relYaw);
  const cP = Math.cos(pitch);
  const sP = Math.sin(pitch);

  const project = (x: number, y: number, z: number): Proj3 => {
    // Rotate vehicle in XY plane (car local +Y = forward = world -Y when rot=0)
    // Using physics convention: local forward vector = (0, +1), mapped to (-sin(relYaw), -cos(relYaw))
    const wx = x * cY - y * sY;
    const wy = -x * sY - y * cY; // negative wy = away from viewer
    const depth = -wy * cP - z * sP;
    // Gentle perspective foreshortening for authentic automotive lens look (like 70mm telephoto)
    const persp = 15 / Math.max(4, 15 + depth * 0.55);
    return {
      sx: cx + wx * ppm * persp,
      sy: cy + (wy * sP - z * cP) * ppm * persp,
      depth,
    };
  };

  const rotateNormal = (nx: number, ny: number, nz: number): Vec3 => {
    const rnx = nx * cY - ny * sY;
    const rny = -nx * sY - ny * cY;
    return { x: rnx, y: rny, z: nz };
  };

  return { project, rotateNormal };
}

function faceNormal(pts: Vec3[]): Vec3 {
  if (pts.length < 3) return { x: 0, y: 0, z: 1 };
  const a = pts[0], b = pts[1], c = pts[2];
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
  const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}

function buildAutomotiveBodyFaces(
  spec: CarSpec,
  skin: CarSkin,
  custom: CarCustomization,
  options: {
    braking: boolean;
    reversing: boolean;
    headlightsOn: boolean;
    ambientDarkness: number;
  },
  relYaw: number,
  pitch: number
): Face3D[] {
  const faces: Face3D[] = [];
  const [br, bg, bb] = hexToRgb(skin.hex);
  const [ar, ag, ab] = hexToRgb(skin.accentHex);

  const isMatte = skin.pattern === 'matte';
  const isTwoTone = skin.pattern === 'twotone';
  const isStripe = skin.pattern === 'stripe';
  const ambientDim = 1 - options.ambientDarkness * 0.42;

  // Lighting vector (studio key light high front-left + subtle warm fill)
  const lightDir = { x: -0.45, y: 0.48, z: 0.78 };
  const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
  const lx = lightDir.x / lightLen, ly = lightDir.y / lightLen, lz = lightDir.z / lightLen;

  const { rotateNormal } = makeLocalProjector(relYaw, pitch, 1, 0, 0);

  const shadePanel = (normal: Vec3, baseRgb = [br, bg, bb] as [number, number, number], extraGloss = 0) => {
    const rn = rotateNormal(normal.x, normal.y, normal.z);
    // Fresnel / horizon automotive reflection factor
    const ndl = Math.max(0, rn.x * lx + rn.y * ly + rn.z * lz);
    const upFactor = Math.max(0, rn.z);
    const horizonBand = Math.exp(-Math.pow((rn.z - 0.14) * 3.8, 2)); // crisp sky/horizon reflection
    const spec = isMatte
      ? ndl * 14
      : Math.pow(Math.max(0, ndl), 10) * (76 + extraGloss) + horizonBand * 22;
    const brightness = (0.34 + upFactor * 0.34 + ndl * 0.42) * ambientDim;
    return shadeRgb(baseRgb[0], baseRgb[1], baseRgb[2], brightness, spec);
  };

  const addQuad = (
    p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3,
    normal: Vec3,
    colorOverride?: string,
    opts?: { stroke?: string; strokeWidth?: number; isGlass?: boolean; isEmissive?: boolean; depthBias?: number; roofTone?: boolean }
  ) => {
    const useColor = colorOverride ?? shadePanel(normal, opts?.roofTone && isTwoTone ? [ar, ag, ab] : [br, bg, bb], opts?.isGlass ? 40 : 0);
    faces.push({
      pts: [p0, p1, p2, p3],
      color: useColor,
      stroke: opts?.stroke,
      strokeWidth: opts?.strokeWidth,
      isGlass: opts?.isGlass,
      isEmissive: opts?.isEmissive,
      depthBias: opts?.depthBias ?? 0,
      normalHint: normal,
    });
  };

  // Automotive proportions in local meters (x = right, y = forward+, z = up+)
  const hw = spec.width * 0.5;
  const hl = spec.length * 0.5;
  const zFloor = spec.groundClearance;
  const H = spec.height;
  const isSuv = spec.bodyType === 'suv';
  const isSuper = spec.bodyType === 'supercar';
  const isHatch = spec.bodyType === 'hatch';
  const isFast = spec.bodyType === 'fastback';

  // Vertical profile levels
  const zBelt = zFloor + (H - zFloor) * (isSuv ? 0.56 : isSuper ? 0.62 : 0.58);
  const zRoof = H;
  const zNose = zFloor + (zBelt - zFloor) * (isSuper ? 0.62 : isSuv ? 0.88 : 0.78);
  const zTail = zFloor + (zBelt - zFloor) * (isSuv ? 0.94 : isSuper ? 0.92 : 0.9);

  // Longitudinal stations
  const yFront = hl;
  const yHoodEnd = hl - spec.length * spec.hoodLength;
  const yCabinStart = yHoodEnd - (isSuper ? 0.44 : isSuv ? 0.34 : isHatch ? 0.30 : 0.38);
  const yRear = -hl;
  const yTrunkStart = yRear + spec.length * spec.trunkLength;
  const yRoofEnd = yTrunkStart + (isSuv ? 0.14 : isHatch ? 0.12 : isFast ? 0.36 : 0.42);

  // Subtle body taper (narrower at nose/tail corners and greenhouse roof)
  const hwFront = hw * (isSuper ? 0.90 : 0.92);
  const hwRear = hw * (isSuper ? 0.97 : 0.94);
  const hwBelt = hw * (isSuper ? 1.02 : 0.985);
  const hwRoof = hw * (isSuv ? 0.81 : isHatch ? 0.82 : isSuper ? 0.72 : 0.76);
  const yGlassTop = yCabinStart;
  const yGlassRearTop = Math.max(yRear + 0.18, yRoofEnd);

  const tintInfo = TINT_OPTIONS.find((t) => t.id === custom.tint) ?? TINT_OPTIONS[1];
  const glassBase: [number, number, number] = [14, 24, 38];
  const glassColor = (normal: Vec3) => {
    const rn = rotateNormal(normal.x, normal.y, normal.z);
    const skyReflect = Math.max(0, rn.z * 0.6 + 0.4);
    const gl = Math.pow(Math.max(0, rn.x * lx + rn.y * ly + rn.z * lz), 6) * 85;
    const r = Math.round(glassBase[0] + skyReflect * (38 - tintInfo.alpha * 18) + gl);
    const g = Math.round(glassBase[1] + skyReflect * (56 - tintInfo.alpha * 22) + gl);
    const b = Math.round(glassBase[2] + skyReflect * (86 - tintInfo.alpha * 24) + gl);
    return `rgba(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)},${Math.min(0.98, 0.72 + tintInfo.alpha * 0.25)})`;
  };

  const darkTrim = isMatte ? '#14171d' : '#181c24';
  const chromeTrim = '#cbd5e1';

  // ---------------- LOWER CHASSIS (Side skirts, front bumper, rear bumper) ----------------
  // Left side lower body (x = -hw)
  addQuad(
    { x: -hwFront, y: yFront, z: zFloor + 0.04 },
    { x: -hwBelt, y: yHoodEnd, z: zFloor },
    { x: -hwBelt, y: yHoodEnd, z: zBelt },
    { x: -hwFront, y: yFront, z: zNose },
    { x: -1, y: 0.1, z: 0.06 },
    undefined,
    { stroke: 'rgba(0,0,0,0.22)', strokeWidth: 0.6 }
  );
  addQuad(
    { x: -hwBelt, y: yHoodEnd, z: zFloor },
    { x: -hwBelt, y: yTrunkStart, z: zFloor },
    { x: -hwBelt, y: yTrunkStart, z: zBelt },
    { x: -hwBelt, y: yHoodEnd, z: zBelt },
    { x: -1, y: 0, z: 0.08 },
    undefined,
    { stroke: 'rgba(0,0,0,0.25)', strokeWidth: 0.6 }
  );
  addQuad(
    { x: -hwBelt, y: yTrunkStart, z: zFloor },
    { x: -hwRear, y: yRear, z: zFloor + 0.05 },
    { x: -hwRear, y: yRear, z: zTail },
    { x: -hwBelt, y: yTrunkStart, z: zBelt },
    { x: -1, y: -0.1, z: 0.06 },
    undefined,
    { stroke: 'rgba(0,0,0,0.22)', strokeWidth: 0.6 }
  );

  // Right side lower body (x = +hw)
  addQuad(
    { x: hwBelt, y: yHoodEnd, z: zFloor },
    { x: hwFront, y: yFront, z: zFloor + 0.04 },
    { x: hwFront, y: yFront, z: zNose },
    { x: hwBelt, y: yHoodEnd, z: zBelt },
    { x: 1, y: 0.1, z: 0.06 },
    undefined,
    { stroke: 'rgba(0,0,0,0.22)', strokeWidth: 0.6 }
  );
  addQuad(
    { x: hwBelt, y: yTrunkStart, z: zFloor },
    { x: hwBelt, y: yHoodEnd, z: zFloor },
    { x: hwBelt, y: yHoodEnd, z: zBelt },
    { x: hwBelt, y: yTrunkStart, z: zBelt },
    { x: 1, y: 0, z: 0.08 },
    undefined,
    { stroke: 'rgba(0,0,0,0.25)', strokeWidth: 0.6 }
  );
  addQuad(
    { x: hwRear, y: yRear, z: zFloor + 0.05 },
    { x: hwBelt, y: yTrunkStart, z: zFloor },
    { x: hwBelt, y: yTrunkStart, z: zBelt },
    { x: hwRear, y: yRear, z: zTail },
    { x: 1, y: -0.1, z: 0.06 },
    undefined,
    { stroke: 'rgba(0,0,0,0.22)', strokeWidth: 0.6 }
  );

  // Side rocker trim & door handle accents (subtle realism)
  for (const side of [-1, 1]) {
    const sx = side * (hwBelt + 0.008);
    addQuad(
      { x: sx, y: yHoodEnd + 0.05, z: zFloor },
      { x: sx, y: yTrunkStart - 0.05, z: zFloor },
      { x: sx, y: yTrunkStart - 0.05, z: zFloor + 0.10 },
      { x: sx, y: yHoodEnd + 0.05, z: zFloor + 0.10 },
      { x: side, y: 0, z: -0.1 },
      darkTrim,
      { depthBias: -0.02 }
    );
    // Beltline character crease highlight
    addQuad(
      { x: sx, y: yHoodEnd, z: zBelt - 0.05 },
      { x: sx, y: yTrunkStart, z: zBelt - 0.05 },
      { x: sx, y: yTrunkStart, z: zBelt - 0.015 },
      { x: sx, y: yHoodEnd, z: zBelt - 0.015 },
      { x: side, y: 0, z: 0.5 },
      isMatte ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.24)',
      { depthBias: -0.025 }
    );
  }

  // ---------------- HOOD & TRUNK DECK ----------------
  // Hood
  addQuad(
    { x: -hwFront, y: yFront, z: zNose },
    { x: hwFront, y: yFront, z: zNose },
    { x: hwBelt, y: yHoodEnd, z: zBelt },
    { x: -hwBelt, y: yHoodEnd, z: zBelt },
    { x: 0, y: 0.25, z: 0.96 },
    undefined,
    { stroke: 'rgba(0,0,0,0.22)', strokeWidth: 0.55 }
  );
  // Racing stripes on hood
  if (isStripe || spec.id === 'ford_mustang') {
    const stripeCol = skin.pattern === 'stripe' ? skin.accentHex : 'rgba(248,250,252,0.82)';
    const sw = hw * 0.14;
    const sg = hw * 0.06;
    for (const side of [-1, 1]) {
      const xa = side * sg;
      const xb = side * (sg + sw);
      const x1 = Math.min(xa, xb), x2 = Math.max(xa, xb);
      addQuad(
        { x: x1, y: yFront - 0.02, z: zNose + 0.008 },
        { x: x2, y: yFront - 0.02, z: zNose + 0.008 },
        { x: x2, y: yHoodEnd, z: zBelt + 0.008 },
        { x: x1, y: yHoodEnd, z: zBelt + 0.008 },
        { x: 0, y: 0.25, z: 0.97 },
        stripeCol,
        { depthBias: -0.03 }
      );
    }
  }
  // Trunk / Rear engine deck
  addQuad(
    { x: -hwBelt, y: yTrunkStart, z: zBelt },
    { x: hwBelt, y: yTrunkStart, z: zBelt },
    { x: hwRear, y: yRear, z: zTail },
    { x: -hwRear, y: yRear, z: zTail },
    { x: 0, y: -0.2, z: 0.97 },
    undefined,
    { stroke: 'rgba(0,0,0,0.22)', strokeWidth: 0.55 }
  );

  // ---------------- GREENHOUSE (Windshield, Side Windows, Rear Glass, Roof) ----------------
  // Front windshield
  addQuad(
    { x: -hwBelt * 0.93, y: yHoodEnd, z: zBelt },
    { x: hwBelt * 0.93, y: yHoodEnd, z: zBelt },
    { x: hwRoof, y: yGlassTop, z: zRoof - 0.02 },
    { x: -hwRoof, y: yGlassTop, z: zRoof - 0.02 },
    { x: 0, y: 0.65, z: 0.76 },
    glassColor({ x: 0, y: 0.65, z: 0.76 }),
    { isGlass: true, stroke: darkTrim, strokeWidth: 1.2 }
  );

  // Rear window
  addQuad(
    { x: -hwRoof, y: yGlassRearTop, z: zRoof - 0.02 },
    { x: hwRoof, y: yGlassRearTop, z: zRoof - 0.02 },
    { x: hwRear * 0.92, y: yTrunkStart, z: zBelt },
    { x: -hwRear * 0.92, y: yTrunkStart, z: zBelt },
    { x: 0, y: -0.68, z: 0.72 },
    glassColor({ x: 0, y: -0.68, z: 0.72 }),
    { isGlass: true, stroke: darkTrim, strokeWidth: 1.2 }
  );

  // Left & right side windows
  addQuad(
    { x: -hwBelt * 0.95, y: yHoodEnd, z: zBelt },
    { x: -hwBelt * 0.95, y: yTrunkStart, z: zBelt },
    { x: -hwRoof, y: yGlassRearTop, z: zRoof - 0.02 },
    { x: -hwRoof, y: yGlassTop, z: zRoof - 0.02 },
    { x: -0.88, y: 0, z: 0.45 },
    glassColor({ x: -0.88, y: 0, z: 0.45 }),
    { isGlass: true, stroke: darkTrim, strokeWidth: 1.4 }
  );
  addQuad(
    { x: hwBelt * 0.95, y: yTrunkStart, z: zBelt },
    { x: hwBelt * 0.95, y: yHoodEnd, z: zBelt },
    { x: hwRoof, y: yGlassTop, z: zRoof - 0.02 },
    { x: hwRoof, y: yGlassRearTop, z: zRoof - 0.02 },
    { x: 0.88, y: 0, z: 0.45 },
    glassColor({ x: 0.88, y: 0, z: 0.45 }),
    { isGlass: true, stroke: darkTrim, strokeWidth: 1.4 }
  );

  // B-Pillar divider strips
  const yB = (yGlassTop + yGlassRearTop) * 0.52;
  for (const side of [-1, 1]) {
    addQuad(
      { x: side * hwBelt * 0.955, y: yB + 0.05, z: zBelt },
      { x: side * hwBelt * 0.955, y: yB - 0.05, z: zBelt },
      { x: side * (hwRoof + 0.005), y: yB - 0.04, z: zRoof - 0.02 },
      { x: side * (hwRoof + 0.005), y: yB + 0.04, z: zRoof - 0.02 },
      { x: side * 0.9, y: 0, z: 0.4 },
      darkTrim,
      { depthBias: -0.02 }
    );
  }

  // Roof cap
  addQuad(
    { x: -hwRoof, y: yGlassTop, z: zRoof },
    { x: hwRoof, y: yGlassTop, z: zRoof },
    { x: hwRoof, y: yGlassRearTop, z: zRoof },
    { x: -hwRoof, y: yGlassRearTop, z: zRoof },
    { x: 0, y: 0, z: 1 },
    undefined,
    { roofTone: true, stroke: 'rgba(0,0,0,0.2)', strokeWidth: 0.6 }
  );

  // Panoramic dark glass roof for Tesla Model S, Audi RS7, Mercedes, Range Rover
  if (spec.id === 'tesla_model_s' || spec.id === 'audi_rs7' || spec.id === 'c_class' || spec.id === 'range_rover') {
    const gr = hwRoof * 0.78;
    addQuad(
      { x: -gr, y: yGlassTop - 0.08, z: zRoof + 0.008 },
      { x: gr, y: yGlassTop - 0.08, z: zRoof + 0.008 },
      { x: gr, y: yGlassRearTop + 0.08, z: zRoof + 0.008 },
      { x: -gr, y: yGlassRearTop + 0.08, z: zRoof + 0.008 },
      { x: 0, y: 0, z: 1 },
      'rgba(12,18,28,0.88)',
      { depthBias: -0.03 }
    );
  }

  // SUV Roof rails
  if (spec.roofRails) {
    for (const side of [-1, 1]) {
      const rx = side * (hwRoof - 0.07);
      addQuad(
        { x: rx - 0.03, y: yGlassTop - 0.1, z: zRoof + 0.06 },
        { x: rx + 0.03, y: yGlassTop - 0.1, z: zRoof + 0.06 },
        { x: rx + 0.03, y: yGlassRearTop + 0.12, z: zRoof + 0.06 },
        { x: rx - 0.03, y: yGlassRearTop + 0.12, z: zRoof + 0.06 },
        { x: 0, y: 0, z: 1 },
        chromeTrim,
        { depthBias: -0.05 }
      );
    }
  }

  // Side Wing Mirrors
  for (const side of [-1, 1]) {
    const mx = side * (hwBelt + 0.12);
    const my = yHoodEnd - 0.18;
    const mz = zBelt + 0.07;
    addQuad(
      { x: mx - side * 0.11, y: my + 0.06, z: mz },
      { x: mx, y: my + 0.06, z: mz },
      { x: mx, y: my - 0.06, z: mz + 0.08 },
      { x: mx - side * 0.11, y: my - 0.06, z: mz + 0.08 },
      { x: side, y: 0.4, z: 0.4 },
      isTwoTone ? skin.accentHex : skin.hex,
      { stroke: darkTrim, strokeWidth: 0.6, depthBias: -0.08 }
    );
  }

  // ---------------- FRONT FASCIA (Bumper, Grille, Headlights, Plate) ----------------
  addQuad(
    { x: -hwFront, y: yFront, z: zFloor + 0.04 },
    { x: hwFront, y: yFront, z: zFloor + 0.04 },
    { x: hwFront, y: yFront, z: zNose },
    { x: -hwFront, y: yFront, z: zNose },
    { x: 0, y: 1, z: 0.08 },
    undefined,
    { stroke: 'rgba(0,0,0,0.28)', strokeWidth: 0.6 }
  );
  // Front carbon splitter
  addQuad(
    { x: -hwFront * 0.96, y: yFront + 0.03, z: zFloor + 0.02 },
    { x: hwFront * 0.96, y: yFront + 0.03, z: zFloor + 0.02 },
    { x: hwFront * 0.96, y: yFront + 0.03, z: zFloor + 0.09 },
    { x: -hwFront * 0.96, y: yFront + 0.03, z: zFloor + 0.09 },
    { x: 0, y: 1, z: 0 },
    darkTrim,
    { depthBias: -0.04 }
  );

  // Signature Grilles
  const gw = hwFront * (spec.grilleStyle === 'hex' ? 0.62 : spec.grilleStyle === 'kidney' ? 0.50 : spec.grilleStyle === 'splitter' ? 0.72 : 0.54);
  const gz1 = zFloor + (zNose - zFloor) * 0.22;
  const gz2 = zFloor + (zNose - zFloor) * (spec.grilleStyle === 'hex' || isSuv ? 0.78 : 0.66);
  if (spec.grilleStyle === 'kidney') {
    // BMW twin kidneys
    for (const side of [-1, 1]) {
      const kx1 = side < 0 ? -gw : 0.04;
      const kx2 = side < 0 ? -0.04 : gw;
      addQuad(
        { x: kx1, y: yFront + 0.015, z: gz1 + 0.04 },
        { x: kx2, y: yFront + 0.015, z: gz1 + 0.04 },
        { x: kx2, y: yFront + 0.015, z: gz2 },
        { x: kx1, y: yFront + 0.015, z: gz2 },
        { x: 0, y: 1, z: 0.05 },
        '#090d14',
        { stroke: chromeTrim, strokeWidth: 1.0, depthBias: -0.05 }
      );
    }
  } else if (spec.grilleStyle === 'flush') {
    // Tesla clean aero nose with slim lower intake
    addQuad(
      { x: -hwFront * 0.45, y: yFront + 0.014, z: zFloor + 0.08 },
      { x: hwFront * 0.45, y: yFront + 0.014, z: zFloor + 0.08 },
      { x: hwFront * 0.45, y: yFront + 0.014, z: zFloor + 0.20 },
      { x: -hwFront * 0.45, y: yFront + 0.014, z: zFloor + 0.20 },
      { x: 0, y: 1, z: 0 },
      '#0b0f17',
      { depthBias: -0.05 }
    );
  } else {
    addQuad(
      { x: -gw, y: yFront + 0.015, z: gz1 },
      { x: gw, y: yFront + 0.015, z: gz1 },
      { x: gw, y: yFront + 0.015, z: gz2 },
      { x: -gw, y: yFront + 0.015, z: gz2 },
      { x: 0, y: 1, z: 0.04 },
      '#090d14',
      { stroke: spec.grilleStyle === 'bars' || spec.grilleStyle === 'slats' ? chromeTrim : 'rgba(255,255,255,0.2)', strokeWidth: 0.8, depthBias: -0.05 }
    );
  }

  // Headlights (DRL glow amplified in night/rain/garage)
  const hlBright = options.headlightsOn ? '#fef9c3' : '#e2e8f0';
  const hlEmissive = options.headlightsOn;
  for (const side of [-1, 1]) {
    const xOuter = side * hwFront * 0.94;
    const xInner = side * hwFront * (spec.headlightStyle === 'strip' ? 0.36 : 0.56);
    const hzTop = zNose - 0.05;
    const hzBot = spec.headlightStyle === 'round' || spec.headlightStyle === 'tall' ? zNose - 0.22 : zNose - 0.14;
    addQuad(
      { x: Math.min(xOuter, xInner), y: yFront + 0.02, z: hzBot },
      { x: Math.max(xOuter, xInner), y: yFront + 0.02, z: hzBot },
      { x: Math.max(xOuter, xInner), y: yFront + 0.02, z: hzTop },
      { x: Math.min(xOuter, xInner), y: yFront + 0.02, z: hzTop },
      { x: 0, y: 1, z: 0.15 },
      hlBright,
      { isEmissive: hlEmissive, stroke: '#0f172a', strokeWidth: 0.5, depthBias: -0.06 }
    );
  }

  // Front license plate
  addQuad(
    { x: -0.25, y: yFront + 0.022, z: gz1 + 0.02 },
    { x: 0.25, y: yFront + 0.022, z: gz1 + 0.02 },
    { x: 0.25, y: yFront + 0.022, z: gz1 + 0.14 },
    { x: -0.25, y: yFront + 0.022, z: gz1 + 0.14 },
    { x: 0, y: 1, z: 0 },
    '#f8fafc',
    { stroke: '#334155', strokeWidth: 0.4, depthBias: -0.07 }
  );

  // ---------------- REAR FASCIA (Bumper, Diffuser, Exhaust, Taillights, Brake/Reverse) ----------------
  addQuad(
    { x: hwRear, y: yRear, z: zFloor + 0.05 },
    { x: -hwRear, y: yRear, z: zFloor + 0.05 },
    { x: -hwRear, y: yRear, z: zTail },
    { x: hwRear, y: yRear, z: zTail },
    { x: 0, y: -1, z: 0.08 },
    undefined,
    { stroke: 'rgba(0,0,0,0.28)', strokeWidth: 0.6 }
  );
  // Rear diffuser
  addQuad(
    { x: hwRear * 0.86, y: yRear - 0.015, z: zFloor + 0.04 },
    { x: -hwRear * 0.86, y: yRear - 0.015, z: zFloor + 0.04 },
    { x: -hwRear * 0.86, y: yRear - 0.015, z: zFloor + 0.22 },
    { x: hwRear * 0.86, y: yRear - 0.015, z: zFloor + 0.22 },
    { x: 0, y: -1, z: 0 },
    darkTrim,
    { depthBias: -0.04 }
  );

  // Taillights
  const tailColor = options.braking ? '#ff2a3c' : options.headlightsOn ? '#dc2626' : '#991b1b';
  const tzTop = zTail - 0.06;
  const tzBot = zTail - (isSuv ? 0.22 : 0.16);
  if (spec.taillightStyle === 'bar') {
    // Full-width LED bar (Porsche 911, Audi RS7, Tesla Model S)
    addQuad(
      { x: hwRear * 0.90, y: yRear - 0.02, z: tzBot + 0.03 },
      { x: -hwRear * 0.90, y: yRear - 0.02, z: tzBot + 0.03 },
      { x: -hwRear * 0.90, y: yRear - 0.02, z: tzTop },
      { x: hwRear * 0.90, y: yRear - 0.02, z: tzTop },
      { x: 0, y: -1, z: 0.1 },
      tailColor,
      { isEmissive: options.braking || options.headlightsOn, stroke: '#111827', strokeWidth: 0.5, depthBias: -0.06 }
    );
  } else {
    for (const side of [-1, 1]) {
      const xo = side * hwRear * 0.93;
      const xi = side * hwRear * (spec.taillightStyle === 'quad_round' ? 0.44 : 0.50);
      addQuad(
        { x: Math.max(xo, xi), y: yRear - 0.02, z: tzBot },
        { x: Math.min(xo, xi), y: yRear - 0.02, z: tzBot },
        { x: Math.min(xo, xi), y: yRear - 0.02, z: tzTop },
        { x: Math.max(xo, xi), y: yRear - 0.02, z: tzTop },
        { x: 0, y: -1, z: 0.1 },
        tailColor,
        { isEmissive: options.braking || options.headlightsOn, stroke: '#111827', strokeWidth: 0.5, depthBias: -0.06 }
      );
    }
  }

  // White reverse lights
  if (options.reversing) {
    for (const side of [-1, 1]) {
      const rx1 = side * hwRear * 0.56;
      const rx2 = side * hwRear * 0.36;
      addQuad(
        { x: Math.max(rx1, rx2), y: yRear - 0.024, z: tzBot - 0.04 },
        { x: Math.min(rx1, rx2), y: yRear - 0.024, z: tzBot - 0.04 },
        { x: Math.min(rx1, rx2), y: yRear - 0.024, z: tzBot + 0.03 },
        { x: Math.max(rx1, rx2), y: yRear - 0.024, z: tzBot + 0.03 },
        { x: 0, y: -1, z: 0 },
        '#f8fafc',
        { isEmissive: true, depthBias: -0.08 }
      );
    }
  }

  // Rear license plate
  addQuad(
    { x: 0.25, y: yRear - 0.022, z: zFloor + 0.30 },
    { x: -0.25, y: yRear - 0.022, z: zFloor + 0.30 },
    { x: -0.25, y: yRear - 0.022, z: zFloor + 0.44 },
    { x: 0.25, y: yRear - 0.022, z: zFloor + 0.44 },
    { x: 0, y: -1, z: 0 },
    '#f8fafc',
    { stroke: '#334155', strokeWidth: 0.4, depthBias: -0.07 }
  );

  // Dual chrome exhaust tips (except Tesla EV)
  if (spec.id !== 'tesla_model_s') {
    for (const side of [-1, 1]) {
      const ex = side * hwRear * 0.55;
      addQuad(
        { x: ex + 0.09, y: yRear - 0.025, z: zFloor + 0.09 },
        { x: ex - 0.09, y: yRear - 0.025, z: zFloor + 0.09 },
        { x: ex - 0.09, y: yRear - 0.025, z: zFloor + 0.17 },
        { x: ex + 0.09, y: yRear - 0.025, z: zFloor + 0.17 },
        { x: 0, y: -1, z: 0 },
        chromeTrim,
        { stroke: '#0f172a', strokeWidth: 0.5, depthBias: -0.06 }
      );
    }
  }

  // ---------------- SPOILER (Custom or Default) ----------------
  const activeSpoiler = custom.spoiler !== 'none' ? custom.spoiler : (spec.defaultSpoiler ?? 'none');
  if (activeSpoiler !== 'none' && !isSuv) {
    const sy = yRear + 0.12;
    const sz = zTail + (activeSpoiler === 'gt' ? 0.28 : activeSpoiler === 'sport' ? 0.14 : 0.05);
    const sw = hwRear * (activeSpoiler === 'gt' ? 1.04 : 0.90);
    const chord = activeSpoiler === 'gt' ? 0.24 : 0.14;
    const spoilerColor = activeSpoiler === 'gt' ? '#181c24' : skin.hex;
    if (activeSpoiler === 'gt' || activeSpoiler === 'sport') {
      // Struts
      for (const side of [-1, 1]) {
        const sx = side * sw * 0.42;
        addQuad(
          { x: sx - 0.03, y: sy, z: zTail },
          { x: sx + 0.03, y: sy, z: zTail },
          { x: sx + 0.03, y: sy - 0.04, z: sz },
          { x: sx - 0.03, y: sy - 0.04, z: sz },
          { x: side, y: 0, z: 0 },
          darkTrim,
          { depthBias: -0.09 }
        );
      }
    }
    addQuad(
      { x: -sw, y: sy + chord * 0.5, z: sz },
      { x: sw, y: sy + chord * 0.5, z: sz },
      { x: sw, y: sy - chord * 0.5, z: sz + 0.03 },
      { x: -sw, y: sy - chord * 0.5, z: sz + 0.03 },
      { x: 0, y: -0.1, z: 1 },
      spoilerColor,
      { stroke: 'rgba(255,255,255,0.18)', strokeWidth: 0.6, depthBias: -0.1 }
    );
  }

  return faces;
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  center: Proj3,
  radiusPx: number,
  widthPx: number,
  relYaw: number,
  pitch: number,
  wheelSpin: number,
  rimStyle: RimStyle,
  rimColor: string,
  caliperColor: string
) {
  // Apparent ellipse ratio from side view vs head-on view
  const sideVis = Math.abs(Math.sin(relYaw)); // 1 when viewing wheel face side-on
  const rx = Math.max(widthPx * 0.48, radiusPx * sideVis * 0.96);
  const ry = Math.max(radiusPx * 0.55, radiusPx * Math.cos(pitch * 0.65));

  ctx.save();
  ctx.translate(center.sx, center.sy);

  // Dark tire rubber
  const tireShift = Math.cos(relYaw) * widthPx * 0.35;
  ctx.fillStyle = '#11151b';
  ctx.beginPath();
  ctx.ellipse(tireShift * 0.45, 0, rx + widthPx * 0.18, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1d222b';
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(2, rx), ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Only draw detailed rim spokes & caliper when wheel face is reasonably visible
  if (sideVis > 0.22) {
    const rimRx = rx * 0.68;
    const rimRy = ry * 0.68;

    // Brake disc rotor backing
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(0, 0, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Painted brake caliper
    ctx.fillStyle = caliperColor;
    ctx.beginPath();
    ctx.ellipse(rimRx * 0.45, -rimRy * 0.1, Math.max(1.5, rimRx * 0.34), Math.max(2, rimRy * 0.38), 0, 0, Math.PI * 2);
    ctx.fill();

    // Spokes
    ctx.strokeStyle = rimColor;
    ctx.lineCap = 'round';
    const spokeCount = rimStyle === 'mesh' ? 10 : rimStyle === 'turbine' ? 8 : rimStyle === 'blade' ? 6 : 5;
    ctx.lineWidth = Math.max(1.2, (rimStyle === 'mesh' ? 1.0 : 1.9) * (rimRy / 10));
    for (let i = 0; i < spokeCount; i++) {
      const a = wheelSpin + (i * Math.PI * 2) / spokeCount;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * rimRx * 0.96, Math.sin(a) * rimRy * 0.96);
      ctx.stroke();
    }

    // Rim lip ring
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = Math.max(1.3, 2.0 * (rimRy / 11));
    ctx.beginPath();
    ctx.ellipse(0, 0, rimRx, rimRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Center cap
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1.4, rimRx * 0.24), Math.max(1.4, rimRy * 0.24), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export interface DrawMultiAngleCarOptions {
  spec: CarSpec;
  skin: CarSkin;
  custom?: CarCustomization;
  cx: number;
  cy: number;
  ppm: number;           // pixels per meter at car location
  relYaw: number;        // car.rotation - camera.yaw
  pitch: number;         // camera pitch radians (0.18 low hero .. 1.0 high overview)
  steerAngle?: number;   // front wheels steering radians
  wheelSpin?: number;    // wheel spin radians
  braking?: boolean;
  reversing?: boolean;
  headlightsOn?: boolean;
  ambientDarkness?: number;
  shadowOnly?: boolean;
}

/**
 * Renders any of the 15 vehicles from ANY continuous 360-degree viewing angle
 * using pure 2D mathematical face projection, Fresnel clearcoat shading, and painter's sort.
 * Zero WebGL / Zero Three.js.
 */
export function drawCarMultiAngle(ctx: CanvasRenderingContext2D, opts: DrawMultiAngleCarOptions) {
  const {
    spec, skin, cx, cy, ppm, relYaw, pitch,
    steerAngle = 0,
    wheelSpin = 0,
    braking = false,
    reversing = false,
    headlightsOn = false,
    ambientDarkness = 0,
  } = opts;
  const custom = opts.custom ?? DEFAULT_CUSTOMIZATION;

  const { project } = makeLocalProjector(relYaw, pitch, ppm, cx, cy);

  // 1. Grounded contact shadow ellipse + ambient occlusion
  const hw = spec.width * 0.5;
  const hl = spec.length * 0.5;
  const shadowCorners = [
    project(-hw * 1.10, hl * 1.07, 0),
    project(hw * 1.10, hl * 1.07, 0),
    project(hw * 1.10, -hl * 1.07, 0),
    project(-hw * 1.10, -hl * 1.07, 0),
  ];
  ctx.save();
  if (custom.underglow) {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = Math.max(8, ppm * 0.42);
  }
  ctx.fillStyle = `rgba(0,0,0,${Math.min(0.68, 0.42 + ambientDarkness * 0.25)})`;
  ctx.beginPath();
  ctx.moveTo(shadowCorners[0].sx, shadowCorners[0].sy + ppm * 0.04);
  for (let i = 1; i < 4; i++) ctx.lineTo(shadowCorners[i].sx, shadowCorners[i].sy + ppm * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Headlight beams projected onto ground ahead when lights are on
  if (headlightsOn && ambientDarkness >= 0.15) {
    const beamA = project(-hw * 0.72, hl, 0.04);
    const beamB = project(hw * 0.72, hl, 0.04);
    const beamC = project(hw * 1.9, hl + 6.5, 0.04);
    const beamD = project(-hw * 1.9, hl + 6.5, 0.04);
    const grad = ctx.createLinearGradient(
      (beamA.sx + beamB.sx) * 0.5,
      (beamA.sy + beamB.sy) * 0.5,
      (beamC.sx + beamD.sx) * 0.5,
      (beamC.sy + beamD.sy) * 0.5
    );
    grad.addColorStop(0, `rgba(254, 249, 195, ${Math.min(0.36, ambientDarkness * 0.65)})`);
    grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(beamA.sx, beamA.sy);
    ctx.lineTo(beamB.sx, beamB.sy);
    ctx.lineTo(beamC.sx, beamC.sy);
    ctx.lineTo(beamD.sx, beamD.sy);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Wheels positioned with true wheelbase (far wheels drawn before chassis, near wheels over arch edge)
  const wFrontY = spec.wheelbase * 0.5;
  const wRearY = -spec.wheelbase * 0.5;
  const wX = hw - 0.04;
  const wheelDefs = [
    { x: -wX, y: wFrontY, isFront: true },
    { x: wX, y: wFrontY, isFront: true },
    { x: -wX, y: wRearY, isFront: false },
    { x: wX, y: wRearY, isFront: false },
  ].map((wd) => ({
    ...wd,
    proj: project(wd.x, wd.y, spec.wheelRadius * 0.92),
  }));
  wheelDefs.sort((a, b) => b.proj.depth - a.proj.depth);

  // Far-side wheels (behind car center)
  for (const w of wheelDefs) {
    if (w.proj.depth >= 0) {
      drawWheel(
        ctx,
        w.proj,
        spec.wheelRadius * ppm,
        spec.wheelWidth * ppm,
        relYaw + (w.isFront ? steerAngle : 0),
        pitch,
        wheelSpin,
        custom.rimStyle,
        custom.rimColor,
        custom.caliperColor
      );
    }
  }

  // 3. Body Faces (painter's sorted back-to-front)
  const bodyFaces = buildAutomotiveBodyFaces(
    spec, skin, custom,
    { braking, reversing, headlightsOn, ambientDarkness },
    relYaw, pitch
  );
  const projectedFaces = bodyFaces.map((f) => {
    const pp = f.pts.map((p) => project(p.x, p.y, p.z));
    const avgDepth = pp.reduce((sum, p) => sum + p.depth, 0) / pp.length + (f.depthBias ?? 0);
    return { face: f, pp, avgDepth };
  });
  projectedFaces.sort((a, b) => b.avgDepth - a.avgDepth);

  for (const { face, pp } of projectedFaces) {
    ctx.save();
    if (face.isEmissive) {
      ctx.shadowColor = face.color;
      ctx.shadowBlur = Math.max(5, ppm * 0.25);
    }
    ctx.fillStyle = face.color;
    ctx.beginPath();
    ctx.moveTo(pp[0].sx, pp[0].sy);
    for (let i = 1; i < pp.length; i++) ctx.lineTo(pp[i].sx, pp[i].sy);
    ctx.closePath();
    ctx.fill();

    if (face.stroke) {
      ctx.strokeStyle = face.stroke;
      ctx.lineWidth = face.strokeWidth ?? 0.6;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Near-side wheels (in front of lower body sill for grounded crispness)
  for (const w of wheelDefs) {
    if (w.proj.depth < 0) {
      drawWheel(
        ctx,
        w.proj,
        spec.wheelRadius * ppm,
        spec.wheelWidth * ppm,
        relYaw + (w.isFront ? steerAngle : 0),
        pitch,
        wheelSpin,
        custom.rimStyle,
        custom.rimColor,
        custom.caliperColor
      );
    }
  }
}

// ---------- Pre-Rendered Offscreen Multi-Angle Sprite LRU Cache ----------
const spriteCache = new Map<string, HTMLCanvasElement>();
const MAX_CACHE_ENTRIES = 280;

function trimCache() {
  if (spriteCache.size <= MAX_CACHE_ENTRIES) return;
  const keys = Array.from(spriteCache.keys());
  for (let i = 0; i < 60 && i < keys.length; i++) {
    spriteCache.delete(keys[i]);
  }
}

/**
 * Draws a cached pre-rendered multi-angle vehicle sprite quantized to 72 azimuth steps (5° each)
 * for ultra-smooth 360° parked cars and moving traffic with near-zero CPU overhead.
 */
export function drawCachedCarSprite(
  ctx: CanvasRenderingContext2D,
  spec: CarSpec,
  skin: CarSkin,
  cx: number,
  cy: number,
  ppm: number,
  relYaw: number,
  pitch: number,
  headlightsOn = false,
  ambientDarkness = 0
) {
  const angleIdx = Math.round((((relYaw * 180) / Math.PI) % 360 + 360) % 360 / 5) % 72;
  const pitchIdx = Math.round(pitch * 10);
  const darkIdx = ambientDarkness > 0.2 ? 1 : 0;
  const key = `${spec.id}|${skin.id}|${skin.hex}|${angleIdx}|${pitchIdx}|${darkIdx}|${headlightsOn ? 1 : 0}`;

  let frame = spriteCache.get(key);
  if (!frame && typeof document !== 'undefined') {
    const spriteSize = 220;
    const basePpm = 34;
    frame = document.createElement('canvas');
    frame.width = spriteSize;
    frame.height = spriteSize;
    const fctx = frame.getContext('2d');
    if (fctx) {
      drawCarMultiAngle(fctx, {
        spec,
        skin,
        cx: spriteSize * 0.5,
        cy: spriteSize * 0.56,
        ppm: basePpm,
        relYaw: (angleIdx * 5 * Math.PI) / 180,
        pitch: pitchIdx / 10,
        headlightsOn,
        ambientDarkness,
      });
    }
    spriteCache.set(key, frame);
    trimCache();
  }

  if (frame) {
    const scale = ppm / 34;
    const drawW = frame.width * scale;
    const drawH = frame.height * scale;
    ctx.drawImage(frame, cx - drawW * 0.5, cy - drawH * 0.56, drawW, drawH);
  } else {
    drawCarMultiAngle(ctx, { spec, skin, cx, cy, ppm, relYaw, pitch, headlightsOn, ambientDarkness });
  }
}

export function clearSpriteCache() {
  spriteCache.clear();
}
