'use client'

import { useId, useState, type ReactNode } from 'react'
import { useWindowDrag } from '@/components/desktop/use-window-drag'

/** A window on the home desktop. It moves by either bar and rolls up into its title bar. */
export function DeskWindow({ title, status, className = '', children }: { title: string; status: string; className?: string; children: ReactNode }) {
  const [rolled, setRolled] = useState(false), [full, setFull] = useState(false), body = useId()
  const { frame, grab } = useWindowDrag<HTMLElement>(() => { setRolled(false); setFull(false) })
  const fill = () => { setRolled(false); setFull(!full) }

  return (
    <section ref={frame} className={`desk-window ${className}`} data-rolled={rolled} data-full={full} aria-label={title}>
      <div className="desk-bar" onPointerDown={grab} onDoubleClick={fill}>
        <span aria-hidden="true">{title}</span>
        <div className="bar-buttons" onDoubleClick={(event) => event.stopPropagation()}>
          <button type="button" className="bar-button" data-kind="roll" aria-expanded={!rolled} aria-controls={body} aria-label={rolled ? `Open the ${title} window` : `Roll up the ${title} window`} onClick={() => { setFull(false); setRolled(!rolled) }}><i aria-hidden="true" /></button>
          <button type="button" className="bar-button" data-kind="full" aria-pressed={full} aria-label={`Full size ${title} window`} onClick={fill}><i aria-hidden="true" /></button>
        </div>
      </div>
      <div id={body} className="desk-body" hidden={rolled}>{children}</div>
      {rolled ? null : <div className="desk-foot" onPointerDown={grab}>{status}</div>}
    </section>
  )
}
