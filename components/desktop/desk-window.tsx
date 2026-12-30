'use client'

import { useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'

let front = 1

/** A window on the home desktop. It rolls up into its title bar, and a mouse can drag it by either bar on wide screens. */
export function DeskWindow({ title, status, className = '', children }: { title: string; status: string; className?: string; children: ReactNode }) {
  const [rolled, setRolled] = useState(false)
  const frame = useRef<HTMLElement>(null), offset = useRef({ x: 0, y: 0 }), body = useId()

  function grab(event: PointerEvent<HTMLDivElement>) {
    const node = frame.current, desk = node?.parentElement
    if (!node || !desk || event.button !== 0 || event.pointerType !== 'mouse' || (event.target as Element).closest('button') || !matchMedia('(min-width: 1000px)').matches) return
    event.preventDefault()
    const bar = event.currentTarget, box = node.getBoundingClientRect(), area = desk.getBoundingClientRect(), from = { ...offset.current }
    node.style.zIndex = String(++front)
    bar.setPointerCapture(event.pointerId)
    // The title bar always stays on the desk, so a window can be brought back.
    const move = (next: globalThis.PointerEvent) => {
      const x = Math.min(area.right - 140, Math.max(area.left + 140 - box.width, box.left + next.clientX - event.clientX)) - box.left + from.x
      const y = Math.min(area.bottom - 44, Math.max(area.top, box.top + next.clientY - event.clientY)) - box.top + from.y
      offset.current = { x, y }
      node.style.setProperty('--dx', `${x}px`)
      node.style.setProperty('--dy', `${y}px`)
    }
    const stop = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', stop); bar.removeEventListener('pointercancel', stop) }
    bar.addEventListener('pointermove', move)
    bar.addEventListener('pointerup', stop)
    bar.addEventListener('pointercancel', stop)
  }

  return (
    <section ref={frame} className={`desk-window ${className}`} data-rolled={rolled} aria-label={title}>
      <div className="desk-bar" onPointerDown={grab} onDoubleClick={() => setRolled(!rolled)}>
        <button type="button" className="bar-button" data-kind="roll" aria-expanded={!rolled} aria-controls={body} aria-label={rolled ? `Open the ${title} window` : `Roll up the ${title} window`} onClick={() => setRolled(!rolled)} onDoubleClick={(event) => event.stopPropagation()}><i aria-hidden="true" /></button>
        <span aria-hidden="true">{title}</span>
      </div>
      <div id={body} className="desk-body" hidden={rolled}>{children}</div>
      {rolled ? null : <div className="desk-foot" onPointerDown={grab}>{status}</div>}
    </section>
  )
}
