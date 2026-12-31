// Turns the train portrait into pixel art for Home and its link preview: node scripts/build-pixel-portrait.mjs
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), photo = path.join(root, 'public/train-portrait.webp')
const WIDE = 112, HIGH = 186, COLOURS = 40
// Sharpened at three times the final size first, or thin lines such as the glasses disappear.
const lines = await sharp(photo).extract({ left: 110, top: 40, width: 1180, height: 1960 }).resize(WIDE * 3, HIGH * 3, { kernel: 'lanczos3', fit: 'fill' })
  .sharpen({ sigma: 1.6, m1: 2, m2: 6 }).png().toBuffer()
const small = await sharp(lines).resize(WIDE, HIGH, { kernel: 'mitchell', fit: 'fill' }).modulate({ saturation: 1.1, brightness: 1.35 })
  .png({ palette: true, colours: COLOURS, dither: 0 }).toBuffer()

const enlarge = (image, width, height, file) => image.resize(width * 9, height * 9, { kernel: 'nearest' }).png({ palette: true, colours: COLOURS, dither: 0, effort: 10 }).toFile(path.join(root, file))
await enlarge(sharp(small), WIDE, HIGH, 'public/portrait-pixel.png')
await enlarge(sharp(small).extract({ left: 0, top: 24, width: WIDE, height: 144 }), WIDE, 144, 'assets/og-portrait.png')
console.log('Pixel portrait written.')
