// Draws Kwanho as a pixel character, by hand from the portraits: node scripts/build-avatar.mjs
// Writes public/avatar.png (the character alone) and public/avatar-window.png (beside the train window, for Home).
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const colours = {
  k: '#1b1624', h: '#2e2938', H: '#4b4560', j: '#6d6684', s: '#f6cfae', S: '#e2a682', b: '#f0ab90', m: '#b4554d', M: '#d98276',
  g: '#17141f', G: '#8d93a6', l: '#fdeadb', w: '#ffffff', e: '#33211d', c: '#7168b4', C: '#544c8c', d: '#8f86cf', p: '#332d42', P: '#453d58', u: '#9cc7ae',
}
// The left half; the right half is its mirror image, and the touches after it keep the two from looking stamped.
const half = `
...............kkkkk
............kkkhhhhh
..........kkhhhHhhhh
.........khhhHHhhhhh
........khhhHhhhhhhh
.......khhhHhhhhhhhh
.......khhHhhhhhhhhh
.......khhhhhhhhhhhh
.......khhhhhhhhhhhs
.......khhhhhhhhhhss
.......khhhhhhhhhSss
.......khhhhhshhSsss
.......khhhhSshhssss
.......khhhSssShssss
.......khhsggggggggs
.......khssgllllllgg
.......kkSsgllkkllgs
......kssSsGllkwllGs
......ksSSsGllkkllGs
......kkssssGGGGGGss
.......kksssbbsssssS
.......khkssssssssss
.......khkSsssssssmm
........hkSsssssssss
.........hkSssssssss
..........hkkSssssss
..........hhhkkSSSSS
...........hhhkSssss
.........kkkhhkSSsss
.....kkkkdddkppkSsss
...kkddddcccckpppkSs
..kddcccccccckpPppkk
.kdccccccccccckPpPpu
.kdcccccccccccCkpPpp
kddccCcccccccccCkpPp
kdcccCccccccccccCkPu
kdcccCccccccccccCkPp`.trim().split('\n')
const touches = [[13, 0, 'k'], [14, 0, 'k'], [27, 0, '.'], [23, 0, 'h'], [24, 0, 'k'], [21, 0, 'h'], [22, 0, 'h'], [21, -1, 'k'], [22, -1, 'k'], [23, -1, 'k'], [6, 9, 'k'], [6, 10, 'k'], [33, 11, 'k'], [33, 12, 'k'],
  [20, 8, 'h'], [20, 9, 'h'], [21, 9, 'h'], [21, 10, 'h'], [22, 10, 'h'], [22, 11, 'h'], [22, 12, 'S'], [24, 13, 'h'], [25, 13, 'h'], [25, 12, 'h'], [15, 12, 's'], [28, 12, 'h'], [17, 21, 'm'], [22, 21, 'm'], [24, 17, 'k'], [25, 17, 'w'], [18, 23, 'S'], [19, 23, 'S'], [20, 23, 'S']]
half.forEach((row, y) => { if (row.length !== 20) throw new Error(`Row ${y} has ${row.length} pixels.`) })
const bust = ['.'.repeat(40), ...half.map((row) => row + [...row].reverse().join(''))].map((row) => [...row])
for (const [x, y, letter] of touches) bust[y + 1][x] = letter
const wide = 40

const rgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
class Picture {
  constructor(width, height) { this.width = width; this.height = height; this.data = Buffer.alloc(width * height * 4) }
  set(x, y, hex) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.data.set([...rgb(hex), 255], (y * this.width + x) * 4) }
  box(x, y, width, height, hex) { for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) this.set(x + i, y + j, hex) }
  person(left, top) { bust.forEach((row, y) => row.forEach((letter, x) => { if (colours[letter]) this.set(left + x, top + y, colours[letter]) })) }
  save(file, scale) { return sharp(this.data, { raw: { width: this.width, height: this.height, channels: 4 } }).resize(this.width * scale, this.height * scale, { kernel: 'nearest' }).png({ palette: true, effort: 10 }).toFile(path.join(root, 'public', file)) }
}

const alone = new Picture(wide, bust.length)
alone.person(0, 0)
await alone.save('avatar.png', 8)

// The window seat: a sunny forest behind dark frames, and a wooden sill.
let seed = 11
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const W = 96, H = 46, scene = new Picture(W, H), leaves = ['#2f7d4b', '#3f9a55', '#5bb566', '#86cf74', '#bce58c', '#e9f7b0']
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) scene.set(x, y, '#5bb566')
for (let n = 0; n < 420; n++) { const x = random() * W, y = random() * H, light = Math.min(5, Math.max(0, Math.round((1 - y / H) * 3 + random() * 2.6 - .3))), size = 1 + Math.floor(random() * 4); for (let i = 0; i < size; i++) { scene.set(x + i, y, leaves[light]); if (i && i < size - 1) { scene.set(x + i, y - 1, leaves[Math.min(5, light + 1)]); scene.set(x + i, y + 1, leaves[Math.max(0, light - 1)]) } } }
for (const x of [9, 72, 88]) for (let y = 0; y < H; y++) { scene.set(x, y, '#5d4a35'); scene.set(x + 1, y, '#7a6244'); if (random() > .6) scene.set(x - 1, y, leaves[1]) }
scene.box(0, 34, W, 1, '#e0a25c'); scene.box(0, 35, W, 5, '#b8733a'); scene.box(0, 40, W, 6, '#7f4a25')
for (let n = 0; n < 60; n++) scene.box(random() * W, 36 + random() * 9, 3 + random() * 6, 1, random() > .5 ? '#a5642f' : '#8d5429')
for (const x of [22, 80]) { scene.box(x, 0, 6, 35, '#1c2b2b'); scene.box(x, 0, 1, 35, '#3e5553'); scene.box(x + 5, 0, 1, 35, '#0f1a1b') }
scene.box(0, 0, W, 3, '#1c2b2b'); scene.box(0, 3, W, 1, '#0f1a1b')
scene.person(33, H - bust.length)
await scene.save('avatar-window.png', 10)
// The same picture, cropped for the link preview of Home (app/og).
await sharp(path.join(root, 'public/avatar-window.png')).extract({ left: 270, top: 0, width: 520, height: 460 }).resize(1040, 920, { kernel: 'nearest' }).png({ palette: true }).toFile(path.join(root, 'assets/og-portrait.png'))
console.log('Avatar written.')
