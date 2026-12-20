import { Play, RotateCcw, Grid, Car, Layers, Trophy, Settings, Coins, Star, Gift, Compass } from 'lucide-react';
import { SaveData } from '../game/types';
import { canClaimDailyReward, computeStats, getDailyRewardAmount } from '../game/storage';

interface MainMenuProps {
  save: SaveData;
  onPlay: () => void;
  onContinue: () => void;
  onOpenLevels: () => void;
  onOpenGarage: () => void;
  onOpenCollection: () => void;
  onOpenFreeDrive: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
  onClaimDaily: () => void;
}

export function MainMenu({
  save,
  onPlay,
  onContinue,
  onOpenLevels,
  onOpenGarage,
  onOpenCollection,
  onOpenFreeDrive,
  onOpenAchievements,
  onOpenSettings,
  onClaimDaily,
}: MainMenuProps) {
  const stats = computeStats(save);
  const canContinue = save.currentLevel > 1 || stats.completedLevels > 0;
  const dailyAvailable = canClaimDailyReward(save);
  const dailyAmount = getDailyRewardAmount(save.dailyStreak);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-9">
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'linear-gradient(95deg, rgba(10,14,20,0.88) 0%, rgba(10,14,20,0.48) 38%, rgba(10,14,20,0.06) 72%, rgba(10,14,20,0.28) 100%)',
        }}
      />

      {/* Top row */}
      <header className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-wide text-white leading-none">
            REAL PARKING <span className="text-amber-400">4K</span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 tracking-wide">
            500 Levels · 15 Vehicles · 360° Camera · 10 Locations
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          {dailyAvailable && (
            <button
              onClick={onClaimDaily}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-xs tracking-wide transition-colors cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-4 h-4" />
              Claim +{dailyAmount}
            </button>
          )}
          <div className="hud-panel rounded-lg px-4 py-2.5 flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-amber-400 font-mono-num font-semibold">
              <Coins className="w-4 h-4" />
              <span>{save.coins.toLocaleString()}</span>
            </div>
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <div className="flex items-center gap-1.5 text-slate-200 font-mono-num">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>{stats.totalStars}</span>
              <span className="text-slate-500 hidden sm:inline">/ {stats.maxStars}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main action navigation */}
      <div className="flex items-end justify-between gap-6">
        <nav className="pointer-events-auto w-full max-w-xs space-y-2.5" aria-label="Main Menu">
          <button
            onClick={canContinue ? onContinue : onPlay}
            className="w-full flex items-center justify-between px-5 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-display font-bold text-lg tracking-wider transition-all cursor-pointer"
          >
            <span className="flex items-center gap-3 whitespace-nowrap">
              <Play className="w-5 h-5 fill-slate-950" />
              {canContinue ? `CONTINUE · LV ${save.currentLevel}` : 'PLAY GAME'}
            </span>
          </button>

          {canContinue && (
            <button
              onClick={onPlay}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg hud-panel hover:bg-white/10 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              Play Level 1
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenLevels}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg hud-panel hover:bg-white/10 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Grid className="w-4 h-4 text-amber-400" />
              500 Levels
            </button>
            <button
              onClick={onOpenGarage}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg hud-panel hover:bg-white/10 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Car className="w-4 h-4 text-amber-400" />
              Garage & Custom
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenCollection}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg hud-panel hover:bg-white/10 text-slate-100 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-amber-400" />
              Car Selection
            </button>
            <button
              onClick={onOpenFreeDrive}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg hud-panel hover:bg-white/10 text-slate-100 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              Free Drive
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              onClick={onOpenAchievements}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg hud-panel hover:bg-white/10 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              Achievements
            </button>
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg hud-panel hover:bg-white/10 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-4 h-4 text-slate-300" />
              Settings
            </button>
          </div>
        </nav>

        <div className="hidden md:flex flex-col items-end gap-1.5 text-xs text-slate-300">
          <div className="font-mono-num">
            Progress: <span className="text-white font-semibold">{stats.completedLevels}/500</span> ({stats.completionPct}%)
          </div>
          <div className="font-mono-num text-slate-400">
            Cars Owned: {save.unlockedCars.length}/15 · Drag Car to Inspect 360°
          </div>
          <div className="text-slate-400">
            W/A/S/D Drive · Space Handbrake · C Camera · R Restart · ESC Pause
          </div>
        </div>
      </div>
    </div>
  );
}
