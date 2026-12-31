'use client'

import { useId, useState, type ReactNode } from 'react'
import { useWindowDrag } from '@/components/desktop/use-window-drag'

/** A window on the home desktop. It moves by either bar and rolls up into its title bar. */
export function DeskWindow({ title, status, className = '', perch, children }: { title: string; status: string; className?: string; perch?: ReactNode; children: ReactNode }) {
  const [rolled, setRolled] = useState(false), body = useId()
  const { frame, grab } = useWindowDrag<HTMLElement>(() => setRolled(false))

  return (
    <section ref={frame} className={`desk-window ${className}`} data-rolled={rolled} aria-label={title}>
      {perch}
      <div className="desk-bar" onPointerDown={grab} onDoubleClick={() => setRolled(!rolled)}>
        <span aria-hidden="true">{title}</span>
        <button type="button" className="bar-button" data-kind="roll" aria-expanded={!rolled} aria-controls={body} aria-label={rolled ? `Open the ${title} window` : `Roll up the ${title} window`} onClick={() => setRolled(!rolled)} onDoubleClick={(event) => event.stopPropagation()}><i aria-hidden="true" /></button>
      </div>
      <div id={body} className="desk-body" hidden={rolled}>{children}</div>
      {rolled ? null : <div className="desk-foot" onPointerDown={grab}>{status}</div>}
    </section>
  )
}
