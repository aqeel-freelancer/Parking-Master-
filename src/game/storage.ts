import {
  AchievementDef,
  CarCustomization,
  CarId,
  EnvironmentId,
  SaveData,
} from './types';

export const SAVE_STORAGE_KEY = 'real_parking_sim_4k_save_v2';

export const DEFAULT_CUSTOMIZATION: CarCustomization = {
  rimStyle: 'sport',
  rimColor: '#cbd5e1',
  spoiler: 'none',
  tint: 'smoke',
  caliperColor: '#ef4444',
  underglow: false,
};

const VALID_CAR_IDS: CarId[] = [
  'corolla', 'civic', 'alto', 'land_cruiser', 'bmw_m5',
  'c_class', 'audi_rs7', 'porsche_911', 'lamborghini', 'nissan_gtr',
  'range_rover', 'fortuner', 'honda_city', 'tesla_model_s', 'ford_mustang',
];

const VALID_ENV_IDS: EnvironmentId[] = [
  'city', 'mall', 'underground', 'airport', 'hotel',
  'residential', 'rooftop', 'night', 'rainy', 'snowy',
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_park', title: 'First License', description: 'Complete your first parking level.', reward: 150 },
  { id: 'perfect_1', title: 'Scratch-Free', description: 'Park with zero collisions.', reward: 120 },
  { id: 'perfect_10', title: 'Precision Driver', description: 'Achieve 10 perfect parks.', reward: 400 },
  { id: 'perfect_50', title: 'Surgical Precision', description: 'Achieve 50 perfect parks.', reward: 1200 },
  { id: 'easy_10', title: 'City Novice', description: 'Complete 10 Easy levels.', reward: 200 },
  { id: 'easy_50', title: 'Lot Regular', description: 'Complete 50 Easy levels.', reward: 500 },
  { id: 'easy_all', title: 'Easy Master', description: 'Complete all 150 Easy levels.', reward: 1500 },
  { id: 'normal_unlock', title: 'Advancing On', description: 'Reach Normal difficulty (Level 151).', reward: 350 },
  { id: 'normal_25', title: 'Urban Navigator', description: 'Complete 25 Normal levels.', reward: 600 },
  { id: 'difficult_unlock', title: 'Pro Division', description: 'Reach Difficult tier (Level 351).', reward: 750 },
  { id: 'stars_30', title: 'Rising Star', description: 'Collect 30 total stars.', reward: 250 },
  { id: 'stars_150', title: 'Gold Standard', description: 'Collect 150 total stars.', reward: 800 },
  { id: 'stars_500', title: 'Parking Legend', description: 'Collect 500 total stars.', reward: 2500 },
  { id: 'car_collector_5', title: 'Growing Garage', description: 'Own 5 real-world vehicles.', reward: 400 },
  { id: 'car_collector_10', title: 'Showroom Boss', description: 'Own 10 real-world vehicles.', reward: 1200 },
  { id: 'car_collector_all', title: 'Full Fleet', description: 'Unlock all 15 vehicles.', reward: 3000 },
  { id: 'custom_skin', title: 'Custom Shop', description: 'Unlock a custom paint finish.', reward: 150 },
  { id: 'env_unlock', title: 'New Horizon', description: 'Unlock a new parking location.', reward: 200 },
  { id: 'daily_reward', title: 'Daily Driver', description: 'Claim a daily reward bonus.', reward: 100 },
  { id: 'coins_3000', title: 'High Roller', description: 'Hold 3,000 coins in your wallet.', reward: 300 },
];

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function canClaimDailyReward(save: SaveData): boolean {
  return save.lastDailyClaimDate !== getTodayKey();
}

export function getDailyRewardAmount(streak: number): number {
  const day = (streak % 7) + 1;
  return 150 + day * 50;
}

export function createDefaultSave(): SaveData {
  return {
    version: 2,
    coins: 900,
    selectedCar: 'corolla',
    unlockedCars: ['corolla', 'alto'],
    selectedSkin: {
      corolla: 'pearl_white',
      alto: 'glacier_silver',
    },
    carCustomizations: {
      corolla: { ...DEFAULT_CUSTOMIZATION },
    },
    unlockedSkins: ['pearl_white', 'glacier_silver', 'obsidian_black', 'crimson_red'],
    unlockedEnvironments: ['city', 'mall', 'residential', 'hotel'],
    highestUnlockedLevel: 1,
    currentLevel: 1,
    levelProgress: {},
    unlockedAchievements: [],
    totalPerfectParks: 0,
    totalCollisions: 0,
    totalLevelsPlayed: 0,
    dailyStreak: 0,
    lastDailyClaimDate: '',
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.75,
      musicVolume: 0.32,
      steeringSensitivity: 1.0,
      showTouchControls: 'auto',
      showGuidelines: true,
      quality: '4k',
      autoQuality: true,
    },
  };
}

