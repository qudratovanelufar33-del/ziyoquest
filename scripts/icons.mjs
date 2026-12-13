import sharp from 'sharp'
const icon = (scale, round) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" rx="${round}" fill="#17604a"/>
<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
<path d="M256 34L478 256 256 478 34 256Z" fill="none" stroke="#ffc83d" stroke-width="10" opacity=".45"/>
<circle cx="256" cy="268" r="168" fill="#7cc8ef"/>
<path d="M96 318l78-92 52 56 56-78 134 122a168 168 0 0 1-320-8z" fill="#0e3f31"/>
<path d="M174 182H340V228L246 328H344V382H164V336L260 236H174Z" fill="#fff7e3" stroke="#0e3f31" stroke-width="14" stroke-linejoin="round"/>
<path d="M150 162Q158 68 256 62Q354 68 362 162Q256 128 150 162Z" fill="#1d1d24"/>
<path d="M156 157Q256 126 356 157" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="12 11"/>
<g fill="#fff"><path d="M256 76q30 24 0 50q-30-26 0-50"/><path d="M202 90q24 18 4 44q-26-16-4-44"/><path d="M310 90q22 28-4 44q-20-26 4-44"/></g>
<path d="M404 96l12 30 32 3-24 21 8 31-28-17-28 17 8-31-24-21 32-3z" fill="#ffc83d"/>
</g></svg>`
const out = (svg, size, name) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(`public/icons/${name}`)
await out(icon(1, 112), 192, 'icon-192.png'); await out(icon(1, 112), 512, 'icon-512.png')
await out(icon(0.78, 0), 512, 'maskable-512.png'); await out(icon(0.92, 0), 180, 'apple-touch-icon.png')
