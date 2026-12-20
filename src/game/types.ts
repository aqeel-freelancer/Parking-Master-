export type Difficulty = 'easy' | 'normal' | 'difficult';

export type ScreenMode =
  | 'menu'
  | 'playing'
  | 'paused'
  | 'complete'
  | 'failed'
  | 'levels'
  | 'garage'
  | 'collection'
  | 'settings'
  | 'achievements';

export type EnvironmentId =
  | 'city'
  | 'mall'
  | 'underground'
  | 'airport'
  | 'hotel'
  | 'residential'
  | 'rooftop'
  | 'night'
  | 'rainy'
  | 'snowy';

export type CarId =
  | 'corolla'
  | 'civic'
  | 'alto'
  | 'land_cruiser'
  | 'bmw_m5'
  | 'c_class'
  | 'audi_rs7'
  | 'porsche_911'
  | 'lamborghini'
  | 'nissan_gtr'
  | 'range_rover'
  | 'fortuner'
  | 'honda_city'
  | 'tesla_model_s'
  | 'ford_mustang';

export type CameraViewMode =
  | 'follow'
  | 'orbit'
  | 'front'
  | 'rear'
  | 'side_left'
  | 'side_right'
  | 'interior';

export type RimStyle = 'sport' | 'mesh' | 'turbine' | 'blade' | 'classic';
export type SpoilerStyle = 'none' | 'lip' | 'sport' | 'gt';
export type TintLevel = 'clear' | 'smoke' | 'limo';

export interface CarCustomization {
  rimStyle: RimStyle;
  rimColor: string;
  spoiler: SpoilerStyle;
  tint: TintLevel;
  caliperColor: string;
  underglow: boolean;
}

export type BodyArchetype =
  | 'hatch'
  | 'sedan'
  | 'suv'
  | 'coupe'
  | 'fastback'
  | 'supercar'
  | 'muscle';

export interface CarSpec {
  id: CarId;
  name: string;
  brand: string;
  category: string;
  bodyType: BodyArchetype;
  price: number;
  length: number;        // world meters
  width: number;         // world meters
  height: number;        // world meters (for multi-angle sprite silhouette)
  hoodLength: number;    // normalized 0..1 of length
  cabinLength: number;   // normalized 0..1 of length
  trunkLength: number;   // normalized 0..1 of length
  groundClearance: number; // world meters
  wheelbase: number;     // world meters
  wheelRadius: number;   // world meters
  wheelWidth: number;    // world meters
  maxSpeed: number;      // m/s forward
  maxReverse: number;    // m/s reverse
  acceleration: number;  // m/s^2
  braking: number;       // m/s^2
  maxSteerAngle: number; // radians
  steerSpeed: number;    // rad/s
  handlingRating: number; // 1-10
  speedRating: number;    // 1-10
  brakingRating: number;  // 1-10
  defaultColor: string;
  secondaryColor: string;
  description: string;
  grilleStyle: 'horizontal' | 'kidney' | 'hex' | 'mesh' | 'flush' | 'slats' | 'splitter' | 'vented' | 'bars';
  headlightStyle: 'sleek' | 'angel' | 'round' | 'ydrl' | 'matrix' | 'strip' | 'tall';
  taillightStyle: 'bar' | 'split' | 'quad_round' | 'tribar' | 'yshape' | 'cshape' | 'blade';
  roofRails?: boolean;
  defaultSpoiler?: SpoilerStyle;
}

export type SkinPattern = 'solid' | 'metallic' | 'stripe' | 'twotone' | 'matte' | 'pearl';

export interface CarSkin {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
  pattern: SkinPattern;
  price: number;
}

export interface EnvironmentMeta {
  id: EnvironmentId;
  name: string;
  subtitle: string;
  price: number;
  backdropUrl: string;
  skyTop: string;
  skyBottom: string;
  horizonFog: string;
  groundColor: string;
  roadColor: string;
  roadSecondary: string;
  lineColor: string;
  curbColor: string;
  buildingColor: string;
  buildingAccent: string;
  roofColor: string;
  treeColor: string;
  ambientDarkness: number; // 0 = bright day, 0.52 = night
  isNight?: boolean;
  isRainy?: boolean;
  isSnowy?: boolean;
  isIndoor?: boolean;
  isRooftop?: boolean;
  hasPuddles?: boolean;
}

export type ParkingRequirement = 'forward' | 'reverse' | 'parallel' | 'any';

