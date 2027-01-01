'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowUpRight, Bot, CalendarDays, Footprints, LayoutDashboard, LockKeyhole, LogOut, MapPin, PenLine, RefreshCw, Wrench } from 'lucide-react'

type SessionStatus = { configured: boolean; authenticated: boolean; setupAvailable: boolean; csrf?: string; expires?: number; analyticsEnabled?: boolean; release?: string; error?: string }
type Owner = { csrf: string; expires?: number; collecting: boolean; release: string; updated: string; signedOut: () => void }
const OwnerContext = createContext<Owner>({ csrf: '', collecting: false, release: '', updated: '', signedOut: () => {} })
export const useOwner = () => useContext(OwnerContext)

const pages = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/visits', label: 'Visits', icon: Footprints },
  { href: '/admin/totals', label: 'Daily totals', icon: CalendarDays },
  { href: '/admin/ai', label: 'AI usage', icon: Bot },
]
const editors = [
  { href: '/notes/write', label: 'Write', icon: PenLine },
  { href: '/about/manage', label: 'Skills', icon: Wrench },
  { href: '/travel/manage', label: 'Travel records', icon: MapPin },
]

/** The owner's pages: one sign-in for all of them, and the same side list as Notes and About. */
export function AdminFrame({ release, updated, children }: { release: string; updated: string; children: ReactNode }) {
  const path = usePathname(), setup = path === '/admin/setup'
  const [session, setSession] = useState<SessionStatus | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), [menu, setMenu] = useState(false)
  const status = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/session', { cache: 'no-store' }), data = await response.json()
      setSession(data)
      if (!response.ok) setError(data.error ?? 'Admin access is unavailable.')
    } catch { setError('Admin access is unavailable.'); setSession((old) => old?.authenticated ? old : { configured: false, authenticated: false, setupAvailable: false }) }
  }, [])
  useEffect(() => {
    if (setup) return
    void status()
    const seen = () => { if (!document.hidden) void status() }
    // A page brought back with the Back button may belong to a session that has ended.
    const back = (event: PageTransitionEvent) => { if (event.persisted) { setSession(null); void status() } }
    document.addEventListener('visibilitychange', seen); addEventListener('pageshow', back)
    return () => { document.removeEventListener('visibilitychange', seen); removeEventListener('pageshow', back) }
  }, [status, setup])
  useEffect(() => {
    // These pages have stricter security headers (proxy.ts), and headers stay until a page is loaded anew. The map and the editors need the ordinary ones.
    const leave = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.origin !== location.origin || /^\/admin(\/|$)/.test(link.pathname)) return
      event.preventDefault(); location.assign(link.href)
    }
    document.addEventListener('click', leave, true)
    return () => document.removeEventListener('click', leave, true)
  }, [])
  const signedIn = session?.authenticated === true, expires = session?.expires
  useEffect(() => {
    if (!signedIn || !expires) return
    const timer = setTimeout(() => void status(), Math.min(2_000_000_000, Math.max(0, expires - Date.now())))
    return () => clearTimeout(timer)
  }, [signedIn, expires, status])
  useEffect(() => {
    if (!signedIn) return
    document.cookie = 'kwanho-admin-device=1; path=/; max-age=31536000; SameSite=Lax;'
    try { localStorage.setItem('kwanho-admin-device', '1') } catch {}
  }, [signedIn])
  const owner = useMemo<Owner>(() => ({ csrf: session?.csrf ?? '', expires, collecting: session?.analyticsEnabled === true, release, updated, signedOut: () => void status() }), [session?.csrf, session?.analyticsEnabled, expires, release, updated, status])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return
    const form = event.currentTarget, password = String(new FormData(form).get('password') ?? '')
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/admin/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }), credentials: 'same-origin' }), data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Sign-in did not succeed.')
      await status()
    } catch (cause) { form.reset(); setError(cause instanceof Error ? cause.message : 'Sign-in did not succeed.') }
    finally { setBusy(false) }
  }
  async function signOut() {
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/admin/session', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'x-admin-csrf': session?.csrf ?? '' }, body: '{}', credentials: 'same-origin' })
      if (!response.ok) throw new Error('Sign-out could not be confirmed. Try again.')
      await status()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Sign-out could not be confirmed.') }
    finally { setBusy(false) }
  }

  if (setup) return <main id="main-content" className="owner owner-alone">{children}</main>
  if (!session) return <main id="main-content" className="owner owner-alone"><p role="status">Checking admin access…</p></main>
  if (!signedIn) return (
    <main id="main-content" className="owner owner-alone">
      <section className="admin-login" aria-labelledby="admin-login-title">
        <LockKeyhole aria-hidden="true" /><h1 id="admin-login-title">Owner sign-in</h1>
        <p>Visits, drafts and AI limits. Everything else on the site is open to read.</p>
        {session.configured ? <form onSubmit={signIn}><label htmlFor="admin-password">Password</label><input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={256} required disabled={busy} /><button type="submit" className="action-button action-primary" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button></form> : <p>Admin access needs a password and private storage configuration.</p>}
        {session.setupAvailable ? <a href="/admin/setup" className="action-button">Set up on this computer <ArrowUpRight aria-hidden="true" /></a> : null}
        {error ? <p role="alert" className="admin-error">{error}</p> : null}
      </section>
    </main>
  )

  const rows = (list: typeof pages) => <ul>{list.map(({ href, label, icon: Icon }) => <li key={href}><div className="tree-row" data-current={path === href}><Link prefetch={false} href={href} aria-current={path === href ? 'page' : undefined} onClick={() => setMenu(false)}><Icon aria-hidden="true" /><span>{label}</span></Link></div></li>)}</ul>
  return (
    <OwnerContext.Provider value={owner}>
      <div className="notes-frame owner-frame">
        <div className="notes-side" data-open={menu}>
          <button type="button" className="notes-menu" aria-expanded={menu} aria-controls="owner-pages" onClick={() => setMenu(!menu)}>{menu ? 'Close the list' : 'Owner pages'}</button>
          <div id="owner-pages">
            <nav aria-label="Owner">{rows(pages)}<h2>Edit</h2>{rows(editors)}</nav>
            <button type="button" className="owner-out" disabled={busy} onClick={() => void signOut()}><LogOut aria-hidden="true" />Sign out</button>
          </div>
        </div>
        <main id="main-content" className="owner">
          {release && session.release && session.release !== release ? <p className="owner-newer" role="status">A newer version of this page is live.<button type="button" className="action-button" onClick={() => location.reload()}><RefreshCw aria-hidden="true" />Load it</button></p> : null}
          {error ? <p role="alert" className="admin-error">{error}</p> : null}
          {children}
        </main>
      </div>
    </OwnerContext.Provider>
  )
}
