'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarMenu } from '@/components/desktop/bar-menu'
import { currentDisplay, setDisplay, wallpapers } from '@/lib/display'
import buildMeta from '@/contents/build-meta.json'
import { profile } from '@/lib/profile'
import { externalLinks } from '@/lib/projects'

/** The site's own menu, behind the logo. */
export function StartMenu() {
  const home = usePathname() === '/'
  function nextWallpaper() {
    const names = wallpapers.map(([name]) => name as string)
    const { wallpaper } = currentDisplay()
    // From "Time of day", go on after the scene that is showing, so the picture always changes.
    const shown = wallpaper === 'auto' ? document.documentElement.dataset.sky ?? 'day' : wallpaper
    setDisplay('wallpaper', names[(names.indexOf(shown) + 1) % names.length])
  }
  return (
    <BarMenu label="kwanho.dev menu" className="start-menu" trigger={<><img src="/icon.svg" alt="" width="22" height="22" /><span className="wordmark-name" translate="no">kwanho<span className="wordmark-domain">.dev</span></span></>}>
      {(close) => (
        <>
          <Link href="/" onClick={close}>Desktop</Link>
          <Link prefetch={false} href="/card" onClick={close}>Business card</Link>
          <hr />
          <a href={`mailto:${profile.contact}`}>{profile.contact}</a>
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
          <a href={externalLinks.instagram}>Instagram</a>
          <hr />
          <button type="button" onClick={nextWallpaper}>Next wallpaper</button>
          <button type="button" onClick={() => { setDisplay('look', currentDisplay().look === 'retro' ? 'light' : 'retro'); close() }}>Switch between Light and Retro</button>
          {home ? <button type="button" onClick={() => { dispatchEvent(new Event('desk:tidy')); close() }}>Tidy up the windows</button> : null}
          <hr />
          <a href="/admin">Owner tools</a>
          <p>Updated <time dateTime={buildMeta.timestamp}>{buildMeta.lastUpdatedTime}</time></p>
        </>
      )}
    </BarMenu>
  )
}
