import { useEffect, type RefObject } from 'react'

const KEY = 'kwanho-scroll'
let returning = typeof performance !== 'undefined' && ['reload', 'back_forward'].includes((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type ?? '')
if (typeof window !== 'undefined') addEventListener('popstate', () => { returning = true })
const read = (): Record<string, number> => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') } catch { return {} } }

/** Browsers only remember how far the page itself was scrolled. This does the same for a window: after Back or a reload it is where it was, and a newly opened page starts at the top. */
export function useKeptScroll(body: RefObject<HTMLElement | null>, path: string) {
  useEffect(() => {
    const node = body.current!, back = returning
    // Not right away: in development React runs every effect twice.
    setTimeout(() => { returning = false })
    if (back) node.scrollTop = read()[path] ?? 0
    else if (!location.hash) node.scrollTop = 0
    // Arrow keys and Page Down should move the text without a click first.
    if (document.activeElement === document.body) node.focus({ preventScroll: true })
    let timer = 0
    const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ ...read(), [path]: Math.round(node.scrollTop) })) } catch {} }
    const scrolled = () => { clearTimeout(timer); timer = window.setTimeout(keep, 120) }
    node.addEventListener('scroll', scrolled, { passive: true })
    return () => { clearTimeout(timer); node.removeEventListener('scroll', scrolled) }
  }, [body, path])
}
