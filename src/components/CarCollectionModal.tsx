import { useEffect, useRef } from 'react';
import { X, Check, Coins, Lock } from 'lucide-react';
import { CarCustomization, CarId, CarSpec, SaveData } from '../game/types';
import { CAR_SPECS, drawCarMultiAngle, getCarSkin } from '../game/cars';
import { getCarCustomization } from '../game/storage';

function CarMultiAngleThumb({
  spec,
  skinId,
  custom,
}: {
  spec: CarSpec;
  skinId?: string;
  custom: CarCustomization;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 220;
    const h = 128;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Showroom radial floor glow
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.65, 8, w * 0.5, h * 0.65, 92);
    grad.addColorStop(0, 'rgba(245,158,11,0.16)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const ppm = Math.min(34, 150 / spec.length);
    drawCarMultiAngle(ctx, {
      spec,
      skin: getCarSkin(skinId, spec.defaultColor),
      custom,
      cx: w * 0.5,
      cy: h * 0.64,
      ppm,
      relYaw: Math.PI * 0.72, // dramatic front 3/4 hero angle
      pitch: 0.28,
      steerAngle: 0.16,
      headlightsOn: true,
      ambientDarkness: 0.2,
    });
  }, [spec, skinId, custom]);

  return <canvas ref={ref} className="w-[220px] h-[128px] mx-auto block" />;
}

interface CarCollectionModalProps {
  save: SaveData;
  onBuyOrSelectCar: (id: CarId) => void;
  onClose: () => void;
}

export function CarCollectionModal({ save, onBuyOrSelectCar, onClose }: CarCollectionModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 md:p-8 bg-black/78">
      <div className="hud-panel-solid w-full max-w-6xl max-h-[90vh] rounded-xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Car Selection</h2>
            <p className="text-xs text-slate-400 mt-0.5 font-mono-num">
              {save.unlockedCars.length} / {CAR_SPECS.length} Vehicles Unlocked · Wallet: {save.coins.toLocaleString()} coins
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close car selection"
            className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAR_SPECS.map((car) => {
            const owned = save.unlockedCars.includes(car.id);
            const selected = save.selectedCar === car.id;
            const canAfford = save.coins >= car.price;
            const skinId = save.selectedSkin[car.id];
            const custom = getCarCustomization(save, car.id);

            return (
              <div
                key={car.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                  selected
                    ? 'bg-amber-500/12 border-amber-400/60'
                    : owned
                    ? 'bg-white/[0.04] border-white/12'
                    : 'bg-white/[0.02] border-white/8'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold">
                        {car.brand} · {car.category}
                      </div>
                      <div className="font-display text-lg font-bold text-white leading-tight">{car.name}</div>
                    </div>
                    {!owned && <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-1" />}
                  </div>

                  <div className="my-2">
                    <CarMultiAngleThumb spec={car} skinId={skinId} custom={custom} />
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{car.description}</p>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
                    {[
                      { label: 'Speed', val: car.speedRating },
                      { label: 'Handle', val: car.handlingRating },
                      { label: 'Brake', val: car.brakingRating },
                    ].map((s) => (
                      <div key={s.label}>
                        <div className="flex justify-between text-slate-400 mb-0.5">
                          <span>{s.label}</span>
                          <span className="font-mono-num text-white">{s.val}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-amber-400" style={{ width: `${s.val * 10}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => onBuyOrSelectCar(car.id)}
                  disabled={!owned && !canAfford}
                  className={`w-full py-2.5 rounded-lg font-display font-bold text-xs tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                    selected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : owned
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : canAfford
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-white/10 text-slate-500'
                  }`}
                >
                  {selected ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> EQUIPPED
                    </>
                  ) : owned ? (
                    'EQUIP'
                  ) : (
                    <>
                      <Coins className="w-3.5 h-3.5" /> UNLOCK · {car.price.toLocaleString()}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
