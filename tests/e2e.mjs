// Plays the built app like a child would. Run: npm run build && npx tsx tests/e2e.mjs
import { chromium, devices } from 'playwright'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { WORDS, SENTENCES } from '../src/data/content.ts'
import { defaults, settle, touchStreak, shownStreak, parseSave, levelInfo } from '../src/lib/store.ts'

let pass = 0, fail = 0
const check = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'} ${name} ${cond ? '' : extra}`) }
const SHOTS = process.env.SHOTS || 'shots'

// ---- pure logic ----
check('level thresholds', levelInfo(99).level === 1 && levelInfo(100).level === 2 && levelInfo(219).level === 2 && levelInfo(220).level === 3)
let s = touchStreak(defaults(), '2026-12-01'); s = touchStreak(s, '2026-12-02'); s = touchStreak(s, '2026-12-03')
check('streak counts consecutive days', s.streak === 3)
check('streak resets after a gap', touchStreak(s, '2026-12-06').streak === 1 && shownStreak(s, '2026-12-06') === 0)
check('streak month boundary', touchStreak(touchStreak(defaults(), '2026-12-31'), '2027-01-01').streak === 2)
const d = settle({ ...defaults(), daily: { date: '2026-12-01', words: ['a'], sentence: 1, vocab: 1, rewarded: true } }, '2026-12-02')
check('missions reset on a new day', d.daily.words.length === 0 && !d.daily.rewarded)
check('corrupt save falls back safely', parseSave('{oops').xp === 0 && parseSave('{"xp":5}').avatar.hat === 1)
check('content minimums', WORDS.length >= 20 && SENTENCES.length >= 10 && new Set(WORDS.map(w => w.en)).size === WORDS.length)

// ---- browser ----
const server = spawn('node', ['scripts/serve.mjs'], { stdio: 'pipe' })
await new Promise(r => server.stdout.once('data', r))
const browser = await chromium.launch()
const ctx = await browser.newContext({ ...devices['Pixel 7'] })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()))
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('ziyoquest.save.v1') || 'null'))
const noScroll = async name => check(`no horizontal scroll: ${name}`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
const shot = async name => { await page.waitForTimeout(450); await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true, scale: 'css', animations: 'disabled' }) }
const visible = l => l.waitFor({ timeout: 3000 }).then(() => true, () => false)
const btn = name => page.getByRole('button', { name })
const tid = id => page.getByTestId(id)

await page.goto('http://localhost:4173/')
await shot('01-welcome')
check('start disabled without name', await btn('Ketdik! ➜').isDisabled())
await page.getByLabel('Qahramon ismi').fill('Aziza'); await btn('Ketdik! ➜').click()
await page.getByRole('tab', { name: 'Kiyim', exact: true }).click()
check('level-locked outfit is disabled', await btn(/3-daraja/).isDisabled())
await btn('Atlas ko‘ylak').click()
await page.getByRole('tab', { name: 'Soch', exact: true }).click(); await btn('Qo‘sh o‘rim').click()
await page.getByRole('tab', { name: 'Rang', exact: true }).click(); await btn('Rang 3').click()
await shot('02-avatar')
await btn('🚀 Sarguzashtni boshlash').click()
await tid('player-name').waitFor()
let st = await save()
check('avatar saved', st.avatar.outfit === 1 && st.avatar.hair === 3 && st.avatar.color === 2 && st.name === 'Aziza')
await shot('03-home'); await noScroll('home')

// navigation
for (const [label, title] of [['Xarita', 'Sarguzasht xaritasi'], ['Qahramon', 'Qahramonim'], ['Yutuqlar', 'Yutuqlar']]) {
  await page.locator('nav').getByRole('button', { name: label }).click()
  check(`nav ${label}`, await visible(page.getByRole('heading', { name: title }))); await noScroll(label)
  await btn('Orqaga').click(); await tid('player-name').waitFor()
}
await btn('Sozlamalar').click(); check('settings opens', await visible(page.getByRole('heading', { name: 'Sozlamalar' }))); await noScroll('settings')
await btn('Orqaga').click()
await page.locator('nav').getByRole('button', { name: 'Xarita' }).click()
await shot('04-map')
for (const id of ['castle', 'forest', 'arena']) { await tid(`place-${id}`).click(); check(`locked place ${id} explains`, await page.getByText(/tez orada!/).isVisible()) }
await tid('place-village').click()
check('village opens', await visible(tid('game-quiz'))); await shot('05-village')

