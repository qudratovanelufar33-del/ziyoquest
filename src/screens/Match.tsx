import { useEffect, useMemo, useRef, useState } from 'react'
import { WORDS } from '../data/content'
import { Bar, Header, Result, ResultData, XpChip } from '../components/ui'
import { XP, finishGame, getState, matchPair, useStore } from '../lib/store'
import { sfx, shuffle } from '../lib/util'

export const PAIRS = 6

export default function Match() {
  const [round, setRound] = useState(0)
  return <Run key={round} onReplay={() => setRound(r => r + 1)} />
}

function Run({ onReplay }: { onReplay: () => void }) {
  const state = useStore()
  const words = useMemo(() => shuffle(WORDS.filter(w => w.topic !== 'numbers')).slice(0, PAIRS), [])
  const left = useMemo(() => shuffle(words), [words])
  const right = useMemo(() => shuffle(words), [words])
  const start = useRef({ xp: getState().xp, badges: getState().achievements, at: Date.now() })
  const [en, setEn] = useState<string | null>(null)
  const [uz, setUz] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<[string, string] | null>(null)
  const [misses, setMisses] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [secs, setSecs] = useState(0)
  const [result, setResult] = useState<ResultData | null>(null)

  useEffect(() => {
    if (result) return
    const t = setInterval(() => setSecs(Math.floor((Date.now() - start.current.at) / 1000)), 500)
    return () => clearInterval(t)
  }, [result])

  useEffect(() => {
    if (!en || !uz || bad) return
    if (en === uz) {
      matchPair(en); sfx('ok'); setDone(d => [...d, en]); setEn(null); setUz(null)
    } else {
      sfx('no'); setBad([en, uz]); setMistakes(m => m + 1); setMisses(m => [...m, en, uz])
    }
  }, [en, uz, bad])

  useEffect(() => {
    if (!bad) return
    const t = setTimeout(() => { setBad(null); setEn(null); setUz(null) }, 650)
    return () => clearTimeout(t)
  }, [bad])

  useEffect(() => {
    if (done.length !== PAIRS || result) return
    const t = setTimeout(() => {
      const clean = words.filter(w => !misses.includes(w.en)).length
      const score = Math.max(100, PAIRS * 100 - mistakes * 40)
      finishGame('match', mistakes ? 0 : XP.cleanMatch, score); sfx('win')
      const s = getState(), time = Math.floor((Date.now() - start.current.at) / 1000)
      setResult({
        correct: clean, total: PAIRS, score, xp: s.xp - start.current.xp,
        newBadges: s.achievements.filter(a => !start.current.badges.includes(a)),
        extra: `${mistakes ? `${PAIRS} juftlikning hammasi topildi.` : `Xatosiz! +${XP.cleanMatch} XP bonus.`}${s.timer ? ` Vaqt: ${time} soniya.` : ''}`,
      })
    }, 500)
    return () => clearTimeout(t)
  }, [done, result, words, misses, mistakes])

  if (result) return <><Header title="Natija" back="village" /><Result data={result} onReplay={onReplay} /></>

  const card = (side: 'en' | 'uz', id: string, label: string) => {
    const matched = done.includes(id), sel = (side === 'en' ? en : uz) === id
    const wrong = bad && bad[side === 'en' ? 0 : 1] === id
    return <button key={id} data-side={side} data-id={id} disabled={matched || !!bad} aria-pressed={sel}
      onClick={() => { sfx('tap'); side === 'en' ? setEn(sel ? null : id) : setUz(sel ? null : id) }}
      className={`option !min-h-16 text-lg font-bold ${matched ? 'bg-leaf text-white opacity-60' : wrong ? 'bg-warm shake' : sel ? 'bg-gold' : 'bg-white'}`}>{matched ? `✓ ${label}` : label}</button>
  }

  return <div>
    <Header title="Juftini top" back="village" right={<XpChip />} />
    <div className="flex flex-col gap-3 p-4">
      <div className="flex justify-between text-sm font-bold"><span data-testid="counter">Topildi: {done.length}/{PAIRS}</span>{state.timer && <span>⏱️ {secs} s</span>}</div>
      <Bar value={done.length} max={PAIRS} tone="green" label="Juftliklar" />
      <p className="text-center text-sm">Inglizcha so‘zni va uning tarjimasini bosing</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">{left.map(w => card('en', w.en, w.en))}</div>
        <div className="flex flex-col gap-3">{right.map(w => card('uz', w.en, w.uz))}</div>
      </div>
    </div>
  </div>
}
