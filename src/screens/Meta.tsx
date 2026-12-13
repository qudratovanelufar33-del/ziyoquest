import { useState } from 'react'
import { Place } from '../components/Art'
import { Bar, Guide, Header, XpChip } from '../components/ui'
import { ACHIEVEMENTS, defaults, levelInfo, update, useStore } from '../lib/store'
import { go, sfx } from '../lib/util'
import { WORDS } from '../data/content'

const PLACES = [
  { id: 'village', name: 'So‘zlar qishlog‘i', en: 'Vocabulary Village', open: true, text: '3 ta o‘yin ochiq' },
  { id: 'castle', name: 'Grammatika qal’asi', en: 'Grammar Castle', open: false, text: 'Qal’a darvozasi ortida qoidalar xazinasi yashiringan.' },
  { id: 'forest', name: 'Gaplar o‘rmoni', en: 'Sentence Forest', open: false, text: 'Daraxtlar pichirlaydi… uzun hikoyalar shu yerda o‘sadi.' },
  { id: 'arena', name: 'Suhbat maydoni', en: 'Speaking Arena', open: false, text: 'Bu yerda ingliz tilida gapirish bahodirlari chiniqadi.' },
] as const

export function WorldMap() {
  const [note, setNote] = useState('')
  return <div>
    <Header title="Sarguzasht xaritasi" right={<XpChip />} />
    <div className="relative min-h-[80vh] bg-meadow px-4 py-4">
      <Guide>{note || 'So‘zlar qishlog‘idan boshlaymiz! Qolgan manzillar tez orada ochiladi.'}</Guide>
      <div className="relative mt-4 flex flex-col gap-5">
        <div className="road" aria-hidden="true" />
        {PLACES.map((p, i) => <button key={p.id} data-testid={`place-${p.id}`}
          onClick={() => { sfx('tap'); p.open ? go('village') : setNote(`🔒 ${p.name} — tez orada! ${p.text}`); if (!p.open) scrollTo({ top: 0, behavior: 'smooth' }) }}
          className={`card relative flex w-[92%] items-center gap-2 !p-3 text-left ${i % 2 ? 'self-end' : 'self-start'} ${p.open ? 'ring-4 ring-gold' : ''}`}>
          <div className={p.open ? 'bob' : 'saturate-50'}><Place id={p.id} /></div>
          <div className="min-w-0 flex-1">
            <div className="font-bold leading-tight">{p.name}</div>
            <div className="text-xs opacity-70">{p.en}</div>
            <div className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold ${p.open ? 'bg-gold' : 'bg-black/10'}`}>{p.open ? '▶ Kirish' : '🔒 Tez orada'}</div>
          </div>
        </button>)}
      </div>
    </div>
  </div>
}

export function Village() {
  const s = useStore()
  const games = [
    { route: 'quiz', icon: '🧭', name: 'So‘z sayohati', text: '10 ta savol · har to‘g‘ri javob +10 XP', n: s.games.vocab },
    { route: 'sentence', icon: '🧩', name: 'Gap quruvchi', text: '6 ta gap · har biri +15 XP gacha', n: s.games.sentence },
    { route: 'match', icon: '🎯', name: 'Juftini top', text: '6 juftlik · har biri +5 XP', n: s.games.match },
  ]
  return <div>
    <Header title="So‘zlar qishlog‘i" back="map" right={<XpChip />} />
    <div className="flex flex-col gap-4 p-4">
      <Guide>Qishloq chiroqlari o‘chib qolgan! O‘yinlarni tugatib, ularni qayta yoqing 🏮</Guide>
      <div className="card">
        <div className="mb-1 text-sm font-bold">Qishloq chiroqlari: <span data-testid="lanterns">{Math.min(9, s.games.vocab + s.games.sentence + s.games.match)}</span>/9</div>
        <div className="flex justify-between text-2xl" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} className={i < s.games.vocab + s.games.sentence + s.games.match ? '' : 'opacity-20 grayscale'}>🏮</span>)}</div>
        {s.games.vocab + s.games.sentence + s.games.match >= 9 && <p className="mt-2 text-sm font-bold text-leaf">Qishloq yana yorug‘! Rahmat, qahramon!</p>}
      </div>
      {games.map(g => <button key={g.route} data-testid={`game-${g.route}`} className="card flex items-center gap-3 text-left" onClick={() => { sfx('tap'); go(g.route) }}>
        <span className="rounded-2xl bg-sky-soft p-3 text-3xl">{g.icon}</span>
        <span className="flex-1"><span className="block text-lg font-bold">{g.name}</span><span className="text-xs">{g.text}</span><span className="block text-xs text-leaf font-bold">{g.n ? `${g.n} marta o‘ynaldi` : 'Yangi!'}</span></span>
        <span className="text-2xl">▶</span>
      </button>)}
    </div>
  </div>
}

export function Awards() {
  const s = useStore(), lv = levelInfo(s.xp)
  return <div>
    <Header title="Yutuqlar" right={<XpChip />} />
    <div className="flex flex-col gap-4 p-4">
      <div className="card">
        <div className="font-bold">{lv.level}-daraja · {s.correct} ta to‘g‘ri javob</div>
        <div className="mt-3 text-sm">Lug‘atim: {s.learned.length}/{WORDS.length} so‘z</div>
        <Bar value={s.learned.length} max={WORDS.length} tone="green" label="Lug‘at" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ACHIEVEMENTS.map(a => {
          const got = s.achievements.includes(a.id)
          return <div key={a.id} data-testid={`badge-${a.id}`} data-got={got} className={`card !p-3 text-center ${got ? '!bg-gold' : ''}`}>
            <div className={`text-4xl ${got ? '' : 'opacity-30 grayscale'}`}>{a.icon}</div>
            <div className="text-sm font-bold">{a.title}</div>
            <div className="text-xs">{got ? '✔ Ochildi' : `🔒 ${a.text}`}</div>
          </div>
        })}
      </div>
    </div>
  </div>
}

export function Settings() {
  const s = useStore()
  const [confirm, setConfirm] = useState(false)
  const Toggle = ({ k, label }: { k: 'sound' | 'timer'; label: string }) =>
    <button className="card flex items-center justify-between" role="switch" aria-checked={s[k]} onClick={() => update(x => ({ ...x, [k]: !x[k] }))}>
      <span className="font-bold">{label}</span>
      <span className={`rounded-full px-4 py-1 text-sm font-bold ${s[k] ? 'bg-leaf text-white' : 'bg-black/10'}`}>{s[k] ? 'Yoqilgan' : 'O‘chirilgan'}</span>
    </button>
  return <div>
    <Header title="Sozlamalar" />
    <div className="flex flex-col gap-3 p-4">
      <label className="card block"><span className="text-sm font-bold">Qahramon ismi</span>
        <input className="field mt-1" maxLength={14} value={s.name} onChange={e => update(x => ({ ...x, name: e.target.value }))} onBlur={() => update(x => ({ ...x, name: x.name.trim() || 'Sayyoh' }))} /></label>
      <Toggle k="sound" label="🔊 Ovoz effektlari" />
      <Toggle k="timer" label="⏱️ «Juftini top» taymeri" />
      <div className="card text-sm">
        <h2 className="font-bold">📲 Telefonga o‘rnatish (Android)</h2>
        <ol className="mt-1 list-decimal pl-5"><li>Saytni Chrome brauzerida oching.</li><li>Yuqoridagi ⋮ menyusini bosing.</li><li>«Ilovani o‘rnatish» yoki «Bosh ekranga qo‘shish»ni tanlang.</li></ol>
      </div>
      <div className="card text-sm">🔒 <b>Xavfsizlik:</b> chat yo‘q, reklama yo‘q, tashqi havolalar yo‘q. Ma’lumotlar faqat shu qurilmada saqlanadi.</div>
      {!confirm
        ? <button className="btn btn-plain" onClick={() => setConfirm(true)}>Natijalarni o‘chirish</button>
        : <div className="card text-center"><p className="mb-2 text-sm font-bold">Kattalar bilan maslahatlashdingizmi? Barcha natijalar o‘chadi.</p>
          <div className="flex gap-2"><button className="btn btn-green" onClick={() => setConfirm(false)}>Bekor qilish</button>
            <button className="btn btn-plain" onClick={() => { update(() => defaults()); go('home') }}>O‘chirish</button></div></div>}
    </div>
  </div>
}
