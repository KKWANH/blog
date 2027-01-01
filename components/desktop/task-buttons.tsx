'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { DesktopIcon, type DesktopIconName } from '@/components/desktop/icons'
import { photographyPublished } from '@/lib/photographs'

const items: Array<{ href: string; label: string; icon: DesktopIconName }> = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/notes', label: 'Notes', icon: 'notes' },
  { href: '/about', label: 'About', icon: 'about' },
  { href: '/travel', label: 'Map', icon: 'map' },
  ...(photographyPublished ? [{ href: '/photography', label: 'Photos', icon: 'photos' as const }] : []),
  { href: '/cv', label: 'CV', icon: 'cv' },
]

/** The site's navigation, as the task buttons of the taskbar. */
export function TaskButtons() {
  const path = usePathname()
  return (
    <nav className="tasks" aria-label="Main navigation">
      {[...items, ...(path.startsWith('/admin') ? [{ href: '/admin', label: 'Owner', icon: 'owner' as const }] : [])].map(({ href, label, icon }) => {
        const here = path === href, inside = href !== '/' && path.startsWith(`${href}/`)
        return <Link key={href} prefetch={false} href={href} aria-current={here ? 'page' : inside ? 'location' : undefined}><DesktopIcon name={icon} /><span>{label}</span></Link>
      })}
    </nav>
  )
}
