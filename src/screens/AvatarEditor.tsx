import { useState } from 'react'
import Avatar, { ACCS, COLORS, HAIRS, HAIR_COLORS, HATS, OUTFITS, SKINS, type Item } from '../components/Avatar'
import { Header } from '../components/ui'
import { AvatarCfg, levelInfo, update, useStore } from '../lib/store'
import { go, sfx } from '../lib/util'

type Key = keyof AvatarCfg
const TABS: { key: Key; label: string; items?: Item[]; swatches?: string[] }[] = [
  { key: 'outfit', label: 'Kiyim', items: OUTFITS }, { key: 'color', label: 'Rang', swatches: COLORS },
  { key: 'hair', label: 'Soch', items: HAIRS }, { key: 'hairColor', label: 'Soch rangi', swatches: HAIR_COLORS },
  { key: 'hat', label: 'Bosh kiyim', items: HATS }, { key: 'acc', label: 'Bezak', items: ACCS },
  { key: 'skin', label: 'Teri rangi', swatches: SKINS },
]

export function Editor() {
  const s = useStore(), level = levelInfo(s.xp).level
  const [tab, setTab] = useState(0)
  const t = TABS[tab]
  const set = (v: number) => { sfx('tap'); update(x => ({ ...x, avatar: { ...x.avatar, [t.key]: v } })) }
  return <>
    <div className="flex justify-center rounded-3xl bg-sky py-3 pattern"><Avatar cfg={s.avatar} size={180} /></div>
    <div className="mt-3 flex flex-wrap justify-center gap-2" role="tablist">
      {TABS.map((x, i) => <button key={x.key} role="tab" aria-selected={i === tab} onClick={() => setTab(i)}
        className={`min-h-11 rounded-full px-4 text-sm font-bold ${i === tab ? 'bg-forest text-cream' : 'bg-white'}`}>{x.label}</button>)}
    </div>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {t.swatches?.map((c, i) => <button key={c} aria-label={`${t.label} ${i + 1}`} aria-pressed={s.avatar[t.key] === i} onClick={() => set(i)}
        className={`h-16 rounded-2xl border-4 ${s.avatar[t.key] === i ? 'border-ink' : 'border-white'}`} style={{ background: c }}>{s.avatar[t.key] === i && <span className="rounded-full bg-white px-2">✓</span>}</button>)}
      {t.items?.map((it, i) => {
        const locked = !!it.level && level < it.level
        return <button key={it.name} disabled={locked} aria-pressed={s.avatar[t.key] === i} onClick={() => set(i)}
          className={`flex flex-col items-center rounded-2xl border-4 bg-white p-1 ${s.avatar[t.key] === i ? 'border-gold' : 'border-transparent'}`}>
          <div className={locked ? 'opacity-40 grayscale' : ''}><Avatar cfg={{ ...s.avatar, [t.key]: i }} size={64} /></div>
          <span className="text-xs font-bold leading-tight">{locked ? `🔒 ${it.level}-daraja` : it.name}</span>
        </button>
      })}
    </div>
  </>
}

export default function AvatarScreen() {
  return <div>
    <Header title="Qahramonim" />
    <div className="p-4"><Editor /><button className="btn btn-gold mt-4" onClick={() => go('home')}>✓ Saqlandi — davom etish</button></div>
  </div>
}

export function Welcome() {
  const s = useStore()
  const [name, setName] = useState(s.name)
  const [step, setStep] = useState(0)
  return <div className="min-h-screen bg-forest p-4 text-ink pattern">
    {step === 0 ? <Intro onNext={() => setStep(1)} name={name} setName={setName} /> : <div>
      <h1 className="mb-3 text-center text-2xl font-bold text-cream">Qahramoningizni yarating</h1>
      <div className="card"><Editor /></div>
      <button className="btn btn-gold mt-4 text-lg" onClick={() => { sfx('win'); update(x => ({ ...x, name: name.trim(), onboarded: true })); go('home') }}>🚀 Sarguzashtni boshlash</button>
    </div>}
  </div>
}

import { Hudhud, Logo, Skyline } from '../components/Art'
function Intro({ onNext, name, setName }: { onNext: () => void; name: string; setName: (v: string) => void }) {
  return <div className="flex flex-col items-center gap-4 pt-4 text-center">
    <Logo />
    <div className="w-full overflow-hidden rounded-3xl bg-sky"><Skyline className="h-44 w-full" /></div>
    <Hudhud size={90} className="bob" />
    <div className="card">Salom! Men <b>Hudhud</b>man. So‘zlar qishlog‘ida chiroqlar o‘chib qoldi. Ingliz so‘zlarini topib, ularni birga yoqamizmi?</div>
    <form className="flex w-full flex-col gap-3" onSubmit={e => { e.preventDefault(); if (name.trim()) onNext() }}>
      <input className="field text-center text-lg" placeholder="Qahramon ismi" aria-label="Qahramon ismi" maxLength={14} value={name} onChange={e => setName(e.target.value)} />
      <button className="btn btn-gold text-lg" disabled={!name.trim()}>Ketdik! ➜</button>
      <p className="text-xs text-cream">Familiya kerak emas. Hammasi faqat shu telefonda saqlanadi.</p>
    </form>
  </div>
}
