/** Original illustrations: guide bird, scenery, map locations */
export function Hudhud({ size = 72, className = '' }: { size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true" style={{ flex: 'none' }}>
    {[-50, -25, 0, 25].map(a => <g key={a} transform={`rotate(${a} 46 34)`}><ellipse cx="46" cy="14" rx="5" ry="15" fill="#e8923a" /><circle cx="46" cy="2.5" r="3" fill="#2b1d17" /></g>)}
    <ellipse cx="50" cy="68" rx="25" ry="24" fill="#f0a24a" />
    <path d="M55 56 Q84 60 82 90 Q62 86 52 72 Z" fill="#2b2b33" />
    <path d="M58 64 l20 9 M56 72 l20 10" stroke="#fff6e0" strokeWidth="4" />
    <circle cx="46" cy="42" r="19" fill="#f6b25c" />
    <path d="M30 43 L4 56 Q18 52 34 52 Z" fill="#3a2a20" />
    <circle cx="40" cy="39" r="5.5" fill="#fff" /><circle cx="39" cy="39" r="3.2" fill="#1d1d24" />
    <path d="M42 91 v7 M58 91 v7" stroke="#8a5a2b" strokeWidth="4" strokeLinecap="round" />
  </svg>
}

export function Skyline({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
    <circle cx="330" cy="45" r="24" fill="#ffd45a" />
    <g fill="#fff" opacity=".85" className="drift"><ellipse cx="80" cy="40" rx="34" ry="11" /><ellipse cx="100" cy="33" rx="20" ry="12" /><ellipse cx="240" cy="62" rx="28" ry="8" /></g>
    <path d="M0 140 L70 70 L120 125 L175 60 L250 135 L320 78 L400 140 V200 H0Z" fill="#7fb7cf" />
    <path d="M70 70 L86 87 L72 84 L58 83Z M175 60 L193 82 L177 77 L160 80Z" fill="#fff" />
    <path d="M0 160 Q100 115 200 155 T400 145 V200 H0Z" fill="#3f9b6d" />
    <g transform="translate(225 62)">
      <rect x="0" y="22" width="14" height="92" fill="#e9c98f" /><path d="M-2 22 q9 -16 18 0z" fill="#1aa3b8" />
      <rect x="128" y="22" width="14" height="92" fill="#e9c98f" /><path d="M126 22 q9 -16 18 0z" fill="#1aa3b8" />
      <rect x="22" y="55" width="98" height="59" fill="#f3d9a4" />
      <path d="M45 55 Q34 18 71 6 Q108 18 97 55Z" fill="#1aa3b8" /><path d="M71 6 V-4" stroke="#d99a12" strokeWidth="3" />
      <path d="M54 114 V86 Q55 70 71 64 Q87 70 88 86 V114Z" fill="#1f5b86" />
      <g fill="#1f5b86"><path d="M29 98 v-16 q7 -12 14 0 v16z M99 98 v-16 q7 -12 14 0 v16z" /></g>
      <path d="M22 62 h98" stroke="#1aa3b8" strokeWidth="5" strokeDasharray="6 4" />
    </g>
    <path d="M0 180 Q120 145 220 178 T400 170 V200 H0Z" fill="#1f6f54" />
    {[24, 52, 180, 372].map((x, i) => <g key={x} transform={`translate(${x} ${150 + (i % 2) * 10})`}><ellipse cx="0" cy="0" rx="9" ry="24" fill="#155240" /><rect x="-2" y="20" width="4" height="10" fill="#6b4a2b" /></g>)}
  </svg>
}

export function Place({ id }: { id: 'village' | 'castle' | 'forest' | 'arena' }) {
  return <svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true" style={{ flex: 'none' }}>
    <ellipse cx="60" cy="78" rx="56" ry="11" fill="#2f8b5f" />
    {id === 'village' && <g>
      {[[10, 44, '#c0394b'], [68, 46, '#2f8fd1']].map(([x, y, c]) => <g key={x} transform={`translate(${x} ${y})`}><rect width="40" height="32" fill="#f3d9a4" /><path d="M-5 2 L20 -20 L45 2Z" fill={c as string} /><rect x="15" y="14" width="10" height="18" rx="5" fill="#6b4a2b" /></g>)}
      <rect x="42" y="36" width="36" height="42" fill="#fff0cc" /><path d="M42 36 Q44 12 60 10 Q76 12 78 36Z" fill="#1aa3b8" /><path d="M52 78 V62 Q60 50 68 62 V78Z" fill="#1f5b86" /></g>}
    {id === 'castle' && <g fill="#c9b7e8">
      <rect x="28" y="40" width="64" height="38" /><rect x="14" y="26" width="22" height="52" /><rect x="84" y="26" width="22" height="52" />
      <path d="M11 26 L25 4 L39 26Z M81 26 L95 4 L109 26Z M44 40 L60 16 L76 40Z" fill="#7a4fb3" />
      <path d="M50 78 V62 Q60 48 70 62 V78Z M21 40 h8 v12 h-8z M91 40 h8 v12 h-8z" fill="#4b2f7a" /></g>}
    {id === 'forest' && <g>{[[22, 50, 1], [96, 50, 1], [42, 38, 1.25], [78, 36, 1.3], [60, 52, 1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><rect x="-3" y="12" width="6" height="14" fill="#6b4a2b" /><path d="M0 -28 L17 2 H8 L20 18 H-20 L-8 2 H-17Z" fill={i % 2 ? '#1f6f54' : '#4aa96c'} /></g>)}</g>}
    {id === 'arena' && <g>
      <path d="M8 76 V46 Q60 14 112 46 V76Z" fill="#f0c27a" />
      {[20, 40, 74, 94].map(x => <path key={x} d={`M${x - 6} 76 V58 q6 -12 12 0 V76Z`} fill="#8a4f2a" />)}
      <path d="M52 76 V52 q8 -16 16 0 V76Z" fill="#8a4f2a" />
      <path d="M60 30 V6 M24 40 V20 M96 40 V20" stroke="#6b4a2b" strokeWidth="2.5" />
      <path d="M60 6 l18 6 -18 6z M24 20 l14 5 -14 5z M96 20 l14 5 -14 5z" fill="#c0394b" /></g>}
  </svg>
}

export function Logo({ small = false }: { small?: boolean }) {
  return <div className={`font-bold tracking-wide leading-none ${small ? 'text-xl' : 'text-4xl'}`} style={{ textShadow: '0 3px 0 rgba(0,0,0,.25)' }}>
    <span className="text-cream">ZIYO</span><span className="text-gold">QUEST</span>
  </div>
}
