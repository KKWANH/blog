// Draws the pixel wallpapers and the browser icons. Run by hand after changing them: node scripts/build-desktop-art.mjs
// Wallpapers: small scenes, ordered-dithered to a short palette like an old 256-colour screen. A new one needs an entry in
// `scenes` (a landscape) or `painters` (anything else), one in lib/display.ts and its --desk colour in styles/site.css.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// Scenes are laid out on 480x270 units and drawn FINE times finer; STEP is one drawn pixel in those units.
const W = 480, H = 270, FINE = 2, STEP = 1 / FINE
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
let seed = 7
const snap = (value) => Math.round(value * FINE) / FINE
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const scenes = {
  day: { sky: ['#4a90d9', '#6aa9e6', '#93c5f1', '#bfe0f8', '#e4f3fb'], hills: [['#a9d3a0', '#8fc288'], ['#7dbb62', '#62a54c'], ['#5fa83c', '#43872c']], cloud: ['#ffffff', '#dcecf8'], stone: ['#d9c9a4', '#a8946c'], roof: '#5a6580', glass: '#6b7f9e' },
  night: { sky: ['#0d1030', '#1a1b4b', '#322a6b', '#5a3d84', '#96597f'], hills: [['#2a3a5e', '#22304f'], ['#1c2c49', '#15223b'], ['#101a2e', '#0b1322']], cloud: ['#4b3f80', '#3a3069'], stone: ['#3b3a5c', '#2a294a'], roof: '#16182f', glass: '#ffd35a' },
  sunset: { sky: ['#4b3b7c', '#8a4f8d', '#d9698a', '#f79a6e', '#ffd08a'], hills: [['#9a5f86', '#824f7a'], ['#6e4270', '#583463'], ['#42284f', '#321d3f']], cloud: ['#ffc6a0', '#e88f8f'], stone: ['#74476f', '#5c375f'], roof: '#3a2347', glass: '#ffe08a' },
  snow: { sky: ['#8fa9c8', '#a9bfd8', '#c4d4e6', '#dbe6f1', '#eef4f9'], hills: [['#e3ebf4', '#cfdceb'], ['#f1f5fa', '#dbe5f0'], ['#ffffff', '#e6eef6']], cloud: ['#f4f8fc', '#d3dfec'], stone: ['#b8a68f', '#94826c'], roof: '#f7fafd', glass: '#ffcf6b', trees: ['#5b8177', '#3e6159'] },
}

const dither = (x, y) => bayer[(Math.round(y * FINE) & 3) * 4 + (Math.round(x * FINE) & 3)]

/** An empty picture with the few drawing tools every scene shares. */
function canvas() {
  const pixels = Buffer.alloc(W * H * FINE * FINE * 3)
  seed = 7
  const set = (x, y, colour) => { x = Math.round(x * FINE); y = Math.round(y * FINE); if (x >= 0 && y >= 0 && x < W * FINE && y < H * FINE) pixels.set(rgb(colour), (y * W * FINE + x) * 3) }
  const box = (x, y, w, h, colour) => { for (let j = 0; j < h; j += STEP) for (let i = 0; i < w; i += STEP) set(x + i, y + j, colour) }
  const disc = (cx, cy, r, colour) => { for (let y = -r; y <= r; y += STEP) for (let x = -r; x <= r; x += STEP) if (x * x + y * y < r * r) set(cx + x, cy + y, typeof colour === 'function' ? colour(x, y) : colour) }
  const mix = (colours, t, x, y) => {
    const at = Math.max(0, Math.min(colours.length - 1.001, t * (colours.length - 1))), low = Math.floor(at)
    return colours[at - low > (dither(x, y) + 0.5) / 16 ? low + 1 : low]
  }
  const fill = (colours, height = H) => { for (let y = 0; y < H; y += STEP) for (let x = 0; x < W; x += STEP) set(x, y, mix(colours, y / height, x, y)) }
  const save = (name) => sharp(pixels, { raw: { width: W * FINE, height: H * FINE, channels: 3 } }).png({ palette: true, compressionLevel: 9 }).toFile(path.join(root, `public/wallpapers/${name}.png`))
  return { set, box, disc, mix, fill, save }
}