export function getCarCustomization(save: SaveData, carId: CarId): CarCustomization {
  return {
    ...DEFAULT_CUSTOMIZATION,
    ...(save.carCustomizations[carId] ?? {}),
  };
}

export function loadSaveData(): SaveData {
  const def = createDefaultSave();
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<SaveData>;

    const unlockedCars = Array.isArray(parsed.unlockedCars)
      ? parsed.unlockedCars.filter((c): c is CarId => VALID_CAR_IDS.includes(c as CarId))
      : def.unlockedCars;
    const finalCars = unlockedCars.length > 0 ? unlockedCars : def.unlockedCars;
    const selectedCar = VALID_CAR_IDS.includes(parsed.selectedCar as CarId) && finalCars.includes(parsed.selectedCar as CarId)
      ? (parsed.selectedCar as CarId)
      : finalCars[0];

    const unlockedEnvs = Array.isArray(parsed.unlockedEnvironments)
      ? parsed.unlockedEnvironments.filter((e): e is EnvironmentId => VALID_ENV_IDS.includes(e as EnvironmentId))
      : def.unlockedEnvironments;

    return {
      ...def,
      ...parsed,
      selectedCar,
      unlockedCars: finalCars,
      unlockedEnvironments: unlockedEnvs.length > 0 ? unlockedEnvs : def.unlockedEnvironments,
      unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
        ? parsed.unlockedSkins
        : def.unlockedSkins,
      selectedSkin: parsed.selectedSkin && typeof parsed.selectedSkin === 'object'
        ? { ...def.selectedSkin, ...parsed.selectedSkin }
        : def.selectedSkin,
      carCustomizations: parsed.carCustomizations && typeof parsed.carCustomizations === 'object'
        ? { ...def.carCustomizations, ...parsed.carCustomizations }
        : def.carCustomizations,
      levelProgress: parsed.levelProgress && typeof parsed.levelProgress === 'object'
        ? parsed.levelProgress
        : {},
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      settings: {
        ...def.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return def;
  }
}

export function writeSaveData(save: SaveData): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeStats(save: SaveData) {
  let totalStars = 0;
  let completedLevels = 0;
  let easyCompleted = 0;
  let normalCompleted = 0;
  let difficultCompleted = 0;

  for (const [key, prog] of Object.entries(save.levelProgress)) {
    const id = Number(key);
    if (prog?.completed) {
      completedLevels++;
      totalStars += prog.stars || 0;
      if (id >= 1 && id <= 150) easyCompleted++;
      else if (id >= 151 && id <= 350) normalCompleted++;
      else if (id >= 351 && id <= 500) difficultCompleted++;
    }
  }

  return {
    totalStars,
    maxStars: 1500,
    completedLevels,
    easyCompleted,
    normalCompleted,
    difficultCompleted,
    completionPct: Math.round((completedLevels / 500) * 1000) / 10,
  };
}

export function evaluateAchievements(save: SaveData): AchievementDef[] {
  const stats = computeStats(save);
  const earned = new Set(save.unlockedAchievements);
  const newlyUnlocked: AchievementDef[] = [];

  const check = (id: string, condition: boolean) => {
    if (!condition || earned.has(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) {
      earned.add(id);
      newlyUnlocked.push(def);
    }
  };

  check('first_park', stats.completedLevels >= 1);
  check('perfect_1', save.totalPerfectParks >= 1);
  check('perfect_10', save.totalPerfectParks >= 10);
  check('perfect_50', save.totalPerfectParks >= 50);
  check('easy_10', stats.easyCompleted >= 10);
  check('easy_50', stats.easyCompleted >= 50);
  check('easy_all', stats.easyCompleted >= 150);
  check('normal_unlock', save.highestUnlockedLevel >= 151);
  check('normal_25', stats.normalCompleted >= 25);
  check('difficult_unlock', save.highestUnlockedLevel >= 351);
  check('stars_30', stats.totalStars >= 30);
  check('stars_150', stats.totalStars >= 150);
  check('stars_500', stats.totalStars >= 500);
  check('car_collector_5', save.unlockedCars.length >= 5);
  check('car_collector_10', save.unlockedCars.length >= 10);
  check('car_collector_all', save.unlockedCars.length >= 15);
  check('custom_skin', save.unlockedSkins.length > 4);
  check('env_unlock', save.unlockedEnvironments.length > 4);
  check('daily_reward', Boolean(save.lastDailyClaimDate));
  check('coins_3000', save.coins >= 3000);

  if (newlyUnlocked.length > 0) {
    save.unlockedAchievements = Array.from(earned);
    for (const a of newlyUnlocked) {
      save.coins += a.reward;
    }
  }
  return newlyUnlocked;
}
