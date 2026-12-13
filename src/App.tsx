import { useEffect, useState } from 'react'
import Home from './screens/Home'
import { Awards, Settings, Village, WorldMap } from './screens/Meta'
import AvatarScreen, { Welcome } from './screens/AvatarEditor'
import Quiz from './screens/Quiz'
import Builder from './screens/Sentence'
import Match from './screens/Match'
import { Nav } from './components/ui'
import { update, useStore } from './lib/store'

const ROUTES: Record<string, () => React.JSX.Element> = {
  home: Home, map: WorldMap, village: Village, awards: Awards, sozlamalar: Settings,
  avatar: AvatarScreen, quiz: Quiz, sentence: Builder, match: Match,
}
const route = () => { const r = location.hash.replace('#', ''); return r in ROUTES ? r : 'home' }

export default function App() {
  const s = useStore()
  const [at, setAt] = useState(route)
  useEffect(() => {
    const on = () => { setAt(route()); scrollTo(0, 0) }
    // new day while the app stayed open: refresh the missions
    const wake = () => { if (!document.hidden) update(x => x) }
    addEventListener('hashchange', on); document.addEventListener('visibilitychange', wake)
    return () => { removeEventListener('hashchange', on); document.removeEventListener('visibilitychange', wake) }
  }, [])
  if (!s.onboarded) return <main className="shell"><Welcome /></main>
  const Screen = ROUTES[at]
  const game = at === 'quiz' || at === 'sentence' || at === 'match'
  return <main className={`shell ${game ? '' : 'with-nav'}`}>
    <Screen />
    {!game && <Nav at={at === 'village' ? 'map' : at} />}
  </main>
}
