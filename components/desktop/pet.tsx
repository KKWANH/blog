'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotion } from '@/components/motion-provider'
import { pets, toyColours } from '@/components/desktop/pet-sprites'
import { Pixels } from '@/components/desktop/pixels'

type Act = 'sit' | 'walk' | 'sleep' | 'play' | 'talk' | 'happy' | 'held' | 'air' | 'land'
type Ledge = { node: Element; left: number; right: number; top: number }
const HALF = 26, TALL = 45, GRAVITY = 1700
const between = (low: number, high: number) => low + Math.random() * (high - low)
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(low, high), Math.max(low, value))

/**
 * Lives on the window tops and the taskbar. It chooses for itself what to do next: sit, walk, talk, play, sleep, jump to
 * another window or go and see the pointer. It can be petted, carried, thrown and dropped, and it rides along when its
 * window is moved. Frames are only computed while it moves; without motion it just sits.
 */
export default function Pet({ kind }: { kind: string }) {
  const { enabled } = useMotion(), pet = pets[kind] ?? pets.cat
  const frame = useRef<HTMLButtonElement>(null), pat = useRef(() => {})
  const spot = useRef<{ node: Element | null; x: number }>({ node: null, x: 0 })
  const [act, setAct] = useState<Act>('sit'), [say, setSay] = useState(''), [left, setLeft] = useState(false)

  useEffect(() => {
    const node = frame.current!, page = node.closest('.desk-page')!, bar = page.querySelector('.notebook-header')!
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
    const pointer = { x: -1, at: 0 }
    let timer = 0, tick = 0, dragged = false

    const ledges = (): Ledge[] => Array.from(page.querySelectorAll('.desk-window, .notebook-header'), (ledge) => { const box = ledge.getBoundingClientRect(); return { node: ledge, left: box.left, right: box.right, top: box.top } })
    const here = () => { const box = (spot.current.node ?? bar).getBoundingClientRect(); return { left: box.left, width: box.width, top: box.top, x: box.left + spot.current.x } }
    /** On a window it scrolls with the page; on the taskbar, in the air and in the hand it belongs to the screen. */
    function put(x: number, y: number, fixed: boolean) {
      const box = fixed ? { left: 0, top: 0 } : page.getBoundingClientRect()
      node.style.position = fixed ? 'fixed' : 'absolute'
      node.style.transform = `translate(${x - box.left}px, ${y - box.top}px)`
    }
    function stand() {
      if (!spot.current.node?.isConnected) return
      const width = spot.current.node.getBoundingClientRect().width
      spot.current.x = clamp(spot.current.x, HALF, width - HALF)
      const now = here()
      put(now.x, now.top, spot.current.node === bar)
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

    function walk(to: number) {
      const speed = kind === 'dog' ? 78 : kind === 'duck' ? 38 : 54, start = spot.current.x, way = Math.sign(to - start)
      setLeft(way < 0); pose('walk')
      run((seconds) => {
        spot.current.x += way * speed * seconds
        const done = (to - spot.current.x) * way <= 0
        stand()
        if (done) pose('sit', '', between(900, 2600))
        return !done
      })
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
      stand()
      const hard = speed > 1050
      pose('land', hard ? '!' : '', hard ? 700 : 260, () => pose('sit', '', between(700, 1800)))
      if (!enabled) setAct('sit')
    }
    function jump() {
      const from = here()
      const target = pick(ledges().filter((ledge) => ledge.node !== spot.current.node && ledge.top > TALL + 4 && ledge.top <= bar.getBoundingClientRect().top + 1 && from.top - ledge.top < 460 && Math.max(ledge.left - from.x, from.x - ledge.right, 0) < 420))
      if (!target) return pose('talk', '?', 1400)
      const x = clamp(from.x + between(-90, 90), target.left + HALF + 6, target.right - HALF - 6)
      const peak = Math.max(4, Math.min(from.top, target.top) - 34), up = Math.sqrt(2 * GRAVITY * Math.max(20, from.top - peak))
      const time = up / GRAVITY + Math.sqrt(2 * Math.max(20, target.top - peak) / GRAVITY)
      fly(from.x, from.top, (x - from.x) / time, -up, target.node)
    }

    function decide() {
      stop()
      if (!enabled) return pose('sit')
      const now = here()
      // Scrolled out of sight: wait, do not work.
      if (now.top < 0 || now.top > innerHeight) return pose('sit', '', 4000)
      const near = performance.now() - pointer.at < 5000 && Math.abs(pointer.x - now.x) > 70 && pointer.x > now.left && pointer.x < now.left + now.width
      const chance = Math.random()
      if (near && chance < .4) return walk(clamp(pointer.x - now.left, HALF, now.width - HALF))
      if (chance < .5) return walk(clamp(spot.current.x + between(90, 320) * (Math.random() < .5 ? -1 : 1), HALF, now.width - HALF))
      if (chance < .64) return jump()
      if (chance < .76) return pose('play', '', between(3000, 5200))
      if (chance < .86) return pose('talk', pick(pet.says), 1800)
      if (chance < .93) return pose('sleep', 'z z', between(7000, 13_000))
      pose('sit', '', between(1500, 4000))
    }

    pat.current = () => { if (dragged) { dragged = false; return } stop(); clearTimeout(timer); setAct('happy'); setSay('♥'); timer = window.setTimeout(decide, 1700) }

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
    const resting = () => { if (!['held', 'air'].includes(node.dataset.act ?? '')) stand() }
    stand(); node.style.visibility = 'visible'
    pose('sit', '', between(1200, 2500))
    const watch = (event: PointerEvent) => { pointer.x = event.clientX; pointer.at = performance.now() }
    const moved = new MutationObserver(resting), resized = new ResizeObserver(resting)
    page.querySelectorAll('.desk-window').forEach((ledge) => { moved.observe(ledge, { attributes: true, attributeFilter: ['style'] }); resized.observe(ledge) })
    resized.observe(page)
    addEventListener('resize', resting)
    addEventListener('pointermove', watch, { passive: true })
    node.addEventListener('pointerdown', take)
    return () => {
      stop(); moved.disconnect(); resized.disconnect()
      removeEventListener('resize', resting); removeEventListener('pointermove', watch); node.removeEventListener('pointerdown', take)
    }
  }, [enabled, kind, pet])

  const asleep = act === 'sleep', [one, two] = asleep ? [pet.sleep, null] : act === 'walk' || act === 'air' ? pet.walk : pet.sit
  return (
    <button ref={frame} type="button" className="desk-pet" data-act={act} style={{ visibility: 'hidden' }} translate="no" aria-label={`Pet the ${kind === 'shadow' ? 'black cat' : kind}`} onClick={() => pat.current()}>
      <i>
        <svg viewBox="0 0 24 18" shapeRendering="crispEdges" aria-hidden="true">
          <g transform={left ? 'translate(24 0) scale(-1 1)' : undefined}>
            <g className={two ? 'pet-one' : undefined}><Pixels rows={one} colours={pet.colours} closed={asleep || act === 'happy'} /></g>
            {two ? <g className="pet-two"><Pixels rows={two} colours={pet.colours} closed={act === 'happy'} /></g> : null}
            {act === 'play' ? <g className="pet-toy"><Pixels rows={pet.toy} colours={toyColours} x={23} y={12} /></g> : null}
          </g>
        </svg>
      </i>
      {say ? <b aria-hidden="true">{say}</b> : null}
    </button>
  )
}
