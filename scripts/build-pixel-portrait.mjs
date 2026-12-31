// Turns the window portrait into pixel art for Home and its link preview: node scripts/build-pixel-portrait.mjs
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), photo = path.join(root, 'public/window-portrait.webp')
const WIDE = 256, HIGH = 122, COLOURS = 48
// Roughly the person. The leaves around are smoothed much more, or they turn into noise at this size.
const person = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="576"><path d="M448 235 L460 170 490 128 540 112 600 116 650 140 668 190 664 240 700 250 735 270 770 310 800 380 840 500 840 576 355 576 365 500 385 420 420 360 480 315 480 280Z"/></svg>')
const sharpPart = await sharp(photo).median(3).ensureAlpha().composite([{ input: person, blend: 'dest-in' }]).png().toBuffer()
const calm = await sharp(photo).median(9).composite([{ input: sharpPart }]).png().toBuffer()
const small = await sharp(calm).extract({ left: 172, top: 90, width: 760, height: 364 }).resize(WIDE, HIGH, { kernel: 'cubic', fit: 'fill' })
  .gamma(1.15).modulate({ saturation: 1.2, brightness: 1.1 }).png({ palette: true, colours: COLOURS, dither: 0 }).toBuffer()

const enlarge = (image, width, height, scale, file) => image.resize(width * scale, height * scale, { kernel: 'nearest' }).png({ palette: true, colours: COLOURS, dither: 0, effort: 10 }).toFile(path.join(root, file))
await enlarge(sharp(small), WIDE, HIGH, 5, 'public/window-portrait-pixel.png')
await enlarge(sharp(small).extract({ left: 62, top: 0, width: 140, height: HIGH }), 140, HIGH, 6, 'assets/og-portrait.png')
console.log('Pixel portrait written.')