// ---- game 1: 8 right, 2 wrong ----
await tid('game-quiz').click()
for (let i = 0; i < 10; i++) {
  check(`quiz counter ${i + 1}`, (await tid('counter').innerText()).includes(`${i + 1} / 10`))
  const q = await tid('question').innerText()
  let word
  if (await tid('picture').count()) { const pic = await tid('picture').innerText(); word = WORDS.find(w => w.pic === pic) }
  else word = WORDS.find(w => q.includes(`«${w.en}»`))
  const wrong = i >= 8
  await page.locator(wrong ? `.option:not([data-en="${word.en}"])` : `.option[data-en="${word.en}"]`).first().click()
  if (i === 0) await shot('06-quiz')
  if (i === 9) { await shot('07-quiz-wrong'); await noScroll('quiz') }
  await btn(i < 9 ? 'Keyingi savol ➜' : 'Natijani ko‘rish 🏁').click()
}
await tid('result').waitFor(); await shot('08-result')
check('quiz result', await tid('correct').innerText() === '8/10' && await tid('score').innerText() === '800' && await tid('gained').innerText() === '+80')
st = await save()
check('quiz XP and badges', st.xp === 80 && st.achievements.includes('first') && st.achievements.includes('vocab') && st.games.vocab === 1, JSON.stringify(st))
await btn('🔁 Yana o‘ynash').click(); check('quiz replay restarts', (await tid('counter').innerText()).includes('1 / 10'))
await btn('Orqaga').click()

// ---- game 2: retry once, fail once, four first-try ----
await tid('game-sentence').click()
const bank = () => tid('bank')
const place = async (words) => { for (const w of words) await bank().locator(`[data-word="${w}"]`).first().click() }
const clear = async () => { while (await page.locator('.zone .chip').count()) await page.locator('.zone .chip').first().click() }
for (let i = 0; i < 6; i++) {
  const uz = await tid('prompt').innerText(), sen = SENTENCES.find(x => x.uz === uz)
  const wrong = [...sen.words].reverse()
  if (i === 0) { await place(wrong); await btn('✓ Tekshirish').click(); check('mistake is explained', await page.getByText('Deyarli!').isVisible()); await shot('09-sentence-retry'); await clear(); await place(sen.words); await btn('✓ Tekshirish').click() }
  else if (i === 1) { await place(wrong); await btn('✓ Tekshirish').click(); await clear(); await place(wrong); await btn('✓ Tekshirish').click(); check('answer shown after 2 misses', (await tid('answer').innerText()) === sen.words.join(' ')) }
  else if (i === 2) {
    // drag the words into place with the pointer
    for (const w of sen.words) {
      const from = await bank().locator(`[data-word="${w}"]`).first().boundingBox(), zone = await page.locator('.zone').boundingBox()
      const chips = page.locator('.zone .chip'), n = await chips.count()
      const last = n ? await chips.nth(n - 1).boundingBox() : null
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await page.mouse.down()
      await page.mouse.move(last ? last.x + last.width - 4 : zone.x + 20, last ? last.y + last.height / 2 : zone.y + 20, { steps: 8 }); await page.mouse.up()
    }
    const got = await page.locator('.zone .chip').allInnerTexts()
    check('drag and drop keeps order', got.join(' ') === sen.words.join(' '), got.join(' '))
    await btn('✓ Tekshirish').click()
  } else { await place(sen.words); await btn('✓ Tekshirish').click() }
  if (i === 5) await noScroll('sentence')
  await btn(i < 5 ? 'Keyingi gap ➜' : 'Natijani ko‘rish 🏁').click()
}
st = await save()
check('sentence XP + daily bonus (80+68+30)', st.xp === 178 && st.daily.rewarded, st.xp)
check('sentence result', await tid('correct').innerText() === '5/6')
await btn('Qishloqqa qaytish').click()

// ---- game 3: clean round, then a round with one mistake ----
const playMatch = async mistake => {
  const ids = await page.locator('[data-side="en"]').evaluateAll(e => e.map(x => x.dataset.id))
  if (mistake) {
    await page.locator(`[data-side="en"][data-id="${ids[0]}"]`).click(); await page.locator(`[data-side="uz"][data-id="${ids[1]}"]`).click()
    await page.waitForTimeout(800)
  }
  for (const id of ids) { await page.locator(`[data-side="en"][data-id="${id}"]`).click(); await page.locator(`[data-side="uz"][data-id="${id}"]`).click() }
  await tid('result').waitFor()
}
await tid('game-match').click(); await shot('10-match'); await noScroll('match')
await playMatch(false)
st = await save(); check('clean match XP (30+10)', st.xp === 218 && st.bestMatch === 600, st.xp)
check('level 2 before threshold', levelInfo(st.xp).level === 2)
await btn('🔁 Yana o‘ynash').click(); await playMatch(true)
st = await save(); check('match with mistake (+30) reaches level 3', st.xp === 248 && levelInfo(st.xp).level === 3 && st.achievements.includes('lvl3'), st.xp)
check('mistake counted in result', await tid('correct').innerText() === '4/6')

