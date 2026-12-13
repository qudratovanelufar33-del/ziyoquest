import type { AvatarCfg } from '../lib/store'

export const SKINS = ['#f8d3b0', '#eab48a', '#c98d62', '#96603f']
export const HAIR_COLORS = ['#2b1d17', '#6b3f22', '#b5651d', '#e0b354']
export const COLORS = ['#1f6f54', '#2f8fd1', '#c0394b', '#7a4fb3', '#e07a1f', '#253047']
export interface Item { name: string; level?: number }
export const HAIRS: Item[] = [{ name: 'Kalta' }, { name: 'Uzun' }, { name: 'Jingalak' }, { name: 'Qo‘sh o‘rim' }, { name: 'Dum' }]
export const OUTFITS: Item[] = [{ name: 'Chopon' }, { name: 'Atlas ko‘ylak' }, { name: 'Sport kiyimi' }, { name: 'Futbolka' }, { name: 'Adras chopon', level: 3 }]
export const HATS: Item[] = [{ name: 'Yo‘q' }, { name: 'Do‘ppi' }, { name: 'Kepka' }, { name: 'Zar do‘ppi', level: 4 }]
export const ACCS: Item[] = [{ name: 'Yo‘q' }, { name: 'Ko‘zoynak' }, { name: 'Gul' }, { name: 'Quloqchin', level: 2 }, { name: 'Medal', level: 5 }]

const body = 'M22 120 Q24 82 45 78 L75 78 Q96 82 98 120 Z'
const stripes = ['#f4c542', '#c0394b', '#fff6e0', '#2f8fd1', '#1f6f54']

