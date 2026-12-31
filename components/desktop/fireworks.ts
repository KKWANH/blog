/** Pixel fireworks on one canvas over the desktop. The last shell opens into the year. Loaded only when somebody lights the box. */
type Dot = { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string; goal?: { x: number; y: number }; size: number }
type Shell = { at: number; from: Point; to: Point; color: string; year?: boolean; done?: boolean }
type Point = { x: number; y: number }

const colors = ['#ffc92e', '#ff5d5d', '#4fd1ff', '#7ee787', '#ff9bd2', '#ffffff']
const digits: Record<string, string> = {
  0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110',
  4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '01110100001000011110100011000101110', 7: '11111000010001000100010000100001000',
  8: '01110100011000101110100011000101110', 9: '01110100011000101111000010000101110',
}
const RISE = .85, HOLD = 4.2
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
const between = (low: number, high: number) => low + Math.random() * (high - low)

/** Starts a show and gives back a way to add a shell and to stop. `still` shows only the year, for visitors without motion. */
export function startFireworks(holder: HTMLElement, year: string, start: () => Point, still: boolean, ended: () => void) {
  const canvas = holder.querySelector('canvas')!, pen = canvas.getContext('2d')!
  const pixel = innerWidth < 700 ? 3 : 4
  let width = 0, height = 0, clock = 0, last = performance.now(), tick = 0, timer = 0
  const shells: Shell[] = [], dots: Dot[] = []
  const size = () => { width = canvas.width = Math.ceil(innerWidth / pixel); height = canvas.height = Math.ceil(innerHeight / pixel) }
  size()
  addEventListener('resize', size)

  const origin = () => { const { x, y } = start(); return { x: x / pixel, y: y / pixel } }
  const launch = (at: number, year = false) => shells.push({ at, from: origin(), to: year ? { x: width / 2, y: height * .36 } : { x: between(.12, .88) * width, y: between(.12, .5) * height }, color: any(colors), year })

  /** Every lit cell of the year as a few points, so that big screens get full letters. */
  function yearPoints() {
    const cells = year.length * 6 - 1, cell = Math.max(2, Math.floor(width * (innerWidth < 700 ? .86 : .6) / cells)), points: Array<Point & { color: string }> = []
    const left = Math.round((width - cells * cell) / 2), top = Math.round(height * .36 - 3.5 * cell), step = cell > 4 ? 3 : 2
    year.split('').forEach((digit, place) => Array.from(digits[digit]).forEach((lit, index) => {
      if (lit !== '1') return
      for (let x = 0; x + 1 < cell; x += step) for (let y = 0; y + 1 < cell; y += step) points.push({ x: left + (place * 6 + index % 5) * cell + x, y: top + Math.floor(index / 5) * cell + y, color: colors[place % 4] })
    }))
    return { points, size: cell > 4 ? 2 : 1 }
  }

  function burst({ to, color, year: last }: Shell) {
    if (last) {
      const { points, size } = yearPoints()
      for (const { x, y, color } of points) dots.push({ x: to.x, y: to.y, vx: between(-5, 5), vy: between(-4, 2), age: 0, life: HOLD + between(0, 1.1), color, goal: { x, y }, size })
      return
    }
    const count = width > 220 ? 120 : 72, speed = between(48, 78) * Math.min(1, width / 220 + .3), second = any(colors), ring = Math.random() < .4
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2, power = speed * (ring ? (i % 2 ? 1 : .55) : Math.sqrt(Math.random()))
      dots.push({ x: to.x, y: to.y, vx: Math.cos(angle) * power, vy: Math.sin(angle) * power, age: 0, life: between(1.1, 1.9), color: i % 2 ? color : second, size: width > 220 && i % 3 === 0 ? 2 : 1 })
    }
  }

  function dot(x: number, y: number, size: number, color: string, alpha = 1) { pen.globalAlpha = alpha; pen.fillStyle = color; pen.fillRect(Math.round(x), Math.round(y), size, size) }

  function frame(now: number) {
    const seconds = Math.min(.04, (now - last) / 1000); last = now; clock += seconds
    pen.clearRect(0, 0, width, height)
    for (const shell of shells) {
      const part = (clock - shell.at) / RISE
      if (part < 0 || shell.done) continue
      if (part >= 1) { shell.done = true; burst(shell); continue }
      for (let i = 0; i < 7; i++) {
        const step = Math.max(0, part - i * .03), rise = 1 - (1 - step) ** 2
        dot(shell.from.x + (shell.to.x - shell.from.x) * step, shell.from.y + (shell.to.y - shell.from.y) * rise, i ? 1 : 2, i ? '#ffc92e' : '#fff', 1 - i / 8)
      }
    }
    for (let i = dots.length - 1; i >= 0; i--) {
      const one = dots[i], falling = !one.goal || one.age > HOLD - 1
      one.age += seconds
      if (one.age > one.life) { dots.splice(i, 1); continue }
      if (one.goal && !falling) {
        const pull = 1 - Math.exp(-seconds * 7)
        one.x += (one.goal.x - one.x) * pull; one.y += (one.goal.y - one.y) * pull
      } else {
        const drag = Math.exp(-seconds * 1.5)
        one.vx *= drag; one.vy = one.vy * drag + 26 * seconds
        one.x += one.vx * seconds; one.y += one.vy * seconds
      }
      const left = one.goal ? (one.life - one.age) / 1.4 : (one.life - one.age) / one.life * 1.6
      // Fades in four steps, like a palette, not smoothly.
      dot(one.goal && !falling && one.age > .9 ? one.goal.x : one.x, one.goal && !falling && one.age > .9 ? one.goal.y : one.y, one.size, one.color, Math.ceil(Math.min(1, left) * 4) / 4)
    }
    if (dots.length || shells.some((shell) => !shell.done)) tick = requestAnimationFrame(frame)
    else ended()
  }

  if (still) {
    const { points, size } = yearPoints()
    points.forEach(({ x, y, color }) => dot(x, y, size, color))
    timer = window.setTimeout(ended, 4000)
  } else {
    [0, .45, .9, 1.25, 1.6].forEach((at) => launch(at))
    launch(2.4, true);
    [3.3, 3.9, 4.6].forEach((at) => launch(at))
    tick = requestAnimationFrame(frame)
  }
  return {
    more: () => { if (!still) launch(clock) },
    stop: () => { cancelAnimationFrame(tick); clearTimeout(timer); removeEventListener('resize', size); pen.clearRect(0, 0, width, height) },
  }
}
