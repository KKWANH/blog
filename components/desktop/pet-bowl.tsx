'use client'

import { useEffect, useState, type MouseEvent } from 'react'
import { useDisplay } from '@/components/desktop/use-display'

/** A bowl on the Profile window. Filled, it calls the pet (pet.tsx), which eats it empty. The robot leaves it alone. */
export function PetBowl() {
  const pet = useDisplay().pet, [full, setFull] = useState(false)
  useEffect(() => {
    const empty = () => setFull(false)
    addEventListener('desk:bowl-empty', empty)
    return () => removeEventListener('desk:bowl-empty', empty)
  }, [])
  // The pet looks for the food on the page, so it is called once the food is there.
  useEffect(() => { if (full) dispatchEvent(new Event('desk:bowl-full')) }, [full])
  if (pet === 'none') return null
  const fill = (event: MouseEvent<HTMLButtonElement>) => { if (!full) event.currentTarget.dataset.left = '4'; if (full) dispatchEvent(new Event('desk:bowl-full')); else setFull(true) }
  return (
    <>
      <button type="button" className="pet-bowl" data-full={full} aria-label="Fill the food bowl" title="Fill the food bowl" onClick={fill}>
        <svg viewBox="0 0 18 11" width="54" height="33" shapeRendering="crispEdges" aria-hidden="true">
          <g className="pet-food">
            <path d="M3 4h12v1h-12Z" fill="#8a4b22" /><path d="M4 3h10v1h-10Z" fill="#a8602c" /><path d="M5 2h8v1h-8Z" fill="#a8602c" /><path d="M7 1h4v1h-4Z" fill="#c67a3c" />
            <path d="M5 3h1v1h-1ZM9 2h1v1h-1ZM12 3h1v1h-1ZM7 4h1v1h-1Z" fill="#e0a468" />
          </g>
          <path d="M1 4h16v1h-16Z" fill="#17191c" /><path d="M1 5h16v2h-1v2h-1v2h-12v-2h-1v-2h-1Z" fill="#17191c" /><path d="M2 5h14v2h-1v2h-1v1h-10v-1h-1v-2h-1Z" fill="#2f6fdb" /><path d="M2 5h14v1h-14Z" fill="#7cb0ff" />
          <path d="M6 7h1v2h-1ZM7 7h4v1h-4ZM11 7h1v2h-1ZM7 8h4v1h-4Z" fill="#fff" />
        </svg>
      </button>
      <span className="sr-only" role="status">{full ? 'The bowl is full' : ''}</span>
    </>
  )
}
