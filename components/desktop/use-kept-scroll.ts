import { useEffect, type RefObject } from 'react'

const KEY = 'kwanho-scroll'
let returning = typeof performance !== 'undefined' && ['reload', 'back_forward'].includes((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type ?? '')
const toHeading = () => { try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView() } catch {} }
let current = '', known: unknown = null
// The capture phase comes before the router's own listener, which may already draw the page.
if (typeof window !== 'undefined') addEventListener('popstate', () => {
  // A plain link to a heading on the same page also fires popstate. Only another page counts as going back.
  returning = location.pathname !== current
  // Such a link leaves an entry the router does not know, and Back to it would change the address but not the page.
  if (!returning && !history.state && known) history.replaceState(known, '', location.href)
  if (!returning) toHeading()
}, true)
const read = (): Record<string, number> => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') } catch { return {} } }

/** Browsers only remember how far the page itself was scrolled. This does the same for a window: after Back or a reload it is where it was, and a newly opened page starts at the top. */
export function useKeptScroll(body: RefObject<HTMLElement | null>, path: string) {
  useEffect(() => {
    const node = body.current!, back = returning
    current = path
    known = history.state
    // Not right away: in development React runs every effect twice.
    setTimeout(() => { returning = false })
    if (back) node.scrollTop = read()[path] ?? 0
    else if (location.hash) toHeading()
    else node.scrollTop = 0
    // Arrow keys and Page Down should move the text without a click first, also after a link in the taskbar.
    if (!node.contains(document.activeElement)) node.focus({ preventScroll: true })
    let timer = 0, top = node.scrollTop
    const keep = () => { timer = 0; try { sessionStorage.setItem(KEY, JSON.stringify({ ...read(), [path]: Math.round(top) })) } catch {} }
    const scrolled = () => { clearTimeout(timer); top = node.scrollTop; timer = window.setTimeout(keep, 120) }
    node.addEventListener('scroll', scrolled, { passive: true })
    return () => { if (timer) { clearTimeout(timer); keep() } node.removeEventListener('scroll', scrolled) }
  }, [body, path])
}
