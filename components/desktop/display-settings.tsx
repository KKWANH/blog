'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Monitor } from 'lucide-react'
import { DISPLAY_KEYS } from '@/lib/display'

const looks = [['light', 'Light'], ['retro', 'Retro']] as const
const wallpapers = [['map', 'Travel map'], ['day', 'Leuven, day'], ['night', 'Leuven, night'], ['plain', 'Plain']] as const
type Setting = keyof typeof DISPLAY_KEYS

/** Look and wallpaper. Kept in this browser; lib/display.ts applies them before the first paint. */
export function DisplaySettings() {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState({ look: 'light', wallpaper: 'map' })
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), panel = useId()

  function read() {
    const { look = 'light', wallpaper } = document.documentElement.dataset
    setChosen({ look, wallpaper: wallpaper ?? (look === 'retro' ? 'day' : 'map') })
  }
  function choose(setting: Setting, value: string) {
    document.documentElement.dataset[setting] = value
    try { localStorage.setItem(DISPLAY_KEYS[setting], value) } catch {}
    read()
  }

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); button.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])

  return (
    <div className="display-settings" ref={box}>
      <button ref={button} type="button" aria-expanded={open} aria-controls={panel} aria-label="Display settings" title="Display settings" onClick={() => { read(); setOpen(!open) }}><Monitor aria-hidden="true" /></button>
      <div id={panel} className="display-panel" hidden={!open}>
        <fieldset>
          <legend>Look</legend>
          <div className="display-looks">
            {looks.map(([value, label]) => <label key={value}><input type="radio" name="look" checked={chosen.look === value} onChange={() => choose('look', value)} />{label}</label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Wallpaper</legend>
          <div className="display-wallpapers">
            {wallpapers.map(([value, label]) => <label key={value}><input type="radio" name="wallpaper" checked={chosen.wallpaper === value} onChange={() => choose('wallpaper', value)} /><i data-paper={value} aria-hidden="true" />{label}</label>)}
          </div>
        </fieldset>
      </div>
    </div>
  )
}
