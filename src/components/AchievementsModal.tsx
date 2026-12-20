import { X, Trophy, Check, Coins } from 'lucide-react';
import { SaveData } from '../game/types';
import { ACHIEVEMENTS } from '../game/storage';

interface AchievementsModalProps {
  save: SaveData;
  onClose: () => void;
}

export function AchievementsModal({ save, onClose }: AchievementsModalProps) {
  const unlockedSet = new Set(save.unlockedAchievements);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/72">
      <div className="hud-panel-solid w-full max-w-3xl max-h-[88vh] rounded-xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Achievements</h2>
            <p className="text-xs text-slate-400 mt-0.5 font-mono-num">
              {save.unlockedAchievements.length} / {ACHIEVEMENTS.length} Unlocked
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close achievements"
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-lg border flex items-start justify-between gap-3 ${
                  unlocked
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-white/[0.03] border-white/10 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-md ${
                      unlocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    {unlocked ? <Check className="w-4 h-4" /> : <Trophy className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{ach.title}</div>
                    <p className="text-xs text-slate-400 mt-0.5">{ach.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-mono-num text-amber-400 shrink-0">
                  <Coins className="w-3.5 h-3.5" /> {ach.reward}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
