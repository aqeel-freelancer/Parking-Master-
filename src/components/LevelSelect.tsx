import { useMemo, useState } from 'react';
import { X, Lock, Star, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Difficulty, SaveData } from '../game/types';
import { getAllLevels } from '../game/levels';
import { computeStats } from '../game/storage';
import { getEnvironmentMeta } from '../game/environments';

interface LevelSelectProps {
  save: SaveData;
  onSelectLevel: (id: number) => void;
  onClose: () => void;
}

const PAGE_SIZE = 30;

export function LevelSelect({ save, onSelectLevel, onClose }: LevelSelectProps) {
  const initialTab: Difficulty =
    save.currentLevel >= 351 ? 'difficult' : save.currentLevel >= 151 ? 'normal' : 'easy';
  const [tab, setTab] = useState<Difficulty>(initialTab);
  const [page, setPage] = useState(0);
  const [jumpVal, setJumpVal] = useState('');

  const allLevels = useMemo(() => getAllLevels(), []);
  const stats = computeStats(save);

  const filtered = useMemo(() => allLevels.filter((l) => l.difficulty === tab), [allLevels, tab]);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const clampedPage = Math.min(page, Math.max(0, totalPages - 1));
  const slice = filtered.slice(clampedPage * PAGE_SIZE, (clampedPage + 1) * PAGE_SIZE);

  const handleTab = (next: Difficulty) => {
    setTab(next);
    setPage(0);
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(jumpVal, 10);
    if (!Number.isFinite(id) || id < 1 || id > 500) return;
    const targetTab: Difficulty = id <= 150 ? 'easy' : id <= 350 ? 'normal' : 'difficult';
    const offset = targetTab === 'easy' ? id - 1 : targetTab === 'normal' ? id - 151 : id - 351;
    setTab(targetTab);
    setPage(Math.floor(offset / PAGE_SIZE));
    setJumpVal('');
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-8 bg-black/70">
      <div className="hud-panel-solid w-full max-w-5xl max-h-[90vh] rounded-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white tracking-wide">Level Selection</h2>
            <p className="text-xs text-slate-400 mt-0.5 font-mono-num">
              {stats.completedLevels} / 500 Completed ({stats.completionPct}%) · {stats.totalStars} / 1500 Stars
            </p>
          </div>

          <form onSubmit={handleJump} className="hidden sm:flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={500}
              value={jumpVal}
              onChange={(e) => setJumpVal(e.target.value)}
              placeholder="Jump #1–500"
              className="w-28 px-3 py-1.5 rounded-md bg-black/40 border border-white/15 text-xs text-white font-mono-num placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              Go
            </button>
          </form>

          <button
            onClick={onClose}
            aria-label="Close level selection"
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Difficulty progress bar */}
        <div className="px-6 pt-4 pb-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-black/40">
            <button
              onClick={() => handleTab('easy')}
              className={`px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'easy' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Easy (1–150) · {stats.easyCompleted}/150
            </button>
            <button
              onClick={() => handleTab('normal')}
              className={`px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'normal' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Normal (151–350) · {stats.normalCompleted}/200
            </button>
            <button
              onClick={() => handleTab('difficult')}
              className={`px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'difficult' ? 'bg-rose-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Difficult (351–500) · {stats.difficultCompleted}/150
            </button>
          </div>

          <div className="w-full sm:w-48 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all"
              style={{ width: `${Math.min(100, stats.completionPct)}%` }}
            />
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            {slice.map((lvl) => {
              const prog = save.levelProgress[lvl.id];
              const unlocked = lvl.id <= save.highestUnlockedLevel;
              const env = getEnvironmentMeta(lvl.environmentId);
              const isCurrent = lvl.id === save.currentLevel;

              return (
                <button
                  key={lvl.id}
                  disabled={!unlocked}
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`relative flex flex-col items-start justify-between p-3 rounded-lg border text-left transition-all ${
                    !unlocked
                      ? 'bg-white/[0.02] border-white/5 text-slate-600 cursor-not-allowed'
                      : isCurrent
                      ? 'bg-amber-500/20 border-amber-400 text-white hover:bg-amber-500/30 cursor-pointer'
                      : prog?.completed
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-white hover:bg-emerald-500/20 cursor-pointer'
                      : 'bg-white/[0.04] border-white/10 text-slate-100 hover:bg-white/10 cursor-pointer'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span className="font-display text-lg font-bold font-mono-num leading-none">{lvl.id}</span>
                    {!unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-600" />
                    ) : prog?.completed ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : null}
                  </div>

                  <div className="mt-2 w-full">
                    <div className="text-[11px] font-medium truncate text-slate-200">
                      {lvl.missionType}
                    </div>
                    <div className="text-[10px] truncate text-slate-400">{env.name}</div>
                  </div>

                  <div className="mt-2 flex items-center gap-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3 h-3 ${
                          prog && prog.stars >= n
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pagination footer */}
        <div className="px-6 py-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
          <span className="font-mono-num">
            Showing {slice[0]?.id ?? 0}–{slice[slice.length - 1]?.id ?? 0} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={clampedPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span className="font-mono-num px-2">
              {clampedPage + 1} / {totalPages}
            </span>
            <button
              disabled={clampedPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
