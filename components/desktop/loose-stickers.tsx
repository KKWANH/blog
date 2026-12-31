'use client'

import { useEffect, useRef, type PointerEvent } from 'react'
import { Sticker, type StickerName } from '@/components/desktop/sticker'

const STORE = 'kwanho-sticker-places'
const names: StickerName[] = ['wafer', 'cpp', 'fries']
type Places = Partial<Record<string, [number, number]>>
const read = (): Places => { try { return JSON.parse(localStorage.getItem(STORE) ?? '{}') ?? {} } catch { return {} } }

/** Three stickers on the desk that can be peeled off and stuck anywhere. The place is remembered; "Tidy up" puts them back. */
export function LooseStickers() {
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // A place saved on a bigger screen could be off this one: then the sticker keeps its own spot.
    const put = () => {
      const saved = read()
      sheet.current?.querySelectorAll<HTMLElement>('[data-name]').forEach((node) => {
        const [x, y] = saved[node.dataset.name!] ?? [0, 0]
        node.style.translate = `${x}px ${y}px`
        const box = node.getBoundingClientRect()
        if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) node.style.translate = ''
      })
    }
    const tidy = () => { try { localStorage.removeItem(STORE) } catch {} put() }
    put()
    addEventListener('desk:tidy', tidy)
    addEventListener('resize', put)
    return () => { removeEventListener('desk:tidy', tidy); removeEventListener('resize', put) }
  }, [])

  function peel(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return
    event.preventDefault()
    const node = event.currentTarget, box = node.getBoundingClientRect()
    const [fromX = 0, fromY = 0] = (node.style.translate || '0 0').split(' ').map(parseFloat)
    let place: [number, number] = [fromX, fromY]
    node.dataset.held = 'true'
    node.setPointerCapture(event.pointerId)
    const move = (next: globalThis.PointerEvent) => {
      const x = Math.min(innerWidth - box.right, Math.max(-box.left, next.clientX - event.clientX))
      const y = Math.min(innerHeight - box.bottom, Math.max(-box.top, next.clientY - event.clientY))
      place = [Math.round(fromX + x), Math.round(fromY + y)]
      node.style.translate = `${place[0]}px ${place[1]}px`
    }
    const stick = () => {
      delete node.dataset.held
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', stick); node.removeEventListener('pointercancel', stick)
      try { localStorage.setItem(STORE, JSON.stringify({ ...read(), [node.dataset.name!]: place })) } catch {}
    }
    node.addEventListener('pointermove', move); node.addEventListener('pointerup', stick); node.addEventListener('pointercancel', stick)
  }

  return <div ref={sheet} className="loose-stickers" aria-hidden="true">{names.map((name) => <span key={name} data-name={name} onPointerDown={peel}><Sticker name={name} /></span>)}</div>
}
