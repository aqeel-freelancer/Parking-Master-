import React, { useRef, useState } from 'react';

interface TouchWheelProps {
  onSteer: (value: number | null) => void; // +1 full left, -1 full right, null released
  size?: number;
}

export const TouchWheel: React.FC<TouchWheelProps> = ({ onSteer, size = 128 }) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const startAngleRef = useRef(0);
  const [angleDeg, setAngleDeg] = useState(0);

  const getPointerAngle = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    return Math.atan2(clientY - cy, clientX - cx);
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    startAngleRef.current = getPointerAngle(e.clientX, e.clientY);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    const cur = getPointerAngle(e.clientX, e.clientY);
    let delta = cur - startAngleRef.current;
    // Wrap delta cleanly across -pi/+pi
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    const clampedDeg = Math.max(-135, Math.min(135, (delta * 180) / Math.PI));
    setAngleDeg(clampedDeg);
    // Turning wheel CCW (negative deg) steers LEFT (+1 in physics.ts)
    onSteer(-clampedDeg / 135);
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    setAngleDeg(0);
    onSteer(null);
  };

  return (
    <div
      ref={wheelRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      style={{ width: size, height: size, touchAction: 'none' }}
      className="relative flex items-center justify-center rounded-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Touch steering wheel"
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
        style={{ transform: `rotate(${angleDeg}deg)`, transition: pointerIdRef.current === null ? 'transform 180ms ease-out' : 'none' }}
      >
        {/* Outer leather rim */}
        <circle cx="60" cy="60" r="50" fill="rgba(12,16,24,0.45)" stroke="#1e293b" strokeWidth="13" />
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        {/* Top amber centering marker */}
        <rect x="56" y="4" width="8" height="12" rx="2" fill="#f59e0b" />
        {/* Three metallic spokes */}
        <path d="M12 60 H48 M72 60 H108 M60 72 V108" stroke="#64748b" strokeWidth="11" strokeLinecap="round" />
        <path d="M14 60 H48 M72 60 H106 M60 72 V106" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
        {/* Center airbag horn pad */}
        <circle cx="60" cy="60" r="18" fill="#0f172a" stroke="#475569" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="7" fill="none" stroke="#f59e0b" strokeWidth="1.6" />
      </svg>
    </div>
  );
};
