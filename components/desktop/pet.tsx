'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotion } from '@/components/motion-provider'
import { PetPicture, petSheet } from '@/components/desktop/pet-picture'
import { petNames } from '@/lib/display'

type Act = 'sit' | 'look' | 'walk' | 'run' | 'ready' | 'sleep' | 'talk' | 'happy' | 'held' | 'air' | 'land' | 'eat'
type Ledge = { node: Element; left: number; right: number; top: number }
const SCALE = 3, GRAVITY = 1700
/** Milliseconds per frame, and the drawing to use when a pet has none of its own for an action. */
const paces: Partial<Record<Act, number>> = { sit: 240, look: 700, talk: 170, walk: 105, run: 70, happy: 170, air: 140, held: 90, eat: 200 }
const stand: Partial<Record<Act, string[]>> = { walk: ['walk', 'run'], run: ['run', 'walk'], air: ['run', 'walk'], held: ['run', 'walk'], ready: ['ready', 'sit'], land: ['ready', 'sit'], happy: ['talk', 'sit'], talk: ['talk', 'look'], look: ['look', 'sit'], eat: ['ready', 'sit'] }
const says: Record<string, string[]> = { husky: ['woof', 'awoo'], puppy: ['woof', 'arf'], fox: ['yip', 'yip yip'], robot: ['beep', 'boop'] }
/** What it has to say about food. A robot does not eat. */
const yum: Record<string, string> = { husky: 'chomp', puppy: 'chomp', fox: 'chomp' }
const between = (low: number, high: number) => low + Math.random() * (high - low)
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(low, high), Math.max(low, value))

/**
 * Lives on the window tops and the taskbar. It chooses for itself what to do next: sit, look around, walk, dash
 * about, talk, sleep, jump to another window or go and see the pointer. It can be petted, carried, thrown and dropped,
 * and it rides along when its window is moved. Frames are only computed while it moves; without motion it just sits.
 */
