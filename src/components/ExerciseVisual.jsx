import React from 'react';

export default function ExerciseVisual({ bodyPart, equipment, size = 'md' }) {
  const dims = size === 'lg' ? 'w-full h-44' : 'w-14 h-14';
  const accent =
    bodyPart === 'chest'
      ? '#2DD4BF'
      : bodyPart === 'back'
      ? '#A78BFA'
      : bodyPart === 'legs'
      ? '#FDBA74'
      : bodyPart === 'shoulders'
      ? '#7DD3FC'
      : '#FB7185';

  return (
    <div
      className={`${dims} relative rounded-2xl overflow-hidden flex items-center justify-center border border-white/10 bg-[#0D1322]/80`}
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${accent}, transparent 70%)`
        }}
      />
      <svg
        viewBox="0 0 120 80"
        className={size === 'lg' ? 'w-36 h-24 relative z-10' : 'w-10 h-10 relative z-10'}
        fill="none"
      >
        {equipment === 'barbell' && (
          <>
            <line x1="18" y1="40" x2="102" y2="40" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="22" y="26" width="8" height="28" rx="2.5" fill={accent} />
            <rect x="14" y="31" width="6" height="18" rx="2" fill={accent} opacity="0.7" />
            <rect x="90" y="26" width="8" height="28" rx="2.5" fill={accent} />
            <rect x="100" y="31" width="6" height="18" rx="2" fill={accent} opacity="0.7" />
          </>
        )}
        {equipment === 'dumbbell' && (
          <>
            <line x1="34" y1="40" x2="86" y2="40" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
            <rect x="26" y="24" width="12" height="32" rx="4" fill={accent} />
            <rect x="18" y="29" width="6" height="22" rx="2.5" fill={accent} opacity="0.75" />
            <rect x="82" y="24" width="12" height="32" rx="4" fill={accent} />
            <rect x="96" y="29" width="6" height="22" rx="2.5" fill={accent} opacity="0.75" />
          </>
        )}
        {(equipment === 'cable' || equipment === 'leverage machine') && (
          <>
            <rect x="26" y="14" width="68" height="52" rx="8" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            <circle cx="60" cy="24" r="6" stroke={accent} strokeWidth="2.5" />
            <path d="M60 30 L42 52 M60 30 L78 52" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="42" cy="54" r="4" fill={accent} />
            <circle cx="78" cy="54" r="4" fill={accent} />
          </>
        )}
        {equipment === 'body weight' && (
          <>
            <circle cx="60" cy="22" r="7" stroke={accent} strokeWidth="2.5" />
            <path d="M60 29 L60 48 M42 36 L78 36 M60 48 L46 64 M60 48 L74 64" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>
      {size === 'lg' && (
        <span className="absolute bottom-2 right-3 text-[10px] text-slate-400/80 font-medium">
          © Gym visual
        </span>
      )}
    </div>
  );
}
