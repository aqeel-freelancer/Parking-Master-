import React from 'react';
import { HudSnapshot } from '../game/types';

interface InteriorDashProps {
  hud: HudSnapshot;
}

export const InteriorDash: React.FC<InteriorDashProps> = ({ hud }) => {
  const wheelRot = Math.max(-130, Math.min(130, -hud.steerAngleDeg * 2.8));
  const rpmAngle = -125 + Math.min(1, hud.rpmRatio) * 250;
  const spdAngle = -125 + Math.min(1, hud.speedKmh / 90) * 250;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Upper windshield frame + rearview mirror */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#090c11] via-[#090c11]/85 to-transparent" />
      <div className="hidden sm:flex absolute top-3 left-1/2 -translate-x-1/2 w-52 h-11 rounded-xl border-2 border-slate-700 bg-slate-900/80 items-center justify-between px-3 shadow-2xl">
        <span className="text-[10px] font-mono-num text-slate-400">REAR</span>
        <span className={`text-[10px] font-bold ${hud.inBay ? 'text-emerald-400' : 'text-amber-300'}`}>
          {hud.distanceToBay.toFixed(1)}m
        </span>
      </div>

      {/* Animated rain wipers when in a rainy environment */}
      {hud.isRainy && (
        <svg className="absolute inset-x-0 bottom-24 w-full h-48 opacity-75" viewBox="0 0 1200 260" preserveAspectRatio="none">
          <g className="origin-[380px_250px] animate-[wiper_1.8s_ease-in-out_infinite]">
            <line x1="380" y1="250" x2="210" y2="35" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
          </g>
          <g className="origin-[820px_250px] animate-[wiper_1.8s_ease-in-out_infinite]">
            <line x1="820" y1="250" x2="650" y2="35" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
          </g>
          <style>{`
            @keyframes wiper {
              0%, 100% { transform: rotate(-18deg); }
              50% { transform: rotate(52deg); }
            }
          `}</style>
        </svg>
      )}

      {/* A-Pillars */}
      <div className="hidden md:block absolute top-0 left-0 bottom-28 w-16 bg-gradient-to-r from-[#090d14] via-[#0f141d] to-transparent skew-x-[-10deg] -ml-6" />
      <div className="hidden md:block absolute top-0 right-0 bottom-28 w-16 bg-gradient-to-l from-[#090d14] via-[#0f141d] to-transparent skew-x-[10deg] -mr-6" />

      {/* Lower stitched leather dashboard cowl */}
      <div className="absolute inset-x-0 bottom-0 h-[168px] sm:h-[200px] bg-gradient-to-t from-[#080a0f] via-[#11161f] to-[#1a202c] border-t-2 border-slate-700/80 shadow-[0_-18px_48px_rgba(0,0,0,0.85)] flex items-end justify-center gap-6 px-4 pb-3">
        {/* Instrument Cluster (Left/Center) */}
        <div className="flex items-center gap-4 sm:gap-7 mb-2">
          {/* Analog Tachometer */}
          <div className="hidden sm:flex relative w-24 h-24 rounded-full bg-[#090c12] border-2 border-slate-600 items-center justify-center shadow-inner">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="4" strokeDasharray="185 120" transform="rotate(140 50 50)" />
              <line
                x1="50" y1="50" x2="50" y2="16"
                stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round"
                transform={`rotate(${rpmAngle} 50 50)`}
              />
              <circle cx="50" cy="50" r="5" fill="#cbd5e1" />
            </svg>
            <span className="absolute bottom-4 text-[9px] font-mono-num text-slate-400">RPM</span>
          </div>

          {/* Live Rotating Leather Steering Wheel */}
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 -mb-10 sm:-mb-12">
            <svg
              viewBox="0 0 160 160"
              className="w-full h-full drop-shadow-[0_10px_24px_rgba(0,0,0,0.9)]"
              style={{ transform: `rotate(${wheelRot}deg)` }}
            >
              <circle cx="80" cy="80" r="66" fill="none" stroke="#181c24" strokeWidth="18" />
              <circle cx="80" cy="80" r="66" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
              <rect x="75" y="7" width="10" height="14" rx="2" fill="#f59e0b" />
              <path d="M18 80 H60 M100 80 H142 M80 100 V142" stroke="#475569" strokeWidth="15" strokeLinecap="round" />
              <circle cx="80" cy="80" r="24" fill="#0f172a" stroke="#475569" strokeWidth="2.5" />
              <circle cx="80" cy="80" r="9" fill="none" stroke="#f59e0b" strokeWidth="2" />
            </svg>
          </div>

          {/* Analog Speedometer */}
          <div className="hidden sm:flex relative w-24 h-24 rounded-full bg-[#090c12] border-2 border-slate-600 items-center justify-center shadow-inner">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle cx="50" cy="50" r="42" fill="none" stroke={hud.overSpeed ? 'rgba(239,68,68,0.55)' : 'rgba(56,189,248,0.3)'} strokeWidth="4" strokeDasharray="185 120" transform="rotate(140 50 50)" />
              <line
                x1="50" y1="50" x2="50" y2="16"
                stroke={hud.overSpeed ? '#ef4444' : '#38bdf8'} strokeWidth="2.5" strokeLinecap="round"
                transform={`rotate(${spdAngle} 50 50)`}
              />
              <circle cx="50" cy="50" r="5" fill="#cbd5e1" />
            </svg>
            <div className="absolute bottom-3 text-center leading-none">
              <div className={`text-sm font-bold font-mono-num ${hud.overSpeed ? 'text-rose-400' : 'text-white'}`}>{hud.speedKmh}</div>
              <div className="text-[8px] text-slate-400">KM/H</div>
            </div>
          </div>

          {/* Center Infotainment Parking Camera Screen */}
          <div className="hidden lg:flex flex-col justify-between w-48 h-28 rounded-xl bg-[#070a10] border border-slate-700 p-2.5 shadow-inner">
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300">
              <span>PARK ASSIST</span>
              <span className={hud.inBay ? 'text-emerald-400' : 'text-amber-400'}>{hud.gearLabel}</span>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center gap-1">
              <div className={`text-xl font-bold font-mono-num ${hud.inBay ? 'text-emerald-400' : 'text-white'}`}>
                {hud.distanceToBay.toFixed(1)}m
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all ${hud.inBay ? 'bg-emerald-400' : 'bg-amber-400'}`}
                  style={{ width: `${Math.max(8, Math.min(100, 100 - hud.distanceToBay * 5))}%` }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono-num">
              <span>LIMIT {hud.speedLimitKmh}</span>
              <span>ERR {hud.angleErrorDeg}°</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
