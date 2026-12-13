import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)
declare const __PWA__: boolean
if (__PWA__ && 'serviceWorker' in navigator) {
  const sw = navigator.serviceWorker
  const hadVersion = !!sw.controller
  let pending = false
  // switch to a new version by itself, but never in the middle of a game
  const apply = () => { if (pending && !['#quiz', '#sentence', '#match'].includes(location.hash)) { pending = false; location.reload() } }
  sw.addEventListener('controllerchange', () => { if (hadVersion) { pending = true; apply() } })
  addEventListener('hashchange', apply)
  addEventListener('load', () => {
    sw.register('./sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}) })).catch(() => {})
  })
}
