// Turns the CC0 pet drawings in assets/pets into one small sprite sheet per pet: a row per action, facing right,
// standing on the last pixel row. Writes public/pets/*.png and components/desktop/pets.json. See assets/pets/README.md.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), source = path.join(root, 'assets/pets')
const hex = (r, g, b) => `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`

/** An image as grids of colours (null is transparent), one per frame. The first pixel tells the background of a GIF. */
async function read(file, shrink = 1) {
  const image = sharp(path.join(source, file), { animated: true }).ensureAlpha(), meta = await image.metadata(), data = await image.raw().toBuffer()
  const width = meta.width, height = meta.pageHeight ?? meta.height, ground = file.endsWith('.gif') ? hex(...data.subarray(0, 3)) : null
  return Array.from({ length: meta.pages ?? 1 }, (_, page) => Array.from({ length: Math.floor(height / shrink) }, (_, y) => Array.from({ length: Math.floor(width / shrink) }, (_, x) => {
    const at = ((page * height + y * shrink) * width + x * shrink) * 4, colour = hex(data[at], data[at + 1], data[at + 2])
    return data[at + 3] < 128 || colour === ground ? null : colour
  })))
}
const cut = (grid, x, y, width, height) => grid.slice(y, y + height).map((row) => row.slice(x, x + width))
const strip = (grid, width) => Array.from({ length: Math.floor(grid[0].length / width) }, (_, index) => cut(grid, index * width, 0, width, grid.length))
const paint = (grid, colours) => grid.map((row) => row.map((colour) => colour && (colours[colour] ?? colour)))
/** Lying down: the same animal without its legs. */
const lie = (grid, legs) => { const last = grid.findLastIndex((row) => row.some(Boolean)); return grid.slice(0, last + 1 - legs) }
/** Splits a band of a sheet at its empty columns. */
function split(grid) {
  const used = grid[0].map((_, x) => grid.some((row) => row[x])), found = []
  used.forEach((full, x) => { if (full && !used[x - 1]) found.push([x, x]); if (full) found.at(-1)[1] = x })
  return found.map(([from, to]) => cut(grid, from, 0, to - from + 1, grid.length))
}

const [poses] = await read('cat-poses.gif'), [stand, look, , sit, crouch] = split(cut(poses, 0, 0, poses[0].length, 16))
const cat = { sit: [sit, sit, sit, sit], look: [stand, look], walk: await read('cat-walk.gif', 2), run: await read('cat-run.gif', 2), ready: [crouch], sleep: [lie(stand, 4)] }
const [husky] = await read('husky.png', 3), huskyRow = (row, count) => strip(cut(husky, 0, Math.round(row * 116 / 6), 30 * count, 19), 30)
const [foxIdle] = await read('fox-idle.png'), [foxRun] = await read('fox-run.png')
const puppySit = await read('puppy-sit-look.gif')
if (process.argv.includes('--colours')) for (const [name, grid] of Object.entries({ stand, husky, foxIdle, puppy: puppySit[0] })) { const count = {}; grid.flat().forEach((colour) => { if (colour) count[colour] = (count[colour] ?? 0) + 1 }); console.log(name, count) }