export default function Pet({ kind }: { kind: string }) {
  const { enabled } = useMotion(), sheet = petSheet(kind)
  const HALF = sheet.width * SCALE / 2 - 6, TALL = sheet.height * SCALE
  const frame = useRef<HTMLButtonElement>(null), pat = useRef(() => {})
  const spot = useRef<{ node: Element | null; x: number }>({ node: null, x: 0 })
  const [act, setAct] = useState<Act>('sit'), [say, setSay] = useState(''), [left, setLeft] = useState(false)

  useEffect(() => {
    const node = frame.current!, desk = node.closest('.desk')!, page = node.closest('.desk-page')!, bar = page.querySelector('.notebook-header')!
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
    const pointer = { x: -1, at: 0 }
    let timer = 0, tick = 0, dragged = false, hungry = false

    const ledges = (): Ledge[] => Array.from(page.querySelectorAll('.desk-window, .notebook-header'), (ledge) => { const box = ledge.getBoundingClientRect(); return { node: ledge, left: box.left, right: box.right, top: box.top } })
    const here = () => { const box = (spot.current.node ?? bar).getBoundingClientRect(); return { left: box.left, width: box.width, top: box.top, x: box.left + spot.current.x } }
    /** On a window it scrolls with the page; on the taskbar, in the air and in the hand it belongs to the screen. */
    function put(x: number, y: number, fixed: boolean) {
      const box = desk.getBoundingClientRect(), left = fixed ? 0 : box.left, top = fixed ? 0 : box.top - desk.scrollTop
      node.style.position = fixed ? 'fixed' : 'absolute'
      node.style.transform = `translate(${x - left}px, ${y - top}px)`
    }
    function rest() {
      if (!spot.current.node?.isConnected) return
      const width = spot.current.node.getBoundingClientRect().width
      spot.current.x = clamp(spot.current.x, HALF, width - HALF)
      const now = here()
      put(now.x, now.top, spot.current.node === bar)
      // No room for words above its head: they go beside it.
      if (now.top - TALL > 28) delete node.dataset.words; else node.dataset.words = now.x > innerWidth - 170 ? 'left' : 'right'
    }
    function stop() { clearTimeout(timer); cancelAnimationFrame(tick) }
    function pose(next: Act, words = '', time = 0, then = decide) {
      setAct(next); setSay(words)
      if (time && enabled) timer = window.setTimeout(then, time)
    }
    function run(step: (seconds: number) => boolean) {
      let last = performance.now()
      const loop = (now: number) => { const seconds = Math.min(.04, (now - last) / 1000); last = now; if (step(seconds)) tick = requestAnimationFrame(loop) }
      tick = requestAnimationFrame(loop)
    }

    function walk(to: number, fast = false, then?: () => void, dash = 190) {
      const speed = fast ? dash : sheet.acts.walk ? 52 : 90, start = spot.current.x, way = Math.sign(to - start) || 1
      setLeft(way < 0); pose(fast ? 'run' : 'walk')
      run((seconds) => {
        spot.current.x += way * speed * seconds
        const done = (to - spot.current.x) * way <= 0
        rest()
        if (done) { if (then) then(); else pose('sit', '', between(1200, 3400)) }
        return !done
      })
    }
    /** From one end of the window to the other and back. */
    function dash(times: number) {
      const width = here().width
      walk(spot.current.x > width / 2 ? HALF : width - HALF, true, times > 1 ? () => dash(times - 1) : undefined)
    }
    /** Flies with gravity until it meets a ledge from above. A jump aims at one ledge; a fall takes the first. */
    function fly(x: number, y: number, vx: number, vy: number, aim?: Element) {
      setAct('air'); setSay('')
      if (Math.abs(vx) > 20) setLeft(vx < 0)
      run((seconds) => {
        const before = y
        vy += GRAVITY * seconds; x += vx * seconds; y += vy * seconds
        if (x < HALF || x > innerWidth - HALF) { x = clamp(x, HALF, innerWidth - HALF); vx *= -.5 }
        const found = vy > 0 ? ledges().filter((ledge) => (!aim || ledge.node === aim || ledge.node === bar) && before <= ledge.top + 2 && y >= ledge.top && x > ledge.left && x < ledge.right).sort((a, b) => a.top - b.top)[0] : undefined
        if (!found) { put(x, y, true); return true }
        land(found, x, vy)
        return false
      })
    }
    function land(ledge: Ledge, x: number, speed = 0) {
      spot.current = { node: ledge.node, x: x - ledge.left }
      rest()
      const hard = speed > 1050
      pose('land', hard ? '!' : '', hard ? 700 : 260, () => { if (hungry || (kind !== 'robot' && bowl())) dine(); else pose('sit', '', between(700, 1800)) })
      if (!enabled) setAct('sit')
    }
    const bowl = () => page.querySelector<HTMLElement>('.pet-bowl[data-full="true"]')
    /** The bowl is full: across its window at a run, from anywhere else in one leap. A robot only wonders what it is. */
    function dine() {
      const dish = bowl(), ledge = dish?.closest('.desk-window')
      hungry = false
      if (!dish || !ledge || !dish.offsetWidth) return pose('sit', '', 1000)
      if (kind === 'robot') return pose('look', '?', 2600)
      const box = dish.getBoundingClientRect(), edge = ledge.getBoundingClientRect(), from = here()
      const side = from.x < box.left + box.width / 2 && spot.current.node === ledge ? -1 : 1
      const beside = box.left + box.width / 2 + side * (box.width / 2 + HALF - 8)
      if (spot.current.node !== ledge) { hungry = true; return leap({ node: ledge, left: edge.left, right: edge.right, top: edge.top }, clamp(beside + 70, edge.left + HALF, edge.right - HALF), '!') }
      walk(beside - edge.left, true, () => {
        setLeft(side > 0)
        let bites = 0
        const bite = () => {
          if (!bowl()) return pose('sit', '', 900)
          if (bites++ < 4) { dish.dataset.left = String(4 - bites); return pose('eat', bites % 2 ? yum[kind] ?? 'nom' : '', 620, bite) }
          dispatchEvent(new Event('desk:bowl-empty'))
          pose('happy', '♥', 1900)
        }
        bite()
      }, 420)
    }
    function leap(target: Ledge, x: number, words = '') {
      const from = here(), peak = Math.max(4, Math.min(from.top, target.top) - 34), up = Math.sqrt(2 * GRAVITY * Math.max(20, from.top - peak))
      const time = up / GRAVITY + Math.sqrt(2 * Math.max(20, target.top - peak) / GRAVITY)
      setLeft(x < from.x)
      pose('ready', words, 320, () => fly(from.x, from.top, (x - from.x) / time, -up, target.node))
    }
    function jump() {
      const from = here()
      const target = pick(ledges().filter((ledge) => ledge.node !== spot.current.node && ledge.top > TALL + 4 && ledge.top <= bar.getBoundingClientRect().top + 1 && from.top - ledge.top < 460 && Math.max(ledge.left - from.x, from.x - ledge.right, 0) < 420))
      if (!target) return pose('talk', '?', 1400)
      leap(target, clamp(from.x + between(-90, 90), target.left + HALF + 6, target.right - HALF - 6))
    }

    function decide() {
      stop()
      if (!enabled) return pose('sit')
      const now = here()
      // Scrolled out of sight or behind a full window: wait, do not work.
      if (page.querySelector('.desk-window[data-full="true"]') || now.top < 0 || now.top > innerHeight) return pose('sit', '', 4000)
      if (kind !== 'robot' && bowl()) return dine()
      const near = performance.now() - pointer.at < 5000 && Math.abs(pointer.x - now.x) > 70 && pointer.x > now.left && pointer.x < now.left + now.width
      const chance = Math.random()
      const wide = now.width > sheet.width * SCALE * 3
      if (near && wide && chance < .4) return walk(clamp(pointer.x - now.left, HALF, now.width - HALF), true)
      if (chance < .44) return walk(clamp(spot.current.x + between(80, 300) * (Math.random() < .5 ? -1 : 1), HALF, now.width - HALF))
      if (chance < .52 && wide) return dash(pick([2, 3]))
      if (chance < .64) return jump()
      if (chance < .78) return pose('look', '', between(1400, 3600))
      if (chance < .86) return pose('talk', pick(says[kind] ?? ['meow', 'mrrp', 'purr']), 1500)
      if (chance < .93) return pose('sleep', 'z z', between(8000, 16_000))
      pose('sit', '', between(2000, 5000))
    }

    pat.current = () => { if (dragged) { dragged = false; return } stop(); clearTimeout(timer); setAct('happy'); setSay('♥'); timer = window.setTimeout(decide, 1700) }

    /** Something on the desk speaks through the pet, when it is not busy in the air or in the hand. */
    const speak = (event: Event) => {
      if (['held', 'air'].includes(node.dataset.act ?? '')) return
      stop(); setAct(enabled ? 'happy' : 'sit'); setSay((event as CustomEvent<string>).detail)
      timer = window.setTimeout(() => { setSay(''); decide() }, 6000)
    }

    /** Filled just now. In the air or in the hand it has to wait until it lands. */
    const called = () => {
      if (['held', 'air'].includes(node.dataset.act ?? '')) { hungry = true; return }
      stop()
      if (enabled) return dine()
      // Without motion it is simply there, and then the bowl is empty.
      if (kind === 'robot') { setSay('?'); timer = window.setTimeout(() => setSay(''), 2600); return }
      const dish = bowl(), ledge = dish?.closest('.desk-window')
      if (!dish || !ledge) return
      const box = dish.getBoundingClientRect()
      spot.current = { node: ledge, x: box.right + HALF - 8 - ledge.getBoundingClientRect().left }
      rest(); setLeft(true); setSay('♥')
      timer = window.setTimeout(() => { setSay(''); dispatchEvent(new Event('desk:bowl-empty')) }, 2200)
    }

    function take(event: PointerEvent) {
      if (event.button !== 0) return
      dragged = false
      const start = { x: event.clientX, y: event.clientY }
      let last = { x: start.x, y: start.y, at: event.timeStamp }, vx = 0, vy = 0
      node.setPointerCapture(event.pointerId)
      const move = (next: PointerEvent) => {
        if (!dragged && Math.hypot(next.clientX - start.x, next.clientY - start.y) < 5) return
        if (!dragged) { dragged = true; stop(); setAct('held'); setSay('') }
        const seconds = Math.max(.008, (next.timeStamp - last.at) / 1000)
        vx = vx * .5 + (next.clientX - last.x) / seconds * .5; vy = vy * .5 + (next.clientY - last.y) / seconds * .5
        last = { x: next.clientX, y: next.clientY, at: next.timeStamp }
        put(clamp(next.clientX, HALF, innerWidth - HALF), next.clientY + TALL - 8, true)
      }
      const drop = (end: PointerEvent) => {
        node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', drop); node.removeEventListener('pointercancel', drop)
        if (!dragged) return
        const floor = bar.getBoundingClientRect().top, x = clamp(last.x, HALF, innerWidth - HALF), y = Math.min(last.y + TALL - 8, floor - 1)
        if (end.timeStamp - last.at > 90) vx = vy = 0
        if (enabled) return fly(x, y, clamp(vx, -900, 900), clamp(vy, -900, 900))
        const below = ledges().filter((ledge) => ledge.top >= y - 2 && x > ledge.left && x < ledge.right).sort((a, b) => a.top - b.top)[0]
        if (below) land(below, x)
      }
      node.addEventListener('pointermove', move); node.addEventListener('pointerup', drop); node.addEventListener('pointercancel', drop)
    }

    if (!spot.current.node?.isConnected) { const first = page.querySelector('.desk-window') ?? bar; spot.current = { node: first, x: first.getBoundingClientRect().width - 60 } }
    const resting = () => { if (!['held', 'air'].includes(node.dataset.act ?? '')) rest() }
    rest(); node.style.visibility = 'visible'
    pose('sit', '', between(1200, 2500))
    const watch = (event: PointerEvent) => { pointer.x = event.clientX; pointer.at = performance.now() }
    const moved = new MutationObserver(resting), resized = new ResizeObserver(resting)
    page.querySelectorAll('.desk-window').forEach((ledge) => { moved.observe(ledge, { attributes: true, attributeFilter: ['style'] }); resized.observe(ledge) })
    resized.observe(page)
    addEventListener('resize', resting)
    addEventListener('desk:pet-say', speak)
    addEventListener('desk:bowl-full', called)
    addEventListener('pointermove', watch, { passive: true })
    node.addEventListener('pointerdown', take)
    return () => {
      stop(); moved.disconnect(); resized.disconnect()
      removeEventListener('resize', resting); removeEventListener('desk:pet-say', speak); removeEventListener('desk:bowl-full', called); removeEventListener('pointermove', watch); node.removeEventListener('pointerdown', take)
    }
  }, [enabled, kind, sheet, HALF, TALL])

  const picture = (stand[act] ?? [act]).find((name) => sheet.acts[name]) ?? 'sit'
  const name = petNames.find(([value]) => value === kind)?.[1].toLowerCase() ?? 'cat'
  return (
    <button ref={frame} type="button" className="desk-pet" data-act={act} style={{ visibility: 'hidden', width: sheet.width * SCALE, height: TALL, margin: `${-TALL}px 0 0 ${-sheet.width * SCALE / 2}px` }} aria-label={`Pet the ${name}`} onClick={() => pat.current()}>
      <span style={left ? { scale: '-1 1' } : undefined}><PetPicture kind={kind} act={picture} scale={SCALE} pace={enabled ? paces[act] : 0} /></span>
      {say ? <b aria-hidden="true">{say}</b> : null}
    </button>
  )
}