function Outfit({ kind, color }: { kind: number; color: string }) {
  if (kind === 0) return <g>
    <path d={body} fill={color} />
    <path d="M47 78 L60 104 L73 78" fill="#fff6e0" />
    <path d="M45 78 L60 108 L75 78" fill="none" stroke="#f4c542" strokeWidth="5" />
    <path d="M60 106 V120" stroke="#f4c542" strokeWidth="4" />
    <rect x="30" y="111" width="60" height="6" rx="3" fill="#f4c542" />
  </g>
  if (kind === 1 || kind === 4) return <g>
    <clipPath id={`ik${kind}`}><path d={body} /></clipPath>
    <path d={body} fill={color} />
    <g clipPath={`url(#ik${kind})`}>
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${20 + i * 10} 76 l5 9 -5 9 5 9 -5 9 5 10 h4 l-5 -10 5 -9 -5 -9 5 -9 -5 -9 z`} fill={stripes[(i + (kind === 4 ? 2 : 0)) % 5]} />)}
    </g>
    {kind === 1 ? <path d="M48 78 Q60 90 72 78" fill="#fff6e0" /> :
      <path d="M45 78 L60 108 L75 78 M60 108 V120" fill="none" stroke="#253047" strokeWidth="5" />}
  </g>
  if (kind === 2) return <g>
    <path d={body} fill={color} />
    <path d="M44 80 Q60 98 76 80" fill="none" stroke="#fff" strokeWidth="5" />
    <path d="M60 92 V120" stroke="#fff" strokeWidth="2" />
    <path d="M31 92 L27 120 M89 92 L93 120" stroke="#fff" strokeWidth="4" />
  </g>
  return <g>
    <path d={body} fill={color} />
    <path d="M49 78 Q60 88 71 78" fill="none" stroke="#fff6e0" strokeWidth="4" />
    <path d="M60 94 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" fill="#f4c542" />
  </g>
}

export default function Avatar({ cfg, size = 96, bg = true, label }: { cfg: AvatarCfg; size?: number; bg?: boolean; label?: string }) {
  const skin = SKINS[cfg.skin], hc = HAIR_COLORS[cfg.hairColor], color = COLORS[cfg.color]
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label ?? 'Qahramon'} style={{ flex: 'none' }}>
      {bg && <circle cx="60" cy="60" r="60" fill="#cdeafd" />}
      <clipPath id="face-clip"><circle cx="60" cy="60" r="60" /></clipPath>
      <g clipPath={bg ? 'url(#face-clip)' : undefined}>
        {cfg.hair === 1 && <path d="M31 48 Q28 92 40 96 H80 Q92 92 89 48 Z" fill={hc} />}
        {cfg.hair === 3 && <g fill={hc}>{[0, 1, 2, 3, 4].map(i => <g key={i}><ellipse cx={33 - i} cy={62 + i * 10} rx="6" ry="7" /><ellipse cx={87 + i} cy={62 + i * 10} rx="6" ry="7" /></g>)}</g>}
        {cfg.hair === 4 && <path d="M82 36 Q108 42 98 82 Q92 68 82 62 Z" fill={hc} />}
        <rect x="52" y="66" width="16" height="16" rx="6" fill={skin} />
        <Outfit kind={cfg.outfit} color={color} />
        <circle cx="33" cy="52" r="5" fill={skin} /><circle cx="87" cy="52" r="5" fill={skin} />
        <ellipse cx="60" cy="49" rx="27" ry="28" fill={skin} />
        {cfg.hair === 2
          ? <g fill={hc}>{[[36, 36], [44, 26], [56, 21], [68, 22], [78, 28], [85, 38], [33, 47], [87, 48], [50, 27], [72, 29]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" />)}</g>
          : <path d="M33 50 Q30 20 60 19 Q92 20 87 50 Q80 36 68 32 Q55 44 33 50 Z" fill={hc} />}
        <g fill="#2b1d17"><ellipse cx="49" cy="52" rx="3.2" ry="4" /><ellipse cx="71" cy="52" rx="3.2" ry="4" /></g>
        <g fill="#fff"><circle cx="50.2" cy="50.6" r="1.2" /><circle cx="72.2" cy="50.6" r="1.2" /></g>
        <path d="M44 44 q5 -3 10 0 M66 44 q5 -3 10 0" stroke={hc} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M51 63 Q60 71 69 63" stroke="#8c3b2e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <g fill="#f08a7a" opacity=".45"><circle cx="42" cy="61" r="4.5" /><circle cx="78" cy="61" r="4.5" /></g>
        {(cfg.hat === 1 || cfg.hat === 3) && <g>
          <path d="M36 30 Q38 8 60 6 Q82 8 84 30 Q60 22 36 30 Z" fill={cfg.hat === 1 ? '#1d1d24' : '#d99a12'} />
          <path d="M36 30 Q60 22 84 30" stroke={cfg.hat === 1 ? '#fff' : '#7a1f2b'} strokeWidth="3" fill="none" strokeDasharray="3 3" />
          {[47, 60, 73].map(x => <path key={x} d={`M${x} 11 q7 5 0 12 q-7 -5 0 -12`} fill={cfg.hat === 1 ? '#fff' : '#fff3c4'} />)}
        </g>}
        {cfg.hat === 2 && <g fill={color}><path d="M34 34 Q36 10 60 10 Q84 10 86 34 Z" /><path d="M58 30 Q92 24 102 36 Q80 38 60 36 Z" /><circle cx="60" cy="11" r="3" fill="#f4c542" /></g>}
        {cfg.acc === 1 && <g stroke="#253047" strokeWidth="2.4" fill="none"><circle cx="49" cy="52" r="8.5" /><circle cx="71" cy="52" r="8.5" /><path d="M57.5 52 h5" /></g>}
        {cfg.acc === 2 && <g transform="translate(86 36)">{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={6 * Math.cos(a * Math.PI / 180)} cy={6 * Math.sin(a * Math.PI / 180)} r="5" fill="#ff7aa2" />)}<circle r="4" fill="#f4c542" /></g>}
        {cfg.acc === 3 && <g><path d="M31 52 Q30 14 60 14 Q90 14 89 52" stroke="#253047" strokeWidth="5" fill="none" /><rect x="25" y="44" width="11" height="18" rx="5" fill="#e07a1f" /><rect x="84" y="44" width="11" height="18" rx="5" fill="#e07a1f" /></g>}
        {cfg.acc === 4 && <g><path d="M50 80 L60 100 L70 80" stroke="#c0394b" strokeWidth="4" fill="none" /><circle cx="60" cy="104" r="9" fill="#f4c542" stroke="#b97f08" strokeWidth="2" /></g>}
      </g>
    </svg>
  )
}
