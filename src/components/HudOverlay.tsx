import { useEffect, useState } from 'react';
import { RotateCcw, Pause, Volume2, VolumeX, Check, Camera, AlertTriangle } from 'lucide-react';
import { CarInputState, HudSnapshot } from '../game/types';
import { CAMERA_MODE_LABELS } from '../game/camera';
import { TouchWheel } from './TouchWheel';
import { InteriorDash } from './InteriorDash';

interface HudOverlayProps {
  hud: HudSnapshot;
  soundEnabled: boolean;
  showTouchControls: boolean | 'auto';
  onToggleSound: () => void;
  onCycleCamera: () => void;
  onPause: () => void;
  onReset: () => void;
  onTouchInput: (patch: Partial<CarInputState>) => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function HudOverlay({
  hud,
  soundEnabled,
  showTouchControls,
  onToggleSound,
  onCycleCamera,
  onPause,
  onReset,
  onTouchInput,
}: HudOverlayProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice(
      typeof window !== 'undefined' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 860)
    );
  }, []);

  const displayTouch = showTouchControls === true || (showTouchControls === 'auto' && isTouchDevice);
  const timeRemaining = hud.timeLimit > 0 ? Math.max(0, hud.timeLimit - hud.timer) : hud.timer;
  const timeUrgent = hud.timeLimit > 0 && timeRemaining < 15;
  const showAlignBox = !hud.freeDrive && (hud.distanceToBay < 11 || hud.positionOk);

  return (
    <>
      {hud.cameraMode === 'interior' && <InteriorDash hud={hud} />}

      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
        {hud.collisionFlash > 0.05 && (
          <div
            className="pointer-events-none fixed inset-0 border-8 border-red-500/80 transition-opacity"
            style={{ opacity: hud.collisionFlash * 0.65 }}
          />
        )}

        {/* TOP BAR */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="hud-panel rounded-lg px-3.5 py-2 max-w-[260px] sm:max-w-sm">
            <div className="flex items-center gap-2 text-[11px] text-amber-400 font-semibold tracking-wide">
              <span>{hud.freeDrive ? 'FREE DRIVE' : `LV ${hud.levelId}`}</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span className="text-slate-300 font-normal truncate">{hud.missionType}</span>
              <span className="text-white/25 hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-slate-400 font-normal hidden sm:inline truncate">{hud.environmentName}</span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-200 mt-0.5 leading-snug">{hud.objective}</p>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {/* Realistic Speed Limit Sign */}
            <div
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white flex flex-col items-center justify-center border-[3px] shadow-md shrink-0 ${
                hud.overSpeed ? 'border-red-600 animate-pulse' : 'border-red-500'
              }`}
              title={`Speed Limit: ${hud.speedLimitKmh} km/h`}
            >
              <span className="font-mono-num text-xs sm:text-sm font-black text-slate-950 leading-none">
                {hud.speedLimitKmh}
              </span>
              <span className="text-[6px] font-bold text-slate-600 leading-none">MAX</span>
            </div>

            <div className="hud-panel rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2.5 sm:gap-3 text-xs">
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-slate-400 leading-none">
                  {hud.timeLimit > 0 ? 'LEFT' : 'TIME'}
                </span>
                <span
                  className={`font-mono-num text-xs sm:text-sm font-bold leading-tight mt-0.5 ${
                    timeUrgent ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {formatTime(timeRemaining)}
                </span>
              </div>

              {!hud.freeDrive && (
                <>
                  <span className="h-5 w-px bg-white/15" aria-hidden="true" />
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] text-slate-400 leading-none">HITS</span>
                    <span
                      className={`font-mono-num text-xs sm:text-sm font-bold leading-tight mt-0.5 ${
                        hud.collisions > 0 ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {hud.maxCollisions < 90 ? `${hud.collisions}/${hud.maxCollisions}` : hud.collisions}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* 360° Camera Switcher Button */}
            <button
              onClick={onCycleCamera}
              title="Switch Camera View (C)"
              aria-label="Switch Camera"
              className="hud-panel px-2.5 py-2 sm:py-2.5 rounded-lg hover:bg-white/15 text-amber-300 flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden md:inline">{CAMERA_MODE_LABELS[hud.cameraMode]}</span>
            </button>

            <button
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
              aria-label="Toggle Sound"
              className="hud-panel p-2 sm:p-2.5 rounded-lg hover:bg-white/15 text-slate-200 hover:text-white cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
            </button>

            <button
              onClick={onReset}
              title="Restart (R)"
              aria-label="Restart Level"
              className="hud-panel p-2 sm:p-2.5 rounded-lg hover:bg-white/15 text-slate-200 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onPause}
              title="Pause (ESC)"
              aria-label="Pause"
              className="hud-panel p-2 sm:p-2.5 rounded-lg hover:bg-white/15 text-slate-200 hover:text-white cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Speed Limit Warning Banner */}
        {hud.overSpeed && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 bg-rose-600/95 text-white px-4 py-1.5 rounded-lg flex items-center gap-2 text-xs font-display font-bold tracking-wider shadow-lg">
            <AlertTriangle className="w-4 h-4" />
            SPEED LIMIT {hud.speedLimitKmh} KM/H — SLOW DOWN
          </div>
        )}

        {/* TOP-CENTER Parking alignment feedback */}
        {showAlignBox && !hud.overSpeed && (
          <div className="fixed top-20 sm:top-4 left-1/2 -translate-x-1/2 hud-panel rounded-lg px-4 py-2 flex flex-col items-center gap-1.5 min-w-[225px]">
            <div className="flex items-center gap-3 text-[11px] font-medium">
              <span className={hud.positionOk ? 'text-emerald-400 flex items-center gap-1' : 'text-slate-400'}>
                {hud.positionOk && <Check className="w-3 h-3" />} Zone
              </span>
              <span className={hud.angleOk && hud.directionOk ? 'text-emerald-400 flex items-center gap-1' : 'text-slate-400'}>
                {hud.angleOk && hud.directionOk && <Check className="w-3 h-3" />}
                {!hud.directionOk ? 'Wrong End' : `Angle ${hud.angleErrorDeg}°`}
              </span>
              <span className={hud.stoppedOk ? 'text-emerald-400 flex items-center gap-1' : 'text-amber-300'}>
                {hud.stoppedOk && <Check className="w-3 h-3" />} Stop
              </span>
            </div>
            {hud.parkingProgress > 0.01 && (
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-75"
                  style={{ width: `${Math.round(hud.parkingProgress * 100)}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* BOTTOM BAR */}
        <div className="flex items-end justify-between gap-2 sm:gap-4">
          {displayTouch ? (
            <div className="pointer-events-auto flex items-end gap-2">
              <TouchWheel
                size={126}
                onSteer={(val) => onTouchInput({ analogSteer: val })}
              />
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3 hud-panel rounded-lg px-3.5 py-2 text-[11px] text-slate-300">
              <span><kbd className="font-mono-num text-white font-semibold">W/S</kbd> Drive</span>
              <span className="text-white/20">·</span>
              <span><kbd className="font-mono-num text-white font-semibold">A/D</kbd> Steer</span>
              <span className="text-white/20">·</span>
              <span><kbd className="font-mono-num text-white font-semibold">C</kbd> Camera</span>
              <span className="text-white/20">·</span>
              <span><kbd className="font-mono-num text-white font-semibold">Space</kbd> Handbrake</span>
              <span className="text-white/20">·</span>
              <span className="text-slate-400">Drag 360°</span>
            </div>
          )}

          <div className="flex items-end gap-2 sm:gap-3">
            {displayTouch && (
              <div className="pointer-events-auto flex items-end gap-1.5 sm:gap-2">
                {/* Reverse / Drive Gear Toggle */}
                <button
                  onClick={() => onTouchInput({ reverseGear: !hud.reverseMode })}
                  className={`hud-panel w-11 h-14 rounded-lg text-xs font-display font-bold cursor-pointer ${
                    hud.reverseMode
                      ? 'border-rose-500 text-rose-400 bg-rose-500/20'
                      : 'border-emerald-500/40 text-emerald-300'
                  }`}
                >
                  {hud.reverseMode ? 'R' : 'D'}
                </button>
                <button
                  onPointerDown={() => onTouchInput({ handbrake: true })}
                  onPointerUp={() => onTouchInput({ handbrake: false })}
                  onPointerLeave={() => onTouchInput({ handbrake: false })}
                  onPointerCancel={() => onTouchInput({ handbrake: false })}
                  className="hud-panel w-11 h-14 rounded-lg active:bg-rose-500/40 text-[10px] font-bold text-rose-300 touch-none"
                >
                  HB
                </button>
                <button
                  onPointerDown={() => onTouchInput({ brake: true })}
                  onPointerUp={() => onTouchInput({ brake: false })}
                  onPointerLeave={() => onTouchInput({ brake: false })}
                  onPointerCancel={() => onTouchInput({ brake: false })}
                  className="hud-panel w-13 h-16 rounded-lg active:bg-rose-500/40 text-xs font-bold text-rose-200 touch-none"
                >
                  BRK
                </button>
                <button
                  onPointerDown={() => onTouchInput({ throttle: true })}
                  onPointerUp={() => onTouchInput({ throttle: false })}
                  onPointerLeave={() => onTouchInput({ throttle: false })}
                  onPointerCancel={() => onTouchInput({ throttle: false })}
                  className="hud-panel w-15 h-20 rounded-lg active:bg-emerald-500/40 border-emerald-500/40 text-xs font-bold text-emerald-300 touch-none"
                >
                  GAS
                </button>
              </div>
            )}

            {/* Hide external digital gauge strip when inside realistic Interior Dashboard mode */}
            {hud.cameraMode !== 'interior' && (
              <div className="hud-panel rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center gap-3 sm:gap-4">
                <div className="text-right min-w-[64px] sm:min-w-[74px]">
                  <div
                    className={`font-display text-2xl sm:text-4xl font-bold font-mono-num leading-none ${
                      hud.overSpeed ? 'text-rose-400' : 'text-white'
                    }`}
                  >
                    {hud.speedKmh}
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-slate-400 tracking-wider mt-0.5">KM/H</div>
                  <div className="mt-1.5 w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full transition-all duration-75"
                      style={{
                        width: `${Math.min(100, Math.round(hud.rpmRatio * 100))}%`,
                        backgroundColor: hud.rpmRatio > 0.85 ? '#ef4444' : '#f59e0b',
                      }}
                    />
                  </div>
                </div>

                <div className="h-11 w-px bg-white/15" aria-hidden="true" />

                <div className="flex flex-col items-center min-w-[30px]">
                  <span className="text-[9px] text-slate-400 uppercase">GEAR</span>
                  <span
                    className={`font-display text-xl sm:text-2xl font-bold leading-none mt-0.5 ${
                      hud.gearLabel === 'R'
                        ? 'text-rose-400'
                        : hud.gearLabel === 'P'
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {hud.gearLabel}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
