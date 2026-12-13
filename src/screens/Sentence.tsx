import { useMemo, useRef, useState, PointerEvent as PE } from 'react'
import { SENTENCES, Sentence } from '../data/content'
import { Bar, Guide, Header, Result, ResultData, XpChip } from '../components/ui'
import { XP, answerSentence, finishGame, getState } from '../lib/store'
import { sfx, shuffle, speak, canSpeak } from '../lib/util'

export const ROUND = 6
const scramble = (n: number) => {
  const base = Array.from({ length: n }, (_, i) => i)
  let r = shuffle(base)
  while (r.every((v, i) => v === i)) r = shuffle(base)
  return r
}
export const isCorrect = (s: Sentence, built: string[]) => [s.words.join(' '), ...(s.also ?? [])].includes(built.join(' '))

export default function Builder() {
  const [round, setRound] = useState(0)
  return <Run key={round} onReplay={() => setRound(r => r + 1)} />
}

function Run({ onReplay }: { onReplay: () => void }) {
  const list = useMemo(() => shuffle(SENTENCES).slice(0, ROUND), [])
  const orders = useMemo(() => list.map(s => scramble(s.words.length)), [list])
  const start = useRef({ xp: getState().xp, badges: getState().achievements })
  const [i, setI] = useState(0)
  const [built, setBuilt] = useState<number[]>([])
  const [status, setStatus] = useState<'play' | 'retry' | 'right' | 'shown'>('play')
  const [tries, setTries] = useState(0)
  const [right, setRight] = useState(0)
  const [result, setResult] = useState<ResultData | null>(null)
  const [ghost, setGhost] = useState<{ x: number; y: number; id: number } | null>(null)
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)

  if (result) return <><Header title="Natija" back="village" /><Result data={result} onReplay={onReplay} /></>

  const s = list[i], done = status === 'right' || status === 'shown'
  const words = built.map(n => s.words[n])
  const change = (next: number[]) => { setBuilt(next); if (status === 'retry') setStatus('play') }
  const toggle = (id: number) => { if (done) return; sfx('tap'); change(built.includes(id) ? built.filter(n => n !== id) : [...built, id]) }

  /* drag & drop with pointer events (works on touch); a plain tap toggles */
  const down = (id: number) => (e: PE<HTMLButtonElement>) => {
    if (done) return
    drag.current = { id, x: e.clientX, y: e.clientY, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PE) => {
    const d = drag.current
    if (!d) return
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) return
    d.moved = true; setGhost({ x: e.clientX, y: e.clientY, id: d.id })
  }
  const up = (e: PE) => {
    const d = drag.current; drag.current = null; setGhost(null)
    if (!d) return
    if (!d.moved) return toggle(d.id)
    const el = document.elementFromPoint(e.clientX, e.clientY)
    const zone = el?.closest('[data-zone]')
    const rest = built.filter(n => n !== d.id)
    if (!zone) return change(rest)
    const over = el?.closest<HTMLElement>('[data-slot]')
    let at = rest.length
    if (over) {
      const target = Number(over.dataset.slot), box = over.getBoundingClientRect()
      if (target === d.id) return
      at = rest.indexOf(target) + (e.clientX > box.left + box.width / 2 ? 1 : 0)
    }
    change([...rest.slice(0, at), d.id, ...rest.slice(at)])
  }
  const cancel = () => { drag.current = null; setGhost(null) }
  const chip = (id: number, inZone: boolean) =>
    <button key={id} className={`chip ${inZone ? 'bg-gold' : 'bg-white'}`} data-slot={inZone ? id : undefined} data-word={s.words[id]} disabled={done}
      onPointerDown={down(id)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
      onClick={e => { if (e.detail === 0) toggle(id) /* keyboard */ }}>{s.words[id]}</button>

  const check = () => {
    if (isCorrect(s, words)) {
      const gain = tries ? XP.sentenceRetry : XP.sentence
      setStatus('right'); setRight(r => r + 1); sfx('ok'); answerSentence(gain)
    } else if (!tries) { setStatus('retry'); setTries(1); sfx('no') }
    else { setStatus('shown'); sfx('no'); answerSentence(0) }
  }
  const next = () => {
    if (i + 1 < list.length) { setI(i + 1); setBuilt([]); setStatus('play'); setTries(0); return }
    finishGame('sentence'); sfx('win')
    const st = getState()
    setResult({ correct: right, total: list.length, score: right * 100, xp: st.xp - start.current.xp, newBadges: st.achievements.filter(a => !start.current.badges.includes(a)) })
    scrollTo(0, 0)
  }
  const wrongAt = words.findIndex((w, n) => w !== s.words[n])

  return <div>
    <Header title="Gap quruvchi" back="village" right={<XpChip />} />
    <div className="flex flex-col gap-3 p-4">
      <div className="text-sm font-bold" data-testid="counter">Gap {i + 1} / {list.length}</div>
      <Bar value={i + (done ? 1 : 0)} max={list.length} tone="green" label="Gaplar" />
      <div className="card text-center"><div className="text-xs font-bold opacity-60">INGLIZCHA GAP TUZING</div><div className="text-xl font-bold" data-testid="prompt">{s.uz}</div></div>
      <div data-zone className={`zone ${status === 'right' ? 'bg-leaf/25' : status === 'retry' ? 'bg-warm/60' : 'bg-white/70'}`}>
        {built.length ? built.map(n => chip(n, true)) : <span className="w-full text-center text-sm opacity-60">So‘zlarni bosing yoki shu yerga torting</span>}
      </div>
      <div className="flex min-h-14 flex-wrap justify-center gap-2" data-testid="bank">{orders[i].filter(n => !built.includes(n)).map(n => chip(n, false))}</div>
      {ghost && <div className="chip bg-gold pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full shadow-xl" style={{ left: ghost.x, top: ghost.y }}>{s.words[ghost.id]}</div>}
      <div aria-live="polite">
        {status === 'retry' && <Guide><b>Deyarli! </b>{wrongAt >= 0 ? <>{wrongAt + 1}-o‘rindagi so‘zni qayta ko‘ring. </> : 'Yana bir so‘z yetishmayapti. '}{s.tip}</Guide>}
        {done && <Guide>
          <div className="font-bold">{status === 'right' ? `🎉 To‘g‘ri! +${tries ? XP.sentenceRetry : XP.sentence} XP` : '🌱 To‘g‘ri javob bilan tanishamiz:'}</div>
          <div className="text-lg font-bold text-forest" data-testid="answer">{s.words.join(' ')}</div>
          <div>{s.tip}</div>
          {canSpeak && <button className="mt-1 min-h-10 font-bold text-forest underline" onClick={() => speak(s.words.join(' '))}>🔊 Eshitish</button>}
        </Guide>}
      </div>
      {done
        ? <button className="btn btn-gold" onClick={next}>{i + 1 < list.length ? 'Keyingi gap ➜' : 'Natijani ko‘rish 🏁'}</button>
        : <button className="btn btn-gold" disabled={built.length !== s.words.length} onClick={check}>✓ Tekshirish</button>}
    </div>
  </div>
}