const painters = {
  sea() {
    const { set, box, disc, mix, fill, save } = canvas()
    fill(['#3f9fd8', '#7cc6ec', '#b9e4f5', '#fdf3d6'], 150)
    disc(356, 62, 17, '#fff6c9')
    for (let y = 128; y < H; y += STEP) for (let x = 0; x < W; x += STEP) set(x, y, mix(['#7fd6d6', '#3fb1c4', '#2389ad', '#1b6c97'], (y - 128) / 100, x, y))
    for (let n = 0; n < 420; n++) { const y = 131 + random() * 90; box(random() * W, y, 2 + random() * (y - 126) / 7, y < 160 ? STEP : 1, random() > 0.4 ? '#c9f2ef' : '#5cc4cf') }
    for (let x = 0; x < W; x += STEP) { const top = 228 + 11 * Math.sin(x / 70 + 1) + 2 * Math.sin(x / 13); for (let y = snap(top); y < H; y += STEP) set(x, y, y < top + 4 ? '#ffffff' : mix(['#e7cf97', '#f6e3b4', '#ecd39a'], (y - top) / 40, x, y)) }
    box(118, 116, 34, 5, '#b4452f'); box(121, 121, 28, 3, '#8f3322'); box(134, 78, 2, 38, '#6b4a34')
    for (let row = 0; row < 34; row += STEP) { box(137, 80 + row, row * 0.62, STEP, '#ffffff'); box(133 - row * 0.4, 84 + row * 0.9, row * 0.4, STEP, '#ffd95a') }
    for (const [x, y] of [[214, 58], [232, 49], [251, 61]]) { box(x, y, 3, 1, '#ffffff'); box(x + 3, y + 1, 2, 1, '#ffffff'); box(x + 5, y, 3, 1, '#ffffff') }
    return save('sea')
  },
  space() {
    const { set, box, disc, mix, fill, save } = canvas()
    fill(['#0b0a1f', '#15123a', '#241a55', '#3a2470'])
    for (let n = 0; n < 640; n++) set(random() * W, random() * H, ['#ffffff', '#b9c2ff', '#7f86c9', '#ffd9a8'][Math.floor(random() * 4)])
    for (let n = 0; n < 9; n++) { const x = random() * W, y = random() * H * 0.7; box(x - 2, y, 5, 1, '#e8ebff'); box(x, y - 2, 1, 5, '#e8ebff') }
    const planet = (cx, cy, r, colours) => disc(cx, cy, r, (x, y) => mix(colours, ((x + y) / r + 1.4) / 2.8, x + 400, y + 400))
    planet(352, 104, 40, ['#ffe0a3', '#f7ab62', '#d86c57', '#8d3e62'])
    for (let at = 0; at < 4200; at++) { const turn = at / 4200 * Math.PI * 2, x = Math.cos(turn), y = Math.sin(turn); for (const r of [58, 60, 62, 66, 68]) { const py = y * r * 0.26 - x * r * 0.2; if (y > 0 || Math.hypot(x * r, py) > 40) set(352 + x * r, 104 + py, r > 64 ? '#a98bd6' : '#f4d9ff') } }
    planet(96, 78, 13, ['#d6fff0', '#6ad3c0', '#2b7f93'])
    planet(240, 470, 236, ['#e4e2f5', '#b1aed2', '#7a78a8', '#55538a'])
    for (const [x, y, r] of [[120, 262, 7], [196, 246, 10], [262, 256, 6], [330, 259, 9]]) { disc(x, y, r, '#8886b4'); disc(x + 1, y + 2, r - 2, '#a3a0c8') }
    return save('space')
  },
  wafer() {
    const { set, mix, fill, save } = canvas()
    fill(['#141a2e', '#1b2440', '#232f52'])
    const cx = 330, cy = 176, r = 150, tones = ['#ff9ec7', '#ffc98a', '#f5f08c', '#8ff0b5', '#7fd3ff', '#a9a2ff', '#ff9ec7']
    for (let y = -r; y <= r; y += STEP) for (let x = -r; x <= r; x += STEP) {
      const far = Math.hypot(x, y)
      if (far > r || (y > r - 6 && Math.abs(x) < 7 - (r - y))) continue
      const px = cx + x, py = cy + y, line = ((x + 400) % 20) < 2 || ((y + 400) % 16) < 2
      const shine = ((x * 0.8 + y) / r * 0.62 + 2 + far / 420) % 1
      set(px, py, far > r - 4 ? '#e6ebf5' : far > r - 9 || line ? '#5f6b92' : mix(tones, shine, px, py))
    }
    return save('wafer')
  },
  confetti() {
    const { set, box, disc, fill, save } = canvas()
    fill(['#fff4dc', '#fff4dc'])
    const colours = ['#ff7759', '#5b9bff', '#ffc92e', '#4cc48d', '#ff9cc8', '#8f74e0']
    for (let row = 0; row < 7; row++) for (let column = 0; column < 12; column++) {
      const x = 20 + column * 40 + (row % 2) * 20 + random() * 8 - 4, y = 20 + row * 40 + random() * 8 - 4, colour = colours[(row * 5 + column * 7) % 6], shape = (row * 3 + column) % 4
      if (shape === 0) disc(x, y, 6, colour)
      if (shape === 1) for (let i = 0; i < 18; i++) box(x - 9 + i, y + [0, 1, 2, 3, 3, 2, 1, 0, 0][i % 9], 2, 3, colour)
      if (shape === 2) for (let i = 0; i < 11; i += STEP) box(x - i, y - 5 + i, i * 2 + 1, STEP, colour)
      if (shape === 3) for (let i = -6; i <= 6; i += STEP) for (let j = 0; j < 3; j += STEP) { set(x + i, y + i + j, colour); set(x + i, y - i + j, colour) }
    }
    return save('confetti')
  },
}

