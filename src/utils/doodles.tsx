import React from 'react';

// Hand-drawn Doodles & Decorative SVGs for BoloHelp

export const DoodleStar: React.FC<{ className?: string; color?: string; size?: number }> = ({ 
  className = '', 
  color = '#FFD928', 
  size = 28 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    className={`inline-block ${className}`}
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M50 10 L59 36 L86 38 L65 55 L72 82 L50 68 L28 82 L35 55 L14 38 L41 36 Z" 
      fill={color} 
      stroke="#151515" 
      strokeWidth="6" 
      strokeLinejoin="round" 
    />
    <circle cx="50" cy="50" r="3" fill="#151515" />
  </svg>
);

export const DoodleSparkle: React.FC<{ className?: string; color?: string; size?: number }> = ({ 
  className = '', 
  color = '#EC70C8', 
  size = 24 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    className={`inline-block ${className}`}
    fill="none"
  >
    <path 
      d="M50 5 Q50 50 95 50 Q50 50 50 95 Q50 50 5 50 Q50 50 50 5 Z" 
      fill={color} 
      stroke="#151515" 
      strokeWidth="5" 
      strokeLinejoin="round" 
    />
  </svg>
);

export const DoodleLightning: React.FC<{ className?: string; color?: string; size?: number }> = ({ 
  className = '', 
  color = '#B5F529', 
  size = 26 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    className={`inline-block ${className}`}
    fill="none"
  >
    <polygon 
      points="55,10 25,55 50,55 42,90 75,45 50,45" 
      fill={color} 
      stroke="#151515" 
      strokeWidth="6" 
      strokeLinejoin="round" 
    />
  </svg>
);

export const DoodleRupeeCoin: React.FC<{ className?: string; size?: number }> = ({ 
  className = '', 
  size = 32 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    className={`inline-block ${className}`}
  >
    <circle cx="50" cy="50" r="44" fill="#FFD928" stroke="#151515" strokeWidth="6" />
    <circle cx="50" cy="50" r="36" fill="none" stroke="#151515" strokeWidth="2.5" strokeDasharray="6 4" />
    <text 
      x="50" 
      y="63" 
      fontSize="44" 
      fontWeight="900" 
      fontFamily="Poppins, sans-serif" 
      textAnchor="middle" 
      fill="#151515"
    >
      ₹
    </text>
  </svg>
);

export const DoodleArrow: React.FC<{ className?: string; color?: string; direction?: 'right' | 'down' | 'curved' }> = ({ 
  className = '', 
  color = '#173FA8', 
  direction = 'right' 
}) => {
  if (direction === 'curved') {
    return (
      <svg width="48" height="36" viewBox="0 0 100 70" className={`inline-block ${className}`} fill="none">
        <path 
          d="M10 60 Q40 10 85 25" 
          stroke={color} 
          strokeWidth="6" 
          strokeLinecap="round" 
          fill="none" 
        />
        <path 
          d="M70 12 L87 26 L73 40" 
          stroke={color} 
          strokeWidth="6" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
      </svg>
    );
  }
  return (
    <svg width="40" height="24" viewBox="0 0 80 40" className={`inline-block ${className}`} fill="none">
      <path d="M5 20 L70 20" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <path d="M55 8 L72 20 L55 32" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const DoodleMic: React.FC<{ className?: string; size?: number; active?: boolean }> = ({ 
  className = '', 
  size = 54,
  active = false 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    className={`inline-block ${className}`}
  >
    {/* Base stand */}
    <ellipse cx="50" cy="88" rx="28" ry="6" fill="#151515" />
    <path d="M50 72 L50 88" stroke="#151515" strokeWidth="6" strokeLinecap="round" />
    {/* Cradle */}
    <path 
      d="M28 42 C28 66 72 66 72 42" 
      fill="none" 
      stroke="#151515" 
      strokeWidth="7" 
      strokeLinecap="round" 
    />
    {/* Mic Body */}
    <rect 
      x="36" 
      y="16" 
      width="28" 
      height="44" 
      rx="14" 
      fill={active ? '#FFD928' : '#173FA8'} 
      stroke="#151515" 
      strokeWidth="6" 
    />
    {/* Mic grill lines */}
    <line x1="42" y1="28" x2="58" y2="28" stroke={active ? '#151515' : '#FFF2CF'} strokeWidth="3" strokeLinecap="round" />
    <line x1="40" y1="35" x2="60" y2="35" stroke={active ? '#151515' : '#FFF2CF'} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const DoodleKiranaShop: React.FC<{ className?: string; size?: number }> = ({ 
  className = '', 
  size = 64 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 120 120" 
    className={`inline-block ${className}`}
    fill="none"
  >
    {/* Roof Awning with stripes */}
    <path d="M15 45 L105 45 L95 20 L25 20 Z" fill="#FFD928" stroke="#151515" strokeWidth="5" />
    <path d="M35 20 L28 45" stroke="#151515" strokeWidth="4" />
    <path d="M55 20 L50 45" stroke="#151515" strokeWidth="4" />
    <path d="M75 20 L72 45" stroke="#151515" strokeWidth="4" />
    <path d="M95 20 L94 45" stroke="#151515" strokeWidth="4" />
    {/* Scalloped edge of awning */}
    <path d="M15 45 Q24 54 33 45 Q42 54 51 45 Q60 54 69 45 Q78 54 87 45 Q96 54 105 45" fill="#FFD928" stroke="#151515" strokeWidth="4" />
    {/* Shop Counter */}
    <rect x="22" y="50" width="76" height="52" rx="4" fill="#173FA8" stroke="#151515" strokeWidth="5" />
    {/* Counter Shelf / Front window */}
    <rect x="30" y="62" width="60" height="26" rx="4" fill="#FFF2CF" stroke="#151515" strokeWidth="4" />
    <text x="60" y="80" fontSize="13" fontWeight="800" fontFamily="Poppins" textAnchor="middle" fill="#151515">KIRANA</text>
    {/* Little jars on shelf */}
    <rect x="34" y="52" width="10" height="10" rx="2" fill="#20CFA0" stroke="#151515" strokeWidth="2" />
    <rect x="48" y="52" width="10" height="10" rx="2" fill="#EC70C8" stroke="#151515" strokeWidth="2" />
    <rect x="62" y="52" width="10" height="10" rx="2" fill="#FFD928" stroke="#151515" strokeWidth="2" />
    <rect x="76" y="52" width="10" height="10" rx="2" fill="#B5F529" stroke="#151515" strokeWidth="2" />
  </svg>
);

export const DoodleShoppingBag: React.FC<{ className?: string; size?: number; color?: string }> = ({ 
  className = '', 
  size = 40,
  color = '#20CFA0' 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 100 100" 
    className={`inline-block ${className}`}
    fill="none"
  >
    {/* Bag body */}
    <path 
      d="M20 35 L80 35 L74 90 L26 90 Z" 
      fill={color} 
      stroke="#151515" 
      strokeWidth="6" 
      strokeLinejoin="round" 
    />
    {/* Handle */}
    <path 
      d="M38 35 C38 18 62 18 62 35" 
      stroke="#151515" 
      strokeWidth="6" 
      strokeLinecap="round" 
      fill="none" 
    />
    {/* Doodle smiley on bag */}
    <circle cx="43" cy="55" r="3" fill="#151515" />
    <circle cx="57" cy="55" r="3" fill="#151515" />
    <path d="M43 66 Q50 74 57 66" stroke="#151515" strokeWidth="4" strokeLinecap="round" fill="none" />
  </svg>
);

export const DoodleShopkeeperAvatar: React.FC<{ className?: string; size?: number }> = ({ 
  className = '', 
  size = 80 
}) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 120 120" 
    className={`inline-block ${className}`}
    fill="none"
  >
    {/* Background warm circle badge */}
    <circle cx="60" cy="60" r="54" fill="#FFD928" stroke="#151515" strokeWidth="5" />
    {/* Shoulders / Kurta */}
    <path d="M25 106 C30 84 90 84 95 106" fill="#173FA8" stroke="#151515" strokeWidth="5" />
    {/* Kurta Collar */}
    <path d="M52 86 L60 98 L68 86" stroke="#FFD928" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* Neck */}
    <rect x="52" y="70" width="16" height="18" fill="#FFF2CF" stroke="#151515" strokeWidth="4" />
    {/* Face */}
    <ellipse cx="60" cy="56" rx="22" ry="24" fill="#FFF2CF" stroke="#151515" strokeWidth="5" />
    {/* Hair / Turban hint */}
    <path d="M38 46 C38 28 82 28 82 46" fill="#151515" />
    {/* Tilak / Bindi */}
    <line x1="60" y1="42" x2="60" y2="48" stroke="#EC70C8" strokeWidth="3" strokeLinecap="round" />
    {/* Eyes with cheerful smile */}
    <path d="M49 54 Q53 50 57 54" stroke="#151515" strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M63 54 Q67 50 71 54" stroke="#151515" strokeWidth="3" strokeLinecap="round" fill="none" />
    {/* Friendly Mustache */}
    <path d="M48 68 Q60 63 60 67 Q60 63 72 68" stroke="#151515" strokeWidth="4" strokeLinecap="round" fill="#151515" />
    {/* Smile */}
    <path d="M53 73 Q60 78 67 73" stroke="#151515" strokeWidth="3" strokeLinecap="round" fill="none" />
    {/* Pencil behind ear */}
    <line x1="78" y1="42" x2="88" y2="34" stroke="#20CFA0" strokeWidth="4" strokeLinecap="round" />
    <circle cx="89" cy="33" r="2" fill="#151515" />
  </svg>
);

export const DoodleSoundwave: React.FC<{ active?: boolean; className?: string }> = ({ 
  active = true, 
  className = '' 
}) => (
  <div className={`flex items-center justify-center gap-1.5 h-10 ${className}`}>
    {[0.4, 0.8, 1.2, 0.6, 1.4, 0.9, 0.5, 1.1, 0.7].map((heightScale, i) => (
      <span
        key={i}
        className={`w-1.5 bg-[#173FA8] rounded-full border border-[#151515] transition-all duration-300 ${
          active ? 'soundwave-bar' : 'h-2'
        }`}
        style={{
          height: active ? `${Math.max(12, heightScale * 26)}px` : '8px',
          animationDelay: `${i * 0.12}s`,
          backgroundColor: i % 2 === 0 ? '#173FA8' : '#FFD928'
        }}
      />
    ))}
  </div>
);
