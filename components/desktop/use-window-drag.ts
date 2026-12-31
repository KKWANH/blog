import { useCallback, useEffect, useRef, type PointerEvent } from 'react'

let front = 1

/**
 * Lets a window be moved by its bars with a mouse, pen or finger. It moves with left/top, not a transform, so sticky and
 * fixed parts inside keep working. Phones show windows edge to edge, so nothing moves there.
 */
export function useWindowDrag<T extends HTMLElement>(onTidy?: () => void) {
  const frame = useRef<T>(null), offset = useRef({ x: 0, y: 0 }), tidyUp = useRef(onTidy)
  useEffect(() => { tidyUp.current = onTidy })

  // "Tidy up the windows" in the start menu puts every window back.
  useEffect(() => {
    const tidy = () => { offset.current = { x: 0, y: 0 }; frame.current?.removeAttribute('style'); tidyUp.current?.() }
    addEventListener('desk:tidy', tidy)
    return () => removeEventListener('desk:tidy', tidy)
  }, [])

  const grab = useCallback((event: PointerEvent<HTMLElement>) => {
    const node = frame.current
    if (!node || event.button !== 0 || (event.target as Element).closest('button, a') || !matchMedia('(min-width: 701px)').matches || node.dataset.full === 'true') return
    event.preventDefault()
    const bar = event.currentTarget, box = node.getBoundingClientRect(), from = { ...offset.current }
    // Part of the title bar always stays on the screen, so a window can be brought back.
    const desk = document.documentElement, floor = Math.max(innerHeight - 90, box.top)
    node.style.zIndex = String(++front)
    bar.setPointerCapture(event.pointerId)
    const move = (next: globalThis.PointerEvent) => {
      const left = Math.min(desk.clientWidth - 120, Math.max(120 - box.width, box.left + next.clientX - event.clientX))
      const top = Math.min(floor, Math.max(Math.min(0, box.top), box.top + next.clientY - event.clientY))
      offset.current = { x: from.x + left - box.left, y: from.y + top - box.top }
      node.style.left = `${offset.current.x}px`
      node.style.top = `${offset.current.y}px`
    }
    const stop = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', stop); bar.removeEventListener('pointercancel', stop) }
    bar.addEventListener('pointermove', move)
    bar.addEventListener('pointerup', stop)
    bar.addEventListener('pointercancel', stop)
  }, [])

  return { frame, grab }
}