function landscape(name) {
  const scene = scenes[name], { set, box, mix, fill, save } = canvas()
  fill(scene.sky, H * 0.72)
  if (name === 'night') {
    for (let n = 0; n < 260; n++) set(random() * W, random() * H * 0.5, random() > 0.3 ? '#cfd3ff' : '#ffffff')
    for (let y = -15; y <= 15; y += STEP) for (let x = -15; x <= 15; x += STEP) if (x * x + y * y < 225 && (x + 7) ** 2 + (y + 4) ** 2 > 170) set(382 + x, 46 + y, '#fff3c4')
  }
  if (name === 'sunset') for (let y = -26; y <= 26; y += STEP) for (let x = -26; x <= 26; x += STEP) if (x * x + y * y < 676 && !(y > 2 && y % 6 > 3)) set(338 + x, 158 + y, '#fff0b0')
  for (const [cx, cy, size] of [[92, 104, 0.8], [246, 24, 0.8], [381, 110, 0.5], [330, 34, 0.55]]) {
    for (const [dx, dy, r] of [[-26, 4, 11], [-10, -4, 16], [10, -2, 14], [27, 5, 10]]) for (let y = -r; y <= r; y += STEP) for (let x = -r; x <= r; x += STEP) {
      const py = cy + dy * size + y * size
      if (x * x + y * y < r * r && py < cy + 9 * size) set(cx + dx * size + x * size, py, y > r * 0.25 + (dither(x + 40, y + 40) - 8) / 4 ? scene.cloud[1] : scene.cloud[0])
    }
  }
  const ridge = [(x) => 186 + 9 * Math.sin(x / 62) + 5 * Math.sin(x / 23), (x) => 208 + 16 * Math.sin(x / 95 + 2) + 3 * Math.sin(x / 31), (x) => 236 + 20 * Math.sin(x / 120 + 4.2)]
  const hill = (index) => { for (let x = 0; x < W; x += STEP) { const top = ridge[index](x); for (let y = Math.max(0, snap(top)); y < H; y += STEP) set(x, y, mix(scene.hills[index], (y - top) / 46, x, y)) } }
  hill(0)
  hill(1)
  for (let n = 0; n < 15; n++) { const x = 14 + n * 33 + random() * 14; if (x > 316 && x < 396) continue; const y = ridge[1](x) + 5 + random() * 10; for (let j = -5; j <= 4; j += STEP) for (let i = -4; i <= 4; i += STEP) if (i * i + j * j * 0.7 < 16) set(x + i, y + j, mix(scene.trees ?? scene.hills[2], (j + i * 0.6 + 5) / 8, x + i, y + j)) }
  // A town on the right of the middle hill, where the icons end and no window covers it: gabled houses around a town hall with thin spires.
  const ground = 220, hall = 342
  for (let x = 322; x < 394; x += 9 + Math.floor(random() * 4)) {
    const w = 8, h = 10 + Math.floor(random() * 8), y = snap(Math.max(ground - 6, ridge[1](x) + 9) - h)
    box(x, y, w, h + 2, scene.stone[random() > 0.5 ? 0 : 1])
    for (let row = 0; row < 5; row += STEP) box(x + row, y - STEP - row, w - row * 2, STEP, scene.roof)
    for (const at of [1.5, 5]) { box(x + at, y + 3, 1.5, 2, scene.glass); box(x + at, y + 7, 1.5, 2, scene.glass) }
    box(x - STEP, y, w + 1, STEP, scene.roof)
  }
  const top = ground - 32
  box(hall, top, 30, 32, scene.stone[0]); box(hall, top, 3, 32, scene.stone[1]); box(hall + 27, top, 3, 32, scene.stone[1])
  for (let row = 0; row < 9; row += STEP) box(hall + 2 + row, top - STEP - row, 26 - row * 2, STEP, scene.roof)
  for (const x of [hall - 1, hall + 14, hall + 28]) { box(x, top - 10, 3, 12, scene.stone[1]); for (let row = 0; row < 11; row += STEP) box(x + 1.5 - row / 7, top - 21 + row, row / 3.5 + STEP, STEP, scene.roof) }
  for (let y = top + 5; y < top + 21; y += 7) for (let x = hall + 5; x < hall + 26; x += 4) { box(x, y, 2, 4, scene.glass); box(x + STEP, y - STEP, 1, STEP, scene.glass); box(x, y + 2, 2, STEP, scene.stone[1]) }
  box(hall + 13, ground - 7, 4, 7, scene.roof)
  hill(2)
  if (name === 'day') for (let n = 0; n < 260; n++) { const x = random() * W; set(x, ridge[2](x) + 4 + random() * 40, random() > 0.5 ? '#fff4b8' : '#ffffff') }
  if (name === 'snow') for (let n = 0; n < 900; n++) { const size = n % 5 ? STEP : 1; box(random() * W, random() * H, size, size, '#ffffff') }
  return save(name)
}

