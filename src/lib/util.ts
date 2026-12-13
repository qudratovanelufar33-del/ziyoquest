import { getState } from './store'

export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

let ctx: AudioContext | undefined
export function sfx(kind: 'ok' | 'no' | 'tap' | 'win') {
  if (!getState().sound) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    const notes = { ok: [660, 880], no: [300, 250], tap: [520], win: [523, 659, 784, 1047] }[kind]
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * 0.1
      o.type = 'triangle'; o.frequency.value = f
      g.gain.setValueAtTime(kind === 'tap' ? 0.04 : 0.1, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16)
      o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + 0.18)
    })
  } catch { /* no audio */ }
}

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
export function speak(text: string) {
  if (!canSpeak) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.85
  speechSynthesis.speak(u)
}

export const go = (route: string) => { location.hash = route }
