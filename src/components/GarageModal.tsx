import { useState } from 'react';
import { X, Coins, Check, Lock, ChevronLeft, ChevronRight, Play, Rotate3d, ZoomIn } from 'lucide-react';
import { CarCustomization, CarId, EnvironmentId, RimStyle, SaveData, SpoilerStyle, TintLevel } from '../game/types';
import {
  CALIPER_SWATCHES,
  CAR_SKINS,
  CAR_SPECS,
  RIM_COLOR_SWATCHES,
  RIM_OPTIONS,
  SPOILER_OPTIONS,
  TINT_OPTIONS,
} from '../game/cars';
import { ENVIRONMENTS } from '../game/environments';
import { getCarCustomization } from '../game/storage';

interface GarageModalProps {
  save: SaveData;
  previewCarId: CarId;
  previewEnvId: EnvironmentId;
  onPreviewCar: (id: CarId) => void;
  onPreviewEnv: (id: EnvironmentId) => void;
  onBuyOrSelectCar: (id: CarId) => void;
  onBuyOrSelectSkin: (skinId: string) => void;
  onUpdateCustomization: (carId: CarId, patch: Partial<CarCustomization>) => void;
  onBuyOrSelectEnv: (id: EnvironmentId) => void;
  onZoomChange: (zoom: number) => void;
  onDriveFree: (envId: EnvironmentId) => void;
  onClose: () => void;
}

type GarageTab = 'cars' | 'paint' | 'custom' | 'locations';

