import type { ReactNode } from 'react'
import { go } from '../lib/util'
import { ACHIEVEMENTS, levelInfo, useStore } from '../lib/store'
import { Hudhud } from './Art'

export function Bar({ value, max, tone = 'gold', label }: { value: number; max: number; tone?: 'gold' | 'green'; label: string }) {
  return <div className="h-3.5 w-full rounded-full bg-black/15 overflow-hidden" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <div className={`h-full rounded-full transition-all duration-500 ${tone === 'gold' ? 'bg-gold' : 'bg-leaf'}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
  </div>
}

export function Header({ title, back = 'home', right }: { title: string; back?: string; right?: ReactNode }) {
  return <header className="sticky top-[env(safe-area-inset-top,0px)] z-10 flex items-center gap-3 bg-forest px-4 py-3 text-cream pattern">
    <button className="btn-icon" aria-label="Orqaga" onClick={() => go(back)}>←</button>
    <h1 className="flex-1 text-lg font-bold">{title}</h1>
    {right}
  </header>
}

export function XpChip() {
  const s = useStore()
  return <div className="rounded-full bg-black/25 px-3 py-1 text-sm font-bold" data-testid="xp-chip">⭐ {s.xp} XP</div>
}

export function Guide({ children }: { children: ReactNode }) {
  return <div className="flex items-end gap-2">
    <Hudhud size={62} className="bob" />
    <div className="card flex-1 !p-3 text-sm">{children}</div>
  </div>
}

export function Nav({ at }: { at: string }) {
  const items = [['home', '🏠', 'Uy'], ['map', '🗺️', 'Xarita'], ['avatar', '🧒', 'Qahramon'], ['awards', '🏆', 'Yutuqlar']]
  return <nav className="nav" aria-label="Asosiy menyu">
    {items.map(([r, i, l]) => <button key={r} onClick={() => go(r)} aria-current={at === r ? 'page' : undefined}
      className={`flex flex-1 flex-col items-center rounded-2xl py-1.5 text-xs font-bold ${at === r ? 'bg-gold text-ink' : 'text-cream'}`}>
      <span className="text-xl">{i}</span>{l}
    </button>)}
  </nav>
}

export interface ResultData { correct: number; total: number; score: number; xp: number; newBadges: string[]; extra?: string }

export function Result({ data, onReplay }: { data: ResultData; onReplay: () => void }) {
  const s = useStore()
  const ratio = data.correct / data.total
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1
  const msg = ratio >= 0.9 ? 'Ajoyib! Siz haqiqiy bahodirsiz!' : ratio >= 0.6 ? 'Zo‘r natija! Yana bir qadam oldinga.' : 'Yaxshi harakat! Har bir urinish sizni kuchaytiradi.'
  const lv = levelInfo(s.xp)
  const badges = ACHIEVEMENTS.filter(a => data.newBadges.includes(a.id))
  return <div className="flex flex-col gap-4 p-4" data-testid="result">
    <div className="card pop text-center">
      <div className="text-5xl" aria-label={`${stars} yulduz`}>{'⭐'.repeat(stars)}<span className="opacity-20">{'⭐'.repeat(3 - stars)}</span></div>
      <h2 className="mt-2 text-xl font-bold">{msg}</h2>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[['To‘g‘ri', `${data.correct}/${data.total}`, 'correct'], ['Ball', data.score, 'score'], ['XP', `+${data.xp}`, 'gained']].map(([l, v, id]) =>
          <div key={id as string} className="rounded-2xl bg-sky-soft p-3"><div className="text-2xl font-bold" data-testid={id as string}>{v}</div><div className="text-xs">{l}</div></div>)}
      </div>
      {data.extra && <p className="mt-3 text-sm">{data.extra}</p>}
    </div>
    <div className="card">
      <div className="mb-2 flex justify-between text-sm font-bold"><span>{lv.level}-daraja</span><span>{lv.into} / {lv.need} XP</span></div>
      <Bar value={lv.into} max={lv.need} label="Daraja" />
    </div>
    {badges.length > 0
      ? badges.map(b => <div key={b.id} className="card pop flex items-center gap-3 !bg-gold"><span className="text-4xl">{b.icon}</span><div><div className="text-xs font-bold">YANGI NISHON OCHILDI!</div><div className="font-bold">{b.title}</div></div></div>)
      : <p className="text-center text-sm">🏆 {s.achievements.length}/{ACHIEVEMENTS.length} nishon yig‘ildi</p>}
    <button className="btn btn-gold" onClick={onReplay}>🔁 Yana o‘ynash</button>
    <button className="btn btn-green" onClick={() => go('village')}>Qishloqqa qaytish</button>
  </div>
}