const every = (frames, colours) => Object.fromEntries(Object.entries(frames).map(([name, list]) => [name, list.map((grid) => paint(grid, colours))]))
const coat = JSON.parse(fs.readFileSync(path.join(source, 'coats.json'), 'utf8'))
const pets = {
  cat: every(cat, coat.orange), shadow: every(cat, coat.black), grey: every(cat, coat.grey),
  husky: { sit: huskyRow(3, 4), look: huskyRow(5, 4), talk: huskyRow(0, 4), walk: huskyRow(1, 6), run: huskyRow(2, 5), sleep: [lie(huskyRow(1, 1)[0], 4)] },
  puppy: { sit: puppySit, talk: await read('puppy-sit-bark.gif'), walk: await read('puppy-walk.gif'), sleep: [lie((await read('puppy-walk.gif'))[0], 3)] },
  fox: { sit: strip(foxIdle, 17), run: strip(foxRun, 19), sleep: [lie(strip(foxIdle, 17)[0], 3)] },
}
// Asleep: the eye takes the colour of the coat.
for (const name of ['cat', 'shadow', 'grey']) { const eye = coat[{ cat: 'orange', shadow: 'black', grey: 'grey' }[name]]; pets[name].sleep = pets[name].sleep.map((grid) => paint(grid, { [eye['#5fa030']]: eye['#1c1c1c'] })) }
pets.husky.sleep = pets.husky.sleep.map((grid) => paint(grid, { '#1b15fe': '#555555' }))
// The robot is drawn here: a tin head with a screen for a face, on two small feet. It faces right.
const tin = { o: '#2b3038', m: '#c3cad4', d: '#8b95a5', w: '#eef1f5', s: '#17324a', e: '#6fe3ff', r: '#d9412a', y: '#ffc92e' }
const robot = ({ eyes = 'open', feet = [0, 0], lamp = 'r', arm = 0 } = {}) => {
  const rows = [
    `.......${lamp}........`, '.......o........', '..oooooooooooo..', '.owmmmmmmmmmmdo.', '.ommssssssssmdo.', '.omssssssssssdo.', '.omssssssssssdo.', '.ommssssssssmdo.', '.odddddddddddoo.', '..oooooooooooo..',
    '...owmmmmmmdo...', '...ommrymmmdo...', '...odddddddoo...', '....oo....oo....', '....oo....oo....', '....ooo...ooo...',
  ].map((row) => row.split(''))
  const eye = { open: ['ee', 'ee'], shut: ['..', 'ee'], talk: ['ee', '..'] }[eyes]
  for (const x of [6, 9]) eye.forEach((line, y) => line.split('').forEach((one, at) => { if (one === 'e') rows[5 + y][x + at] = 'e' }))
  rows[11][2] = rows[11 + arm][1] = rows[11][12] = rows[11 - arm][13] = 'o'
  // A raised foot leaves the floor by one pixel.
  feet.forEach((high, side) => { if (high) { const from = side ? 10 : 4; for (let x = from; x < from + 3; x++) { rows[14][x] = rows[15][x]; rows[15][x] = '.' } } })
  return rows.map((row) => row.map((one) => tin[one] ?? null))
}
const steps = [robot({ feet: [1, 0] }), robot(), robot({ feet: [0, 1], arm: -1 }), robot()]
pets.robot = {
  sit: [robot(), robot(), robot(), robot({ lamp: 'y' })], look: [robot(), robot({ eyes: 'shut' })], talk: [robot({ eyes: 'talk', lamp: 'y' }), robot()],
  walk: steps, run: steps, sleep: [robot({ eyes: 'shut', lamp: 'd' })],
}
const facesRight = new Set(process.env.PETS_RIGHT?.split(',') ?? ['fox', 'robot'])

fs.mkdirSync(path.join(root, 'public/pets'), { recursive: true })
const index = {}
for (const [name, acts] of Object.entries(pets)) {
  // Trim every action to its own drawn area, so that frames keep their bobbing and all of them stand on the last row.
  const rows = Object.entries(acts).map(([act, frames]) => {
    const seen = frames.flatMap((grid) => grid.flatMap((row, y) => row.flatMap((colour, x) => colour ? [[x, y]] : [])))
    const left = Math.min(...seen.map(([x]) => x)), right = Math.max(...seen.map(([x]) => x)), top = Math.min(...seen.map(([, y]) => y)), bottom = Math.max(...seen.map(([, y]) => y))
    return { act, left, top, width: right - left + 1, height: bottom - top + 1, frames }
  })
  const width = Math.max(...rows.map((row) => row.width)), height = Math.max(...rows.map((row) => row.height)), columns = Math.max(...rows.map((row) => row.frames.length))
  const pixels = Buffer.alloc(width * columns * height * rows.length * 4)
  rows.forEach((row, line) => row.frames.forEach((grid, column) => {
    for (let y = 0; y < row.height; y++) for (let x = 0; x < row.width; x++) {
      const colour = grid[row.top + y]?.[row.left + x]
      if (!colour) continue
      const shift = Math.floor((width - row.width) / 2), across = facesRight.has(name) ? shift + x : width - 1 - shift - x
      const at = ((line * height + height - row.height + y) * width * columns + column * width + across) * 4
      pixels.set([...[1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16)), 255], at)
    }
  }))
  await sharp(pixels, { raw: { width: width * columns, height: height * rows.length, channels: 4 } }).png({ palette: true, effort: 10 }).toFile(path.join(root, 'public/pets', `${name}.png`))
  index[name] = { width, height, columns, acts: Object.fromEntries(rows.map((row, line) => [row.act, [line, row.frames.length]])) }
}
fs.writeFileSync(path.join(root, 'components/desktop/pets.json'), `${JSON.stringify(index)}\n`)
console.log(Object.entries(index).map(([name, { width, height }]) => `${name} ${width}x${height}`).join(', '))