/** One ICO holding PNG images. */
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16)
  head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(({ size, data }, index) => {
    const at = 6 + index * 16
    head.writeUInt8(size, at); head.writeUInt8(size, at + 1); head.writeUInt16LE(1, at + 4); head.writeUInt16LE(32, at + 6)
    head.writeUInt32LE(data.length, at + 8); head.writeUInt32LE(offset, at + 12); offset += data.length
  })
  return Buffer.concat([head, ...images.map(({ data }) => data)])
}

fs.mkdirSync(path.join(root, 'public/wallpapers'), { recursive: true })
for (const name of Object.keys(scenes)) await landscape(name)
for (const paint of Object.values(painters)) await paint()
// Backgrounds for the link previews (app/og): the day wallpaper at 2x. The portrait comes from build-pixel-portrait.mjs.
const scaled = await sharp(path.join(root, 'public/wallpapers/day.png')).resize(1920, 1080, { kernel: 'nearest' }).png().toBuffer()
await sharp(scaled).extract({ left: 360, top: 330, width: 1200, height: 630 }).png({ palette: true, compressionLevel: 9 }).toFile(path.join(root, 'assets/og-ground.png'))
const logo = fs.readFileSync(path.join(root, 'app/icon.svg'))
const draw = (size) => sharp(logo, { density: 72 * size / 16 }).resize(size, size).png().toBuffer()
fs.writeFileSync(path.join(root, 'app/favicon.ico'), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await draw(size) })))))
await sharp({ create: { width: 180, height: 180, channels: 3, background: '#8fc3ee' } }).composite([{ input: await draw(180) }]).png().toFile(path.join(root, 'app/apple-icon.png'))
console.log('Wallpapers and browser icons written.')
