'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useMotion } from '@/components/motion-provider'
import type { startFireworks } from '@/components/desktop/fireworks'

/** The year being welcomed, from 28 December to 7 January by the visitor's clock; otherwise nothing. */
function seasonYear(now = new Date()) {
  const month = now.getMonth(), day = now.getDate()
  return month === 11 && day >= 28 ? now.getFullYear() + 1 : month === 0 && day <= 7 ? now.getFullYear() : null
}

/** Small numbers, three pixels wide, for the label of the box. */
const small: Record<string, string> = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' }

/** A box of fireworks beside the pet around New Year. A press lights it, more presses add shells, and at midnight on 1 January it goes off by itself. */
export function NewYear() {
  const { enabled } = useMotion()
  const [year, setYear] = useState<number | null>(null), [lit, setLit] = useState(false)
  const box = useRef<HTMLButtonElement>(null), sky = useRef<HTMLDivElement>(null), show = useRef<ReturnType<typeof startFireworks> | null>(null), moving = useRef(enabled)
  useEffect(() => { moving.current = enabled }, [enabled])
  const light = useCallback(() => { if (show.current) show.current.more(); else setLit(true) }, [])

  useEffect(() => {
    let timer = 0
    const look = () => {
      setYear(seasonYear())
      const now = new Date(), midnight = new Date(now.getFullYear() + 1, 0, 1).getTime() - now.getTime()
      if (midnight < 86_400_000) timer = window.setTimeout(() => { look(); if (!document.hidden) light() }, midnight + 200)
    }
    look()
    return () => clearTimeout(timer)
  }, [light])

  useEffect(() => {
    if (!lit || !year) return
    let gone = false
    import('@/components/desktop/fireworks').then(({ startFireworks }) => {
      if (gone || !sky.current) return
      const start = () => { const spot = box.current!.getBoundingClientRect(); return { x: spot.left + spot.width / 2, y: spot.top } }
      show.current = startFireworks(sky.current, String(year), start, !moving.current, () => setLit(false))
      dispatchEvent(new CustomEvent('desk:pet-say', { detail: `Happy ${year}!` }))
    }, () => setLit(false))
    return () => { gone = true; show.current?.stop(); show.current = null }
  }, [lit, year])

  if (!year) return null
  return (
    <>
      <button ref={box} type="button" className="new-year" data-lit={lit} translate="no" aria-label={`Set off the ${year} fireworks`} onClick={light}>
        <svg viewBox="0 0 19 18" width="57" height="54" shapeRendering="crispEdges" aria-hidden="true">
          <path className="new-year-spark" d="M15 0h1v1h1v1h-1v1h-1v-1h-1v-1h1Z" fill="#ffc92e" />
          <path d="M15 3h1v2h-1Z" fill="#6b7280" />
          <path d="M2 3h3v3h-3ZM7 2h3v4h-3Z" fill="#2f6fdb" /><path d="M2 4h3v1h-3ZM7 3h3v1h-3Z" fill="#fff" /><path d="M12 5h5v1h-5Z" fill="#8f1f12" />
          <path d="M0 6h19v12h-19Z" fill="#17191c" /><path d="M1 7h17v10h-17Z" fill="#d9412a" /><path d="M1 7h17v1h-17ZM1 16h17v1h-17Z" fill="#ffc92e" />
          <path fill="#fff" d={String(year).split('').flatMap((digit, place) => Array.from(small[digit], (on, at) => on === '1' ? `M${2 + place * 4 + at % 3} ${10 + Math.floor(at / 3)}h1v1h-1Z` : '')).join('')} />
        </svg>
      </button>
      <span className="sr-only" role="status">{lit ? `Happy New Year ${year}` : ''}</span>
      {createPortal(<div ref={sky} className="new-year-sky" data-lit={lit} aria-hidden="true"><canvas /></div>, document.body)}
    </>
  )
}
