'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

type Sent = { k: 'view' | 'end' | 'act'; p: string; n: number; s?: number; y?: number; a?: string; host?: string; via?: string }
/** Lives in memory only: it is gone when the page is closed or loaded again, and nothing is stored in the browser. */
const visit = { id: '', page: '', number: 0, seconds: 0, since: 0, scroll: 0, seen: 0, told: '' }
const newId = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
function send(...events: Sent[]) {
  visit.seen = Date.now()
  void fetch('/api/analytics/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: visit.id, events }), credentials: 'same-origin', keepalive: true }).catch(() => {})
}
const time = () => Math.min(14_400, Math.round(visit.seconds + (visit.since ? (performance.now() - visit.since) / 1000 : 0)))
function ending(): Sent[] {
  const s = time(), told = `${visit.number}:${s}:${visit.scroll}`
  if (!visit.page || told === visit.told) return []
  visit.told = told
  return [{ k: 'end', p: visit.page, n: visit.number, s, y: visit.scroll }]
}
const reached = (box: Element) => { visit.scroll = Math.max(visit.scroll, Math.min(100, Math.round((box.scrollTop + box.clientHeight) / Math.max(1, box.scrollHeight) * 100))) }
/** What a press means: a link away, a download, the e-mail address, the cat or the fireworks. */
function meaning(target: EventTarget | null) {
  const node = target instanceof Element ? target.closest('a[href], .desk-pet, .new-year') : null
  if (!node) return null
  if (node.matches('.desk-pet')) return 'pet'
  if (node.matches('.new-year')) return 'fireworks'
  const link = node as HTMLAnchorElement
  if (link.protocol === 'mailto:') return 'email'
  if (!/^https?:$/.test(link.protocol)) return null
  if (link.hostname !== location.hostname) return `out:${link.hostname}`.toLowerCase().slice(0, 80)
  const file = /\/([a-z0-9._-]+\.(?:pdf|vcf))$/i.exec(link.pathname)
  return file ? `file:${file[1]}`.toLowerCase() : null
}

export function VisitLog({ active, paths }: { active: boolean; paths: Set<string> }) {
  const path = usePathname()
  useEffect(() => {
    if (!active) return
    const known = paths.has(path) || /^\/notes(?:\/[a-z0-9-]+){1,6}$/.test(path) && path !== '/notes/write', idle = Date.now() - visit.seen > 1_800_000, before = visit.id && !idle ? ending() : []
    if (!known) { if (before.length) send(...before); visit.page = ''; return }
    if (visit.page === path && !idle) return
    const first = !visit.id || idle
    if (first) { visit.id = newId(); visit.number = 0 }
    Object.assign(visit, { page: path, number: visit.number + 1, seconds: 0, since: document.hidden ? 0 : performance.now(), scroll: 0, told: '' })
    let from: Pick<Sent, 'host' | 'via'> = {}
    if (first) {
      const search = new URLSearchParams(location.search), via = (search.get('via') ?? search.get('utm_source') ?? '').toLowerCase()
      try { const host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; from = { host: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) && host.length <= 100 ? host : undefined, via: /^[a-z0-9_-]{1,32}$/.test(via) ? via : undefined } } catch {}
    }
    send(...before, { k: 'view', p: path, n: Math.min(200, visit.number), ...from })
    // A page without anything to scroll has been seen whole.
    const timer = setTimeout(() => reached(document.querySelector('.window-body') ?? document.documentElement), 800)
    return () => clearTimeout(timer)
  }, [active, path, paths])
  useEffect(() => {
    if (!active) return
    const hide = () => {
      if (document.hidden) { visit.seconds = time(); visit.since = 0; const last = ending(); if (last.length) send(...last) }
      else if (visit.page) visit.since = performance.now()
    }
    const scroll = (event: Event) => { const box = event.target === document ? document.documentElement : event.target; if (box instanceof Element && box.matches('html, .window-body, .desk')) reached(box) }
    const press = (event: MouseEvent) => { const a = visit.page ? meaning(event.target) : null; if (a) send({ k: 'act', p: visit.page, n: visit.number, a }) }
    const leave = () => { const last = ending(); if (last.length) send(...last) }
    document.addEventListener('visibilitychange', hide); document.addEventListener('scroll', scroll, { capture: true, passive: true }); document.addEventListener('click', press, true); addEventListener('pagehide', leave)
    return () => { document.removeEventListener('visibilitychange', hide); document.removeEventListener('scroll', scroll, true); document.removeEventListener('click', press, true); removeEventListener('pagehide', leave) }
  }, [active])
  return null
}
