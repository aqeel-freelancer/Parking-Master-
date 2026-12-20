import { Star, Coins, RotateCcw, ArrowRight, Home, Trophy, Play } from 'lucide-react';
import { LevelResult } from '../game/types';

interface LevelCompleteModalProps {
  result: LevelResult;
  onNext: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export function LevelCompleteModal({ result, onNext, onRetry, onMenu }: LevelCompleteModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/72">
      <div className="hud-panel-solid w-full max-w-md rounded-xl p-6 text-center">
        <div className="text-xs font-semibold tracking-widest text-emerald-400 uppercase">
          Parked Successfully
        </div>
        <h2 className="font-display text-3xl font-bold text-white mt-1">
          Level {result.levelId} Complete
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">{result.levelName}</p>

        {/* Stars */}
        <div className="flex items-center justify-center gap-3 my-5">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-11 h-11 transition-transform ${
                result.stars >= n
                  ? 'text-amber-400 fill-amber-400 scale-105'
                  : 'text-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 text-left text-xs bg-black/30 rounded-lg p-3.5 border border-white/10">
          <div className="flex justify-between">
            <span className="text-slate-400">Time</span>
            <span className="font-mono-num text-white font-semibold">{result.time.toFixed(1)}s</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Par Time</span>
            <span className="font-mono-num text-slate-300">{result.parTime}s</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Collisions</span>
            <span className={`font-mono-num font-semibold ${result.collisions === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {result.collisions}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Perfect Bonus</span>
            <span className="font-mono-num text-emerald-400">+{result.perfectBonus}</span>
          </div>
        </div>

        {/* Coins earned */}
        <div className="mt-4 flex items-center justify-between px-4 py-3 rounded-lg bg-amber-500/15 border border-amber-400/30">
          <span className="text-xs font-medium text-amber-200">Total Reward</span>
          <span className="flex items-center gap-1.5 font-display text-xl font-bold text-amber-400 font-mono-num">
            <Coins className="w-5 h-5" /> +{result.totalEarned}
          </span>
        </div>

        {/* Newly unlocked achievements */}
        {result.newlyUnlockedAchievements.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {result.newlyUnlockedAchievements.map((ach) => (
              <div
                key={ach.id}
                className="flex items-center justify-between px-3 py-2 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-xs"
              >
                <span className="flex items-center gap-2 text-emerald-300 font-medium">
                  <Trophy className="w-3.5 h-3.5" /> {ach.title}
                </span>
                <span className="font-mono-num text-amber-400">+{ach.reward}</span>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          <button
            onClick={onMenu}
            className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <Home className="w-4 h-4" /> Menu
          </button>
          <button
            onClick={onRetry}
            className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Retry
          </button>
          {result.nextLevelId ? (
            <button
              onClick={onNext}
              className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 cursor-pointer"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onMenu}
              className="flex items-center justify-center gap-1.5 py-3 rounded-lg bg-emerald-500 text-xs font-bold text-slate-950 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface LevelFailedModalProps {
  reason: 'time' | 'collisions';
  levelId: number;
  onRetry: () => void;
  onMenu: () => void;
}

export function LevelFailedModal({ reason, levelId, onRetry, onMenu }: LevelFailedModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/72">
      <div className="hud-panel-solid w-full max-w-sm rounded-xl p-6 text-center">
        <div className="text-xs font-semibold tracking-widest text-rose-400 uppercase">
          Attempt Failed
        </div>
        <h2 className="font-display text-3xl font-bold text-white mt-1">
          {reason === 'time' ? 'Time Expired' : 'Too Many Hits'}
        </h2>
        <p className="text-xs text-slate-400 mt-2">
          {reason === 'time'
            ? `You ran out of time on Level ${levelId}. Take a tighter line and try again.`
            : `Your vehicle exceeded the collision limit on Level ${levelId}. Brake earlier and steer smoothly.`}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={onMenu}
            className="flex items-center justify-center gap-2 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold text-white cursor-pointer"
          >
            <Home className="w-4 h-4" /> Menu
          </button>
          <button
            onClick={onRetry}
            className="flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-sm font-bold text-slate-950 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    </div>
  );
}

interface PauseModalProps {
  levelLabel: string;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onLevels: () => void;
  onMenu: () => void;
}

export function PauseModal({ levelLabel, onResume, onRestart, onSettings, onLevels, onMenu }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/72">
      <div className="hud-panel-solid w-full max-w-xs rounded-xl p-6 text-center space-y-2.5">
        <div className="mb-4">
          <div className="text-xs text-amber-400 font-semibold tracking-wider uppercase">{levelLabel}</div>
          <h2 className="font-display text-3xl font-bold text-white mt-0.5">Paused</h2>
        </div>

        <button
          onClick={onResume}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-base cursor-pointer"
        >
          <Play className="w-4 h-4 fill-slate-950" /> Resume
        </button>
        <button
          onClick={onRestart}
          className="w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium text-white cursor-pointer"
        >
          Restart Level
        </button>
        <button
          onClick={onLevels}
          className="w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium text-white cursor-pointer"
        >
          Level Selection
        </button>
        <button
          onClick={onSettings}
          className="w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium text-white cursor-pointer"
        >
          Settings
        </button>
        <button
          onClick={onMenu}
          className="w-full py-2.5 rounded-lg bg-white/5 hover:bg-white/15 text-sm font-medium text-slate-300 cursor-pointer"
        >
          Main Menu
        </button>
      </div>
    </div>
  );
}
