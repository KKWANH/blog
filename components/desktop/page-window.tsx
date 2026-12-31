'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, type ReactNode } from 'react'
import { SiteHeader } from '@/components/site-header'
import { DesktopIcon, type DesktopIconName } from '@/components/desktop/icons'
import { useDisplay } from '@/components/desktop/use-display'
import { useKeptScroll } from '@/components/desktop/use-kept-scroll'
import { useWindowDrag } from '@/components/desktop/use-window-drag'
import { setDisplay } from '@/lib/display'

/**
 * Every page opens as a window on the same desktop as Home. Its content scrolls inside, so the bars stay in place. Full
 * size is remembered for all pages; closing goes back to the desktop.
 */
export function PageWindow({ title, icon, className = '', children }: { title: string; icon?: DesktopIconName; className?: string; children: ReactNode }) {
  const { frame, grab } = useWindowDrag<HTMLDivElement>(), body = useRef<HTMLDivElement>(null)
  const full = useDisplay().window === 'full', fill = () => setDisplay('window', full ? 'normal' : 'full')
  useKeptScroll(body, usePathname())
  return (
    <div className="desk-page">
      <SiteHeader />
      <div ref={frame} className={`desk-window page-window ${className}`} data-full={full}>
        <div className="desk-bar" lang="en" onPointerDown={grab} onDoubleClick={fill}>
          <span aria-hidden="true">{icon ? <DesktopIcon name={icon} /> : null}{title}</span>
          <div className="bar-buttons" onDoubleClick={(event) => event.stopPropagation()}>
            <button type="button" className="bar-button" data-kind="full" aria-pressed={full} aria-label={`Full size ${title} window`} onClick={fill}><i aria-hidden="true" /></button>
            <Link href="/" className="bar-button" data-kind="close" aria-label={`Close ${title} and go to the desktop`}><i aria-hidden="true" /></Link>
          </div>
        </div>
        <div ref={body} className="window-body" tabIndex={-1}>{children}</div>
      </div>
    </div>
  )
}