export type ObstacleKind =
  | 'wall'
  | 'pillar'
  | 'barrier'
  | 'cone'
  | 'car'
  | 'planter'
  | 'tree'
  | 'lamp'
  | 'curb';

export interface LevelObstacle {
  kind: ObstacleKind;
  x: number;
  y: number;
  width: number;  // lateral width across local X
  length: number; // longitudinal length along local Y
  rotation: number; // radians; 0 faces UP (-Y)
  color?: string;
  carId?: CarId;
}

export interface TrafficAgentDef {
  id: string;
  carId: CarId;
  color: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speed: number; // m/s
  width: number;
  length: number;
  phase: number; // 0..1 initial progress
}

export interface TrafficAgentState {
  def: TrafficAgentDef;
  x: number;
  y: number;
  rotation: number;
  progress: number;
  dir: 1 | -1;
  wheelPhase: number;
}

export interface ParkingBay {
  x: number;
  y: number;
  width: number;
  length: number;
  rotation: number;
  requirement: ParkingRequirement;
}

export interface LevelData {
  id: number; // 1..500
  name: string;
  difficulty: Difficulty;
  environmentId: EnvironmentId;
  missionType: string;
  objective: string;
  arenaWidth: number;
  arenaHeight: number;
  startX: number;
  startY: number;
  startRotation: number;
  bay: ParkingBay;
  obstacles: LevelObstacle[];
  traffic: TrafficAgentDef[];
  timeLimit: number;     // 0 = no limit
  parTime: number;       // target time for 3 stars
  speedLimit: number;    // km/h
  maxCollisions: number;
  posTolerance: number;
  angleTolerance: number;
  coinReward: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0-3
  bestTime: number;
  bestCollisions: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  reward: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  steeringSensitivity: number; // 0.6..1.4
  showTouchControls: boolean | 'auto';
  showGuidelines: boolean;
  quality: '4k' | 'high' | 'balanced';
  autoQuality: boolean;
}

export interface SaveData {
  version: number;
  coins: number;
  selectedCar: CarId;
  unlockedCars: CarId[];
  selectedSkin: Record<string, string>; // carId -> skinId
  carCustomizations: Record<string, CarCustomization>;
  unlockedSkins: string[];
  unlockedEnvironments: EnvironmentId[];
  highestUnlockedLevel: number;
  currentLevel: number;
  levelProgress: Record<number, LevelProgress>;
  unlockedAchievements: string[];
  totalPerfectParks: number;
  totalCollisions: number;
  totalLevelsPlayed: number;
  dailyStreak: number;
  lastDailyClaimDate: string; // YYYY-MM-DD
  settings: GameSettings;
}

export interface HudSnapshot {
  speedKmh: number;
  speedMs: number;
  speedLimitKmh: number;
  overSpeed: boolean;
  steerAngleDeg: number;
  rpmRatio: number;
  gearLabel: string; // 'P' | 'R' | 'N' | 'D1'..'D5'
  reverseMode: boolean;
  timer: number;
  timeLimit: number;
  collisions: number;
  maxCollisions: number;
  parkingProgress: number; // 0..1
  inBay: boolean;
  positionOk: boolean;
  angleOk: boolean;
  stoppedOk: boolean;
  directionOk: boolean;
  distanceToBay: number;
  angleErrorDeg: number;
  handbrakeActive: boolean;
  isReversing: boolean;
  collisionFlash: number;
  freeDrive: boolean;
  cameraMode: CameraViewMode;
  cameraYawDeg: number;
  cameraZoom: number;
  levelId: number;
  levelName: string;
  objective: string;
  missionType: string;
  difficulty: Difficulty;
  environmentId: EnvironmentId;
  environmentName: string;
  isRainy: boolean;
  trafficCount: number;
  fpsEstimate: number;
  activeQuality: '4k' | 'high' | 'balanced';
}

export interface LevelResult {
  levelId: number;
  levelName: string;
  stars: number;
  time: number;
  parTime: number;
  collisions: number;
  baseReward: number;
  timeBonus: number;
  perfectBonus: number;
  totalEarned: number;
  isNewBest: boolean;
  newlyUnlockedAchievements: AchievementDef[];
  nextLevelId: number | null;
}

export interface CarInputState {
  throttle: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  handbrake: boolean;
  analogSteer?: number | null; // -1 (right) .. +1 (left), overrides left/right when set
  reverseGear?: boolean;       // toggleable reverse drive for touch/buttons
}
