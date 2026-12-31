'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { DesktopIcon, type DesktopIconName } from '@/components/desktop/icons'
import { useWindowDrag } from '@/components/desktop/use-window-drag'

/** Every page opens as a window on the same desktop as Home. Closing it goes back to the desktop. */
export function PageWindow({ title, icon, className = '', footer = true, children }: { title: string; icon?: DesktopIconName; className?: string; footer?: boolean; children: ReactNode }) {
  const { frame, grab } = useWindowDrag<HTMLDivElement>()
  return (
    <div className="desk-page">
      <SiteHeader />
      <div ref={frame} className={`desk-window page-window ${className}`}>
        <div className="desk-bar" lang="en" onPointerDown={grab}>
          <span aria-hidden="true">{icon ? <DesktopIcon name={icon} /> : null}{title}</span>
          <Link href="/" className="bar-button" data-kind="close" aria-label={`Close ${title} and go to the desktop`}><i aria-hidden="true" /></Link>
        </div>
        {children}
      </div>
      {footer ? <SiteFooter /> : null}
    </div>
  )
}
