import { X } from 'lucide-react';
import { GameSettings } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (patch: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({ settings, onChange, onResetProgress, onClose }: SettingsModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/78">
      <div className="hud-panel-solid w-full max-w-lg rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="font-display text-2xl font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm max-h-[75vh] overflow-y-auto custom-scrollbar">
          {/* Audio */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">Audio</div>
            <div className="flex items-center justify-between">
              <span className="text-slate-200">Sound Effects & Engine</span>
              <button
                onClick={() => onChange({ soundEnabled: !settings.soundEnabled })}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  settings.soundEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'
                }`}
              >
                {settings.soundEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <label className="block">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>SFX Volume</span>
                <span className="font-mono-num">{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => onChange({ sfxVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>

            <div className="flex items-center justify-between">
              <span className="text-slate-200">Background Music</span>
              <button
                onClick={() => onChange({ musicEnabled: !settings.musicEnabled })}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  settings.musicEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'
                }`}
              >
                {settings.musicEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <label className="block">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Music Volume</span>
                <span className="font-mono-num">{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(e) => onChange({ musicVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>
          </div>

          <hr className="border-white/10" />

          {/* Driving & Performance */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">Driving & Display</div>
            <label className="block">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Steering Sensitivity</span>
                <span className="font-mono-num">{settings.steeringSensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={settings.steeringSensitivity}
                onChange={(e) => onChange({ steeringSensitivity: parseFloat(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>

            <div className="flex items-center justify-between">
              <span className="text-slate-200">Parking Guidelines</span>
              <button
                onClick={() => onChange({ showGuidelines: !settings.showGuidelines })}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  settings.showGuidelines ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'
                }`}
              >
                {settings.showGuidelines ? 'Shown' : 'Hidden'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-slate-200">Auto Adaptive Quality</div>
                <div className="text-[11px] text-slate-400">Adjusts sharpness automatically for smooth FPS.</div>
              </div>
              <button
                onClick={() => onChange({ autoQuality: !settings.autoQuality })}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  settings.autoQuality ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-300'
                }`}
              >
                {settings.autoQuality ? 'Auto' : 'Manual'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-200">Touch Wheel & Pedals</span>
              <div className="flex p-0.5 rounded-md bg-black/40">
                {(['auto', true, false] as const).map((val) => (
                  <button
                    key={String(val)}
                    onClick={() => onChange({ showTouchControls: val })}
                    className={`px-2.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                      settings.showTouchControls === val ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {val === 'auto' ? 'Auto' : val ? 'On' : 'Off'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-200">Render Sharpness</span>
              <div className="flex p-0.5 rounded-md bg-black/40">
                {([
                  { key: 'balanced', label: 'Balanced' },
                  { key: 'high', label: 'High' },
                  { key: '4k', label: '4K UHD' },
                ] as const).map((q) => (
                  <button
                    key={q.key}
                    onClick={() => onChange({ quality: q.key })}
                    className={`px-2.5 py-1.5 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      settings.quality === q.key ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-white/10" />

          <div className="flex items-center justify-between pt-1">
            <div>
              <div className="text-slate-200 text-xs font-medium">Reset Saved Progress</div>
              <div className="text-[11px] text-slate-500">Erases levels, stars, coins, cars, and skins.</div>
            </div>
            <button
              onClick={onResetProgress}
              className="px-3 py-1.5 rounded-md bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-xs font-semibold text-rose-300 cursor-pointer"
            >
              Reset Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
