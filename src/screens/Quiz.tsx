import { useMemo, useRef, useState } from 'react'
import { TOPICS, WORDS, Word } from '../data/content'
import { Bar, Guide, Header, Result, ResultData, XpChip } from '../components/ui'
import { XP, answerWord, finishGame, getState } from '../lib/store'
import { canSpeak, sfx, shuffle, speak } from '../lib/util'

export const QUIZ_LENGTH = 10
interface Q { word: Word; reverse: boolean; options: Word[] }

/** unseen words first; odd questions ask picture → English */
export function buildQuiz(learned: string[]): Q[] {
  const fresh = shuffle(WORDS.filter(w => !learned.includes(w.en)))
  const seen = shuffle(WORDS.filter(w => learned.includes(w.en)))
  return shuffle([...fresh, ...seen].slice(0, QUIZ_LENGTH)).map((word, i) => ({
    word, reverse: i % 2 === 1,
    options: shuffle([word, ...shuffle(WORDS.filter(w => w.topic === word.topic && w !== word)).slice(0, 3)]),
  }))
}

export default function Quiz() {
  const [round, setRound] = useState(0)
  return <Run key={round} onReplay={() => setRound(r => r + 1)} />
}

function Run({ onReplay }: { onReplay: () => void }) {
  const quiz = useMemo(() => buildQuiz(getState().learned), [])
  const start = useRef({ xp: getState().xp, badges: getState().achievements })
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [result, setResult] = useState<ResultData | null>(null)
  const lock = useRef(false)

  if (result) return <><Header title="Natija" back="village" /><Result data={result} onReplay={onReplay} /></>

  const q = quiz[i], ok = pick === q.word.en
  const choose = (w: Word) => {
    if (lock.current) return
    lock.current = true
    const right = w.en === q.word.en
    setPick(w.en); if (right) setCorrect(c => c + 1)
    sfx(right ? 'ok' : 'no'); answerWord(q.word.en, right)
  }
  const next = () => {
    if (i + 1 < quiz.length) { setI(i + 1); setPick(null); lock.current = false; scrollTo(0, 0); return }
    finishGame('vocab'); sfx('win')
    const s = getState()
    setResult({ correct, total: quiz.length, score: correct * 100, xp: s.xp - start.current.xp, newBadges: s.achievements.filter(a => !start.current.badges.includes(a)) })
    scrollTo(0, 0)
  }

  return <div>
    <Header title="So‘z sayohati" back="village" right={<XpChip />} />
    <div className="flex flex-col gap-3 p-4">
      <div className="flex justify-between text-sm font-bold"><span data-testid="counter">Savol {i + 1} / {quiz.length}</span><span>{TOPICS[q.word.topic].icon} {TOPICS[q.word.topic].uz}</span></div>
      <Bar value={i + (pick ? 1 : 0)} max={quiz.length} tone="green" label="Savollar" />
      <div key={i} className="card pop relative text-center pattern-light">
        {q.reverse
          ? <><div className="text-7xl leading-tight" data-testid="picture">{q.word.pic}</div><h2 className="text-lg font-bold" data-testid="question">Bu inglizcha nima?</h2></>
          : <><h2 className="text-lg font-medium" data-testid="question">«<b className="text-3xl text-forest">{q.word.en}</b>» nima degani?</h2>
            {canSpeak && <button className="btn-icon mt-2 !bg-sky" aria-label="So‘zni eshitish" onClick={() => speak(q.word.en)}>🔊</button>}</>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((o, n) => {
          const isRight = o.en === q.word.en
          const tone = !pick ? 'bg-white' : isRight ? 'bg-leaf text-white' : pick === o.en ? 'bg-warm' : 'bg-white opacity-50'
          return <button key={o.en} data-en={o.en} disabled={!!pick} onClick={() => choose(o)} className={`option ${tone}`}>
            <span className="text-xs opacity-60">{'ABCD'[n]}</span><span className="text-lg font-bold">{q.reverse ? o.en : o.uz}</span>
          </button>
        })}
      </div>
      {pick && <div className="pop flex flex-col gap-3" aria-live="polite" data-testid="feedback">
        <Guide>
          <div className="font-bold">{ok ? `🎉 Barakalla! +${XP.vocab} XP` : '💪 Yaxshi urinish! Endi bilib olamiz:'}</div>
          <div>{q.word.pic} <b>{q.word.en}</b> — «{q.word.uz}». Mavzu: {TOPICS[q.word.topic].uz.toLowerCase()}.</div>
          {canSpeak && <button className="mt-1 min-h-10 font-bold text-forest underline" onClick={() => speak(q.word.en)}>🔊 Talaffuzini eshitish</button>}
        </Guide>
        <button className="btn btn-gold" onClick={next}>{i + 1 < quiz.length ? 'Keyingi savol ➜' : 'Natijani ko‘rish 🏁'}</button>
      </div>}
    </div>
  </div>
}