export function GarageModal({
  save,
  previewCarId,
  previewEnvId,
  onPreviewCar,
  onPreviewEnv,
  onBuyOrSelectCar,
  onBuyOrSelectSkin,
  onUpdateCustomization,
  onBuyOrSelectEnv,
  onZoomChange,
  onDriveFree,
  onClose,
}: GarageModalProps) {
  const [tab, setTab] = useState<GarageTab>('cars');
  const [zoom, setZoom] = useState(1.55);

  const carIndex = Math.max(0, CAR_SPECS.findIndex((c) => c.id === previewCarId));
  const car = CAR_SPECS[carIndex];
  const isCarOwned = save.unlockedCars.includes(car.id);
  const isCarSelected = save.selectedCar === car.id;
  const activeSkinId = save.selectedSkin[car.id] ?? 'pearl_white';
  const custom = getCarCustomization(save, car.id);

  const cycleCar = (dir: number) => {
    const nextIdx = (carIndex + dir + CAR_SPECS.length) % CAR_SPECS.length;
    onPreviewCar(CAR_SPECS[nextIdx].id);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Top Bar */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3">
        <div className="hud-panel rounded-lg px-4 py-2.5 flex items-center gap-4">
          <h2 className="font-display text-lg font-bold tracking-wide text-white">GARAGE 360°</h2>
          <span className="h-4 w-px bg-white/15" aria-hidden="true" />
          <div className="flex items-center gap-1.5 text-amber-400 font-mono-num text-sm font-semibold">
            <Coins className="w-4 h-4" />
            {save.coins.toLocaleString()}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hud-panel rounded-lg p-1 flex items-center gap-1">
            {(['cars', 'paint', 'custom', 'locations'] as GarageTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  tab === t ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            aria-label="Close garage"
            className="hud-panel p-2.5 rounded-lg hover:bg-white/10 text-slate-200 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Subtle 360° drag & zoom floating hint above dock */}
      <div className="flex items-center justify-between gap-3 pointer-events-none mb-auto mt-3">
        <div className="hud-panel rounded-lg px-3 py-1.5 flex items-center gap-2 text-[11px] text-slate-300">
          <Rotate3d className="w-3.5 h-3.5 text-amber-400" />
          <span>Drag anywhere to rotate 360°</span>
        </div>

        <div className="pointer-events-auto hud-panel rounded-lg px-3 py-1.5 flex items-center gap-2 text-[11px] text-slate-300">
          <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
          <input
            type="range"
            min={0.95}
            max={2.1}
            step={0.05}
            value={zoom}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setZoom(v);
              onZoomChange(v);
            }}
            className="w-20 sm:w-28 accent-amber-500"
            aria-label="Inspect zoom"
          />
        </div>
      </div>

      {/* Bottom Dock */}
      <div className="pointer-events-auto mx-auto w-full max-w-5xl hud-panel-solid rounded-xl p-4">
        {tab === 'cars' && (
          <div className="flex flex-col md:flex-row items-center gap-5">
            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
              <button
                onClick={() => cycleCar(-1)}
                aria-label="Previous car"
                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="min-w-[210px] text-center md:text-left">
                <div className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
                  {car.brand} · {car.category} · {carIndex + 1}/{CAR_SPECS.length}
                </div>
                <div className="font-display text-xl font-bold text-white leading-tight">{car.name}</div>
                <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{car.description}</p>
              </div>
              <button
                onClick={() => cycleCar(1)}
                aria-label="Next car"
                className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 w-full grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-5">
              {[
                { label: 'Speed', value: car.speedRating },
                { label: 'Handling', value: car.handlingRating },
                { label: 'Braking', value: car.brakingRating },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                    <span>{s.label}</span>
                    <span className="font-mono-num text-white">{s.value}/10</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${s.value * 10}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onBuyOrSelectCar(car.id)}
              disabled={!isCarOwned && save.coins < car.price}
              className={`w-full md:w-44 py-3 px-4 rounded-lg font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                isCarSelected
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                  : isCarOwned
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : save.coins >= car.price
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : 'bg-white/10 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isCarSelected ? (
                <>
                  <Check className="w-4 h-4" /> EQUIPPED
                </>
              ) : isCarOwned ? (
                'EQUIP CAR'
              ) : (
                <>
                  <Coins className="w-4 h-4" /> {car.price.toLocaleString()}
                </>
              )}
            </button>
          </div>
        )}

        {tab === 'paint' && (
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
            {CAR_SKINS.map((skin) => {
              const owned = save.unlockedSkins.includes(skin.id);
              const active = activeSkinId === skin.id;
              const canAfford = save.coins >= skin.price;
              return (
                <button
                  key={skin.id}
                  onClick={() => onBuyOrSelectSkin(skin.id)}
                  disabled={!owned && !canAfford}
                  className={`p-2 rounded-lg border text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    active
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/10'
                  }`}
                >
                  <div
                    className="w-full h-6 rounded border border-white/20 mb-1.5"
                    style={{
                      background:
                        skin.pattern === 'stripe'
                          ? `linear-gradient(90deg, ${skin.hex} 0 38%, ${skin.accentHex} 38% 62%, ${skin.hex} 62%)`
                          : skin.pattern === 'twotone'
                          ? `linear-gradient(180deg, ${skin.hex} 0 48%, ${skin.accentHex} 48%)`
                          : skin.hex,
                    }}
                  />
                  <div className="text-[10px] font-medium text-white truncate">{skin.name}</div>
                  <div className="text-[9px] font-mono-num text-slate-400 flex items-center gap-1 mt-0.5">
                    {active ? (
                      <span className="text-emerald-400">Active</span>
                    ) : owned ? (
                      skin.pattern
                    ) : (
                      <>
                        <Lock className="w-2.5 h-2.5" /> {skin.price}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* Rim Style */}
            <div>
              <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold mb-1.5">Alloy Rims</div>
              <div className="flex flex-wrap gap-1.5">
                {RIM_OPTIONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => onUpdateCustomization(car.id, { rimStyle: r.id as RimStyle })}
                    className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                      custom.rimStyle === r.id ? 'bg-amber-500 text-slate-950 font-semibold' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                {RIM_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => onUpdateCustomization(car.id, { rimColor: hex })}
                    style={{ backgroundColor: hex }}
                    className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                      custom.rimColor === hex ? 'border-amber-400 scale-110' : 'border-white/25'
                    }`}
                    aria-label={`Rim color ${hex}`}
                  />
                ))}
              </div>
            </div>

            {/* Spoiler */}
            <div>
              <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold mb-1.5">Rear Spoiler</div>
              <div className="grid grid-cols-2 gap-1.5">
                {SPOILER_OPTIONS.map((sp) => (
                  <button
                    key={sp.id}
                    onClick={() => onUpdateCustomization(car.id, { spoiler: sp.id as SpoilerStyle })}
                    className={`px-2 py-1.5 rounded text-[11px] font-medium cursor-pointer ${
                      custom.spoiler === sp.id ? 'bg-amber-500 text-slate-950 font-semibold' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {sp.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Window Tint */}
            <div>
              <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold mb-1.5">Window Tint</div>
              <div className="flex gap-1.5">
                {TINT_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onUpdateCustomization(car.id, { tint: t.id as TintLevel })}
                    className={`flex-1 py-1.5 rounded text-[11px] font-medium cursor-pointer ${
                      custom.tint === t.id ? 'bg-amber-500 text-slate-950 font-semibold' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Brake Calipers & Underglow */}
            <div>
              <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold mb-1.5">Calipers & Glow</div>
              <div className="flex items-center gap-1.5 mb-2">
                {CALIPER_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => onUpdateCustomization(car.id, { caliperColor: hex })}
                    style={{ backgroundColor: hex }}
                    className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                      custom.caliperColor === hex ? 'border-amber-400 scale-110' : 'border-white/25'
                    }`}
                    aria-label={`Caliper color ${hex}`}
                  />
                ))}
              </div>
              <button
                onClick={() => onUpdateCustomization(car.id, { underglow: !custom.underglow })}
                className={`w-full py-1.5 rounded text-[11px] font-semibold cursor-pointer ${
                  custom.underglow ? 'bg-sky-500 text-slate-950' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                }`}
              >
                Underglow: {custom.underglow ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        )}

        {tab === 'locations' && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-44 overflow-y-auto custom-scrollbar pr-1">
            {ENVIRONMENTS.map((env) => {
              const owned = save.unlockedEnvironments.includes(env.id);
              const active = previewEnvId === env.id;
              const canAfford = save.coins >= env.price;
              return (
                <div
                  key={env.id}
                  className={`p-2 rounded-lg border flex flex-col justify-between gap-2 ${
                    active ? 'border-amber-400 bg-amber-500/15' : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <button onClick={() => onPreviewEnv(env.id)} className="text-left cursor-pointer">
                    <div className="text-[11px] font-semibold text-white truncate">{env.name}</div>
                    <div className="text-[9px] text-slate-400 line-clamp-1 mt-0.5">{env.subtitle}</div>
                  </button>
                  {owned ? (
                    <button
                      onClick={() => onDriveFree(env.id)}
                      className="w-full py-1 px-2 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play className="w-2.5 h-2.5 fill-emerald-300" /> Drive
                    </button>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => onBuyOrSelectEnv(env.id)}
                      className="w-full py-1 px-2 rounded bg-amber-500 hover:bg-amber-400 disabled:bg-white/10 disabled:text-slate-500 text-slate-950 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed font-mono-num"
                    >
                      <Coins className="w-2.5 h-2.5" /> {env.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
