import { useSyncExternalStore } from 'react'

export interface AvatarCfg { skin: number; hair: number; hairColor: number; outfit: number; color: number; hat: number; acc: number }
export type MissionKey = 'words' | 'sentence' | 'vocab'
export interface Daily { date: string; words: string[]; sentence: number; vocab: number; rewarded: boolean }
export interface State {
  v: 1; name: string; onboarded: boolean; avatar: AvatarCfg; xp: number
  streak: number; lastPlayed: string; daily: Daily
  learned: string[]; achievements: string[]
  games: { vocab: number; sentence: number; match: number }
  correct: number; bestMatch: number; sound: boolean; timer: boolean
}

export const KEY = 'ziyoquest.save.v1'
export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dayNum = (s: string) => Math.round(Date.parse(s + 'T00:00:00Z') / 86400000)

export const freshDaily = (date = today()): Daily => ({ date, words: [], sentence: 0, vocab: 0, rewarded: false })
export const defaults = (): State => ({
  v: 1, name: '', onboarded: false,
  avatar: { skin: 1, hair: 0, hairColor: 0, outfit: 0, color: 0, hat: 1, acc: 0 },
  xp: 0, streak: 0, lastPlayed: '', daily: freshDaily(), learned: [], achievements: [],
  games: { vocab: 0, sentence: 0, match: 0 }, correct: 0, bestMatch: 0, sound: true, timer: true,
})

/** XP needed to go from `level` to the next one */
export const stepFor = (level: number) => 80 + 20 * level
export function levelInfo(xp: number) {
  let level = 1, rest = xp
  while (rest >= stepFor(level)) { rest -= stepFor(level); level++ }
  return { level, into: rest, need: stepFor(level) }
}

export const MISSIONS: { key: MissionKey; title: string; icon: string; goal: number }[] = [
  { key: 'words', title: '5 ta inglizcha so‘zni to‘g‘ri toping', icon: '📚', goal: 5 },
  { key: 'sentence', title: '1 ta gap mashqini yakunlang', icon: '🧩', goal: 1 },
  { key: 'vocab', title: '1 ta so‘z sayohatini tugating', icon: '🗺️', goal: 1 },
]
export const missionValue = (d: Daily, k: MissionKey, goal: number) =>
  Math.min(goal, k === 'words' ? d.words.length : d[k])
export const MISSION_BONUS = 30

export const ACHIEVEMENTS: { id: string; title: string; text: string; icon: string; test: (s: State) => boolean }[] = [
  { id: 'first', title: 'Birinchi qadam', text: 'Birinchi to‘g‘ri javob', icon: '👣', test: s => s.correct >= 1 },
  { id: 'vocab', title: 'So‘z izlovchi', text: 'So‘z sayohatini tugating', icon: '🧭', test: s => s.games.vocab >= 1 },
  { id: 'sentence', title: 'Gap ustasi', text: 'Gap quruvchini tugating', icon: '🏗️', test: s => s.games.sentence >= 1 },
  { id: 'match', title: 'Juftlik ovchisi', text: '«Juftini top»ni tugating', icon: '🎯', test: s => s.games.match >= 1 },
  { id: 'words20', title: 'Kichik lug‘atchi', text: '20 ta turli so‘z toping', icon: '📖', test: s => s.learned.length >= 20 },
  { id: 'words40', title: 'Lug‘at xazinasi', text: '40 ta turli so‘z toping', icon: '💎', test: s => s.learned.length >= 40 },
  { id: 'lvl3', title: 'Yosh sayyoh', text: '3-darajaga chiqing', icon: '⛰️', test: s => levelInfo(s.xp).level >= 3 },
  { id: 'lvl5', title: 'Bilim bahodiri', text: '5-darajaga chiqing', icon: '🦁', test: s => levelInfo(s.xp).level >= 5 },
  { id: 'daily', title: 'Kun qahramoni', text: 'Kunlik 3 topshiriqni bajaring', icon: '🌟', test: s => s.daily.rewarded },
  { id: 'streak3', title: 'Uch kunlik yo‘l', text: '3 kun ketma-ket o‘ynang', icon: '🔥', test: s => s.streak >= 3 },
]

/** Pure: rolls the day over, grants the mission bonus and unlocks achievements */
export function settle(s: State, date = today()): State {
  let n = s.daily.date === date ? s : { ...s, daily: freshDaily(date) }
  if (!n.daily.rewarded && MISSIONS.every(m => missionValue(n.daily, m.key, m.goal) >= m.goal))
    n = { ...n, xp: n.xp + MISSION_BONUS, daily: { ...n.daily, rewarded: true } }
  const got = ACHIEVEMENTS.filter(a => !n.achievements.includes(a.id) && a.test(n)).map(a => a.id)
  return got.length ? { ...n, achievements: [...n.achievements, ...got] } : n
}

export function touchStreak(s: State, date = today()): State {
  if (s.lastPlayed === date) return s
  const next = s.lastPlayed && dayNum(date) - dayNum(s.lastPlayed) === 1 ? s.streak + 1 : 1
  return { ...s, streak: next, lastPlayed: date }
}
export const shownStreak = (s: State, date = today()) =>
  s.lastPlayed && dayNum(date) - dayNum(s.lastPlayed) <= 1 ? s.streak : 0

export function parseSave(raw: string | null): State {
  const d = defaults()
  if (!raw) return d
  try {
    const p = JSON.parse(raw)
    return { ...d, ...p, avatar: { ...d.avatar, ...p.avatar }, daily: { ...d.daily, ...p.daily }, games: { ...d.games, ...p.games } }
  } catch { return d }
}

const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }
let state: State = settle(parseSave(typeof localStorage === 'undefined' ? null : read()))
const subs = new Set<() => void>()
export const getState = () => state
export function update(fn: (s: State) => State) {
  const day = today()
  const base = state.daily.date === day ? state : { ...state, daily: freshDaily(day) }
  state = settle(fn(base), day)
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: keep in memory */ }
  subs.forEach(f => f())
}
export const useStore = () =>
  useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, getState, getState)

/* ---- game events ---- */
export const XP = { vocab: 10, sentence: 15, sentenceRetry: 8, pair: 5, cleanMatch: 10 }

export function answerWord(word: string, ok: boolean) {
  update(s => {
    const n = touchStreak(s)
    if (!ok) return n
    const add = (a: string[]) => a.includes(word) ? a : [...a, word]
    return { ...n, xp: n.xp + XP.vocab, correct: n.correct + 1, learned: add(n.learned), daily: { ...n.daily, words: add(n.daily.words) } }
  })
}
export function answerSentence(gain: number) {
  update(s => {
    const n = touchStreak(s)
    return { ...n, xp: n.xp + gain, correct: n.correct + (gain ? 1 : 0), daily: { ...n.daily, sentence: n.daily.sentence + 1 } }
  })
}
export function matchPair(word: string) {
  update(s => {
    const n = touchStreak(s)
    const add = (a: string[]) => a.includes(word) ? a : [...a, word]
    return { ...n, xp: n.xp + XP.pair, correct: n.correct + 1, learned: add(n.learned), daily: { ...n.daily, words: add(n.daily.words) } }
  })
}
export function finishGame(kind: 'vocab' | 'sentence' | 'match', bonus = 0, score = 0) {
  update(s => ({
    ...s, xp: s.xp + bonus,
    games: { ...s.games, [kind]: s.games[kind] + 1 },
    bestMatch: kind === 'match' ? Math.max(s.bestMatch, score) : s.bestMatch,
    daily: kind === 'vocab' ? { ...s.daily, vocab: s.daily.vocab + 1 } : s.daily,
  }))
}