// ---- persistence ----
await page.goto('http://localhost:4173/#home'); await page.reload()
check('progress survives reload', (await tid('level').innerText()) === '3-daraja' && (await tid('player-name').innerText()) === 'Aziza' && (await tid('streak').innerText()) === '1')
check('missions shown complete', (await tid('mission-words').innerText()) === '5/5' && (await tid('mission-vocab').innerText()) === '1/1')
await shot('11-home-after')
const p2 = await ctx.newPage(); await p2.goto('http://localhost:4173/')
check('survives closing and reopening', (await p2.getByTestId('level').innerText()) === '3-daraja'); await p2.close()
await page.locator('nav').getByRole('button', { name: 'Qahramon' }).click()
check('level 3 unlocks outfit', await btn('Adras chopon').isEnabled()); await btn('Adras chopon').click()
await page.locator('nav').getByRole('button', { name: 'Yutuqlar' }).click(); await shot('12-awards')
check('badges rendered as unlocked', (await tid('badge-daily').getAttribute('data-got')) === 'true')
await page.goBack(); check('device back button goes to previous screen', await visible(page.getByRole('heading', { name: 'Qahramonim' })))

// ---- small screen ----
await page.setViewportSize({ width: 320, height: 640 })
for (const r of ['home', 'map', 'village', 'avatar', 'awards', 'sozlamalar', 'quiz', 'sentence', 'match']) { await page.goto(`http://localhost:4173/#${r}`); await noScroll(`320px ${r}`) }
await page.goto('http://localhost:4173/#home'); await shot('13-home-320')
await page.setViewportSize({ width: 412, height: 839 })

// ---- settings reset ----
await page.goto('http://localhost:4173/#sozlamalar')
await page.getByRole('switch', { name: /Ovoz/ }).click(); check('sound toggle saved', (await save()).sound === false)
await btn('Natijalarni o‘chirish').click(); await btn('O‘chirish', ).last().click()
check('reset returns to onboarding', await page.getByLabel('Qahramon ismi').isVisible())

// ---- PWA ----
await page.goto('http://localhost:4173/')
await page.evaluate(() => navigator.serviceWorker.ready)
const cdp = await ctx.newCDPSession(page)
const man = await cdp.send('Page.getAppManifest')
check('manifest parses', man.errors.length === 0 && man.data.includes('ZIYOQUEST'), JSON.stringify(man.errors))
const inst = await cdp.send('Page.getInstallabilityErrors')
check('Chrome installability (only incognito-context notice allowed)', inst.installabilityErrors.every(e => e.errorId === 'in-incognito'), JSON.stringify(inst))
await page.reload(); await ctx.setOffline(true); await page.reload()
check('works offline', await page.getByLabel('Qahramon ismi').isVisible())
await ctx.setOffline(false)

// ---- automatic update ----
const files = ['docs/index.html', 'docs/sw.js'], old = files.map(f => readFileSync(f, 'utf8'))
try {
  await page.reload(); await page.evaluate(() => navigator.serviceWorker.ready)
  writeFileSync(files[0], old[0].replace('<title>ZIYOQUEST</title>', '<title>ZIYOQUEST v2</title>'))
  writeFileSync(files[1], old[1].replace(/ziyoquest-[0-9a-f]+/, 'ziyoquest-test2'))
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()))
  check('new version appears by itself', await page.waitForFunction(() => document.title === 'ZIYOQUEST v2', null, { timeout: 10000 }).then(() => true, () => false))
} finally { files.forEach((f, i) => writeFileSync(f, old[i])) }

// ---- single-file preview ----
const p3 = await ctx.newPage(); p3.on('pageerror', e => errors.push(e.message))
await p3.goto('file://' + resolve('preview/ziyoquest.html'))
check('single-file preview boots', await p3.getByLabel('Qahramon ismi').isVisible())
check('no console errors', errors.length === 0, errors.join(' | '))
await browser.close(); server.kill()
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0)
