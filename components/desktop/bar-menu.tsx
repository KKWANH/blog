'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

/** A button in the taskbar with a panel above it. Escape or a press outside closes the panel. */
export function BarMenu({ label, trigger, className = '', children }: { label: string; trigger: ReactNode; className?: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), panel = useId()
  const close = () => { setOpen(false); button.current?.focus() }

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => { if (!box.current?.contains(event.target as Node)) setOpen(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); button.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', outside); document.removeEventListener('keydown', escape) }
  }, [open])

  return (
    <div className={`bar-menu ${className}`} ref={box}>
      <button ref={button} type="button" aria-expanded={open} aria-controls={panel} aria-label={label} title={label} onClick={() => setOpen(!open)}>{trigger}</button>
      <div id={panel} className="bar-panel" hidden={!open}>{open ? children(close) : null}</div>
    </div>
  )
}
