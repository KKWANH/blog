// Draws the pixel wallpapers and the browser icons. Run by hand after changing them: node scripts/build-desktop-art.mjs
// Wallpapers: a small landscape near Leuven, ordered-dithered to a short palette like an old 256-colour screen.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const W = 480, H = 270
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

const scenes = {
  day: { sky: ['#4a90d9', '#6aa9e6', '#93c5f1', '#bfe0f8', '#e4f3fb'], hills: [['#a9d3a0', '#8fc288'], ['#7dbb62', '#62a54c'], ['#5fa83c', '#43872c']], cloud: ['#ffffff', '#dcecf8'], stone: ['#d9c9a4', '#a8946c'], roof: '#5a6580', glass: '#6b7f9e' },
  night: { sky: ['#0d1030', '#1a1b4b', '#322a6b', '#5a3d84', '#96597f'], hills: [['#2a3a5e', '#22304f'], ['#1c2c49', '#15223b'], ['#101a2e', '#0b1322']], cloud: ['#4b3f80', '#3a3069'], stone: ['#3b3a5c', '#2a294a'], roof: '#16182f', glass: '#ffd35a' },
}

function wallpaper(name) {
  const scene = scenes[name], pixels = Buffer.alloc(W * H * 3)
  seed = 7
  const set = (x, y, colour) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) pixels.set(rgb(colour), (y * W + x) * 3) }
  const box = (x, y, w, h, colour) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, colour) }
  const mix = (colours, t, x, y) => {
    const at = Math.max(0, Math.min(colours.length - 1.001, t * (colours.length - 1))), low = Math.floor(at)
    return colours[at - low > (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? low + 1 : low]
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, mix(scene.sky, y / (H * 0.72), x, y))
  if (name === 'night') {
    for (let n = 0; n < 130; n++) set(random() * W, random() * H * 0.5, random() > 0.3 ? '#cfd3ff' : '#ffffff')
    for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) if (x * x + y * y < 225 && (x + 7) ** 2 + (y + 4) ** 2 > 170) set(382 + x, 46 + y, '#fff3c4')
  }
  for (const [cx, cy, size] of [[92, 58, 1], [246, 34, 0.8], [408, 88, 1], [330, 66, 0.55]]) {
    for (const [dx, dy, r] of [[-26, 4, 11], [-10, -4, 16], [10, -2, 14], [27, 5, 10]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const py = cy + dy * size + y * size
      if (x * x + y * y < r * r && py < cy + 9 * size) set(cx + dx * size + x * size, py, y > r * 0.25 + (bayer[((y & 3) * 4) + (x & 3)] - 8) / 4 ? scene.cloud[1] : scene.cloud[0])
    }
  }
  const ridge = [(x) => 186 + 9 * Math.sin(x / 62) + 5 * Math.sin(x / 23), (x) => 208 + 16 * Math.sin(x / 95 + 2) + 3 * Math.sin(x / 31), (x) => 236 + 20 * Math.sin(x / 120 + 4.2)]
  const hill = (index) => { for (let x = 0; x < W; x++) { const top = ridge[index](x); for (let y = Math.max(0, Math.round(top)); y < H; y++) set(x, y, mix(scene.hills[index], (y - top) / 46, x, y)) } }
  hill(0)
  // A town on the far ridge: gabled houses around a town hall with thin spires.
  for (let x = 150; x < 262; x += 9 + Math.floor(random() * 4)) {
    const w = 8, h = 9 + Math.floor(random() * 8), y = 192 - h
    box(x, y, w, h + 14, scene.stone[random() > 0.5 ? 0 : 1])
    for (let row = 0; row < 5; row++) box(x + row - 0, y - 1 - row, w - row * 2, 1, scene.roof)
    box(x + 2, y + 3, 1, 2, scene.glass); box(x + 5, y + 3, 1, 2, scene.glass)
  }
  box(192, 160, 30, 46, scene.stone[0]); box(192, 160, 3, 46, scene.stone[1]); box(219, 160, 3, 46, scene.stone[1])
  for (let row = 0; row < 11; row++) box(194 + row, 159 - row, 26 - row * 2, 1, scene.roof)
  for (const x of [191, 206, 220]) { box(x, 146, 3, 16, scene.stone[1]); box(x + 1, 134, 1, 12, scene.roof) }
  for (let y = 166; y < 186; y += 7) for (let x = 197; x < 218; x += 4) box(x, y, 2, 4, scene.glass)
  hill(1)
  for (let n = 0; n < 15; n++) { const x = 14 + n * 33 + random() * 14, y = ridge[1](x) + 5 + random() * 10; for (let j = -5; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j * 0.7 < 16) set(x + i, y + j, j < 0 ? scene.hills[2][0] : scene.hills[2][1]) }
  hill(2)
  if (name === 'day') for (let n = 0; n < 90; n++) { const x = random() * W; set(x, ridge[2](x) + 4 + random() * 40, random() > 0.5 ? '#fff4b8' : '#ffffff') }
  return sharp(pixels, { raw: { width: W, height: H, channels: 3 } }).png({ palette: true, compressionLevel: 9 }).toFile(path.join(root, `public/wallpapers/${name}.png`))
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
await Promise.all(Object.keys(scenes).map(wallpaper))
// Backgrounds for the link previews (app/og): the day wallpaper at 3x and the Home portrait, cropped.
const scaled = await sharp(path.join(root, 'public/wallpapers/day.png')).resize(1440, 810, { kernel: 'nearest' }).png().toBuffer()
await sharp(scaled).extract({ left: 120, top: 150, width: 1200, height: 630 }).png({ palette: true, compressionLevel: 9 }).toFile(path.join(root, 'assets/og-ground.png'))
await sharp(path.join(root, 'public/window-portrait.webp')).resize(660, 580, { fit: 'cover', position: 'attention' }).jpeg({ quality: 84 }).toFile(path.join(root, 'assets/og-portrait.jpg'))
const logo = fs.readFileSync(path.join(root, 'app/icon.svg'))
const draw = (size) => sharp(logo, { density: 72 * size / 16 }).resize(size, size).png().toBuffer()
fs.writeFileSync(path.join(root, 'app/favicon.ico'), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await draw(size) })))))
await sharp({ create: { width: 180, height: 180, channels: 3, background: '#cfe6ff' } }).composite([{ input: await draw(136), left: 22, top: 24 }]).png().toFile(path.join(root, 'app/apple-icon.png'))
console.log('Wallpapers and browser icons written.')
