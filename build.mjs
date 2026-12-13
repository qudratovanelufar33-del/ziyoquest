import * as esbuild from 'esbuild'
import { compile } from 'tailwindcss'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const walk = d => readdirSync(d).flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)])

// Tailwind: collect class candidates from the source, then compile
const tw = require.resolve('tailwindcss/package.json')
const compiler = await compile(readFileSync('src/index.css', 'utf8'), {
  loadStylesheet: async () => ({ base: dirname(tw), content: readFileSync(join(dirname(tw), 'index.css'), 'utf8') }),
})
const candidates = new Set(walk('src').filter(f => f.endsWith('.tsx')).flatMap(f => readFileSync(f, 'utf8').split(/[\s"'`{}=<>]+/)))
const fonts = [['Regular', 400], ['Medium', 500], ['Bold', 700]]
const face = url => fonts.map(([n, w]) => `@font-face{font-family:Poppins;font-weight:${w};font-display:swap;src:url(${url(n)})}`).join('')
const css = compiler.build([...candidates])

const js = async pwa => (await esbuild.build({
  entryPoints: ['src/main.tsx'], bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"', __PWA__: String(pwa) }, legalComments: 'none',
})).outputFiles[0].text

rmSync('docs', { recursive: true, force: true }); rmSync('preview', { recursive: true, force: true })
mkdirSync('preview')
cpSync('public', 'docs', { recursive: true })
writeFileSync('docs/app.js', await js(true))
writeFileSync('docs/app.css', face(n => `fonts/Poppins-${n}.ttf`) + css)
const files = walk('docs').map(f => './' + f.slice(5)).filter(f => f !== './sw.js')
const version = createHash('sha1').update(files.map(f => readFileSync(join('docs', f))).join('')).digest('hex').slice(0, 10)
writeFileSync('docs/sw.js', readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(['./', ...files])))

// single-file preview (no install support, for quick trying)
const b64 = n => `data:font/ttf;base64,${readFileSync(`public/fonts/Poppins-${n}.ttf`).toString('base64')}`
writeFileSync('preview/ziyoquest.html', `<title>ZIYOQUEST</title><meta name="claude:search" content="ZIYOQUEST is a mobile adventure game in Uzbek that teaches beginner English. Players build a hero, explore a map and play a word quiz, a sentence builder and a word matching game."><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${face(b64)}${css}</style><div id="root"></div><script>${(await js(false)).replace(/<\/script/gi, '<\\/script')}</script>`)
console.log('built', version, files.length, 'files')
