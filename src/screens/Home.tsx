import Avatar from '../components/Avatar'
import { Logo, Skyline, Hudhud } from '../components/Art'
import { Bar } from '../components/ui'
import { MISSIONS, MISSION_BONUS, ACHIEVEMENTS, levelInfo, missionValue, shownStreak, useStore } from '../lib/store'
import { go } from '../lib/util'

export default function Home() {
  const s = useStore(), lv = levelInfo(s.xp), streak = shownStreak(s)
  const open = MISSIONS.filter(m => missionValue(s.daily, m.key, m.goal) < m.goal)
  const next = open[0]?.key === 'sentence' ? 'sentence' : open.length ? 'quiz' : 'village'
  return <div className="pb-4">
    <section className="relative overflow-hidden bg-sky text-cream">
      <Skyline className="absolute inset-x-0 bottom-0 h-56 w-full" />
      <div className="relative px-4 pt-4">
        <div className="flex items-center justify-between">
          <div><Logo /><p className="mt-1 text-xs font-bold text-forest-dark">Play. Learn. Explore. Grow.</p></div>
          <button className="btn-icon" aria-label="Sozlamalar" onClick={() => go('sozlamalar')}>⚙️</button>
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-3xl bg-forest/90 p-3 shadow-lg">
          <button aria-label="Qahramonni o‘zgartirish" onClick={() => go('avatar')} className="rounded-full ring-4 ring-gold"><Avatar cfg={s.avatar} size={72} /></button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold" data-testid="player-name">{s.name}</div>
            <div className="mb-1 flex justify-between text-xs"><span className="font-bold text-gold" data-testid="level">{lv.level}-daraja</span><span data-testid="xp-into">{lv.into}/{lv.need} XP</span></div>
            <Bar value={lv.into} max={lv.need} label="Tajriba ballari" />
          </div>
          <div className="text-center" aria-label={`${streak} kunlik davomiylik`}><div className="text-2xl">🔥</div><div className="text-sm font-bold" data-testid="streak">{streak}</div></div>
        </div>
        <div className="flex items-end justify-center gap-3 pt-10 pb-3">
          <Hudhud size={74} className="bob" />
          <button className="btn btn-gold pulse !w-auto px-6 text-lg" onClick={() => go(next)}>▶ Sarguzashtni davom ettirish</button>
        </div>
      </div>
    </section>

    <div className="flex flex-col gap-4 px-4 pt-4">
      <section className="card">
        <div className="flex items-baseline justify-between"><h2 className="font-bold">🎯 Bugungi topshiriqlar</h2><span className="text-xs font-bold text-leaf">+{MISSION_BONUS} XP sovg‘a</span></div>
        <ul className="mt-2 flex flex-col gap-2">
          {MISSIONS.map(m => {
            const v = missionValue(s.daily, m.key, m.goal), done = v >= m.goal
            return <li key={m.key}><button className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-cream p-2 text-left" onClick={() => go(m.key === 'sentence' ? 'sentence' : 'quiz')}>
              <span className="text-2xl">{done ? '✅' : m.icon}</span>
              <span className="flex-1"><span className="mb-1 block text-sm font-medium">{m.title}</span><Bar value={v} max={m.goal} tone="green" label={m.title} /></span>
              <span className="text-xs font-bold" data-testid={`mission-${m.key}`}>{v}/{m.goal}</span>
            </button></li>
          })}
        </ul>
        {s.daily.rewarded && <p className="mt-2 text-center text-sm font-bold text-leaf">🎁 Bugungi sovg‘a olindi! Ertaga yangi topshiriqlar kutadi.</p>}
      </section>

      <button className="card flex items-center gap-3 text-left !bg-forest text-cream pattern" onClick={() => go('map')}>
        <span className="text-4xl">🗺️</span><span className="flex-1"><span className="block font-bold">Sarguzasht xaritasi</span><span className="text-xs">4 ta sirli manzil sizni kutmoqda</span></span><span>➜</span>
      </button>
      <button className="card flex items-center gap-3 text-left" onClick={() => go('awards')}>
        <span className="text-4xl">🏆</span><span className="flex-1"><span className="block font-bold">Yutuqlar</span><span className="text-xs">{s.achievements.length}/{ACHIEVEMENTS.length} nishon · {s.learned.length} ta so‘z topildi</span></span><span>➜</span>
      </button>
    </div>
  </div>
}
