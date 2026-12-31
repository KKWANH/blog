'use client'

import { useRef, type ReactNode } from 'react'
import { useKeptScroll } from '@/components/desktop/use-kept-scroll'

/** The home desktop. It scrolls itself when the windows need more room than the screen has. */
export function Desk({ children }: { children: ReactNode }) {
  const desk = useRef<HTMLElement>(null)
  useKeptScroll(desk, '/')
  return <main id="main-content" ref={desk} className="desk" tabIndex={-1}>{children}</main>
}
