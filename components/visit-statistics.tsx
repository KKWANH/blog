'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { usePathname } from 'next/navigation'
import routes from '@/contents/public-routes.generated.json'
import { coarseReferral } from '@/lib/analytics-model'
import { VisitLog } from '@/components/visit-log'

type StatisticsStatus = { enabled: boolean; prepared: boolean; consented: boolean; privacySignal: boolean; hasChoice: boolean; declined: boolean; revocationPending: boolean }
const initial: StatisticsStatus = { enabled: false, prepared: false, consented: false, privacySignal: false, hasChoice: true, declined: false, revocationPending: false }
const StatisticsContext = createContext({ status: initial, refresh: async () => {}, prepare: async () => {}, show: () => {}, save: async (_enabled: boolean) => {}, saving: false, error: '' })
const publicPaths = new Set(routes.paths)

const ownerDevice = () => { try { return typeof window !== 'undefined' && (localStorage.getItem('kwanho-admin-device') === '1' || document.cookie.includes('kwanho-admin-device=1')) } catch { return false } }

export function VisitStatisticsProvider({ children, possible = true }: { children: ReactNode; possible?: boolean }) {
  const pathname = usePathname()
  const [status, setStatus] = useState(initial), [saving, setSaving] = useState(false), [error, setError] = useState('')
  const previous = useRef<string | null>(null), requestSequence = useRef(0)
  const inFlight = useRef(false), lastWithdrawalRetry = useRef(0)
  const preferenceProof = useRef('')
  const changes = useRef<BroadcastChannel | null>(null)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const refresh = useCallback(async () => {
    const sequence = ++requestSequence.current
    try {
      const response = await fetch('/api/analytics/status', { cache: 'no-store' })
      const data = await response.json()
      if (response.ok && sequence === requestSequence.current) {
        preferenceProof.current = data.preferenceToken ?? ''
        setStatus({ enabled: data.enabled === true, prepared: data.prepared === true, consented: data.consented === true, privacySignal: data.privacySignal === true, hasChoice: data.hasChoice === true, declined: data.declined === true, revocationPending: data.revocationPending === true })
      }
    } catch { /* No collector runs unless configuration was positively read. */ }
  }, [])
  useEffect(() => {
    if (possible) void refresh()
    const focused = () => { void refresh() }
    window.addEventListener('focus', focused)
    return () => window.removeEventListener('focus', focused)
  }, [refresh, possible])
  useEffect(() => {
    if (!('BroadcastChannel' in window)) return
    const channel = new BroadcastChannel('kwanho-visit-preferences')
    changes.current = channel; channel.onmessage = () => { void refresh() }
    return () => { channel.close(); changes.current = null }
  }, [refresh])
  useEffect(() => {
    if (!publicPaths.has(pathname)) { previous.current = null; return }
    if (!status.enabled || status.privacySignal || navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || localStorage.getItem('kwanho-admin-device') === '1' || document.cookie.includes('kwanho-admin-device=1')) return
    if (previous.current === pathname) return
    const before = previous.current
    previous.current = pathname
    let referral = ''
    try { if (document.referrer) referral = new URL(document.referrer).hostname } catch { /* Empty referral is direct. */ }
    const body = JSON.stringify({ path: pathname, previous: before, referral: coarseReferral(referral, window.location.hostname) })
    queue.current = queue.current.catch(() => {}).then(() => fetch('/api/analytics/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, credentials: 'same-origin', keepalive: true })).catch(() => {})
  }, [pathname, status.enabled, status.privacySignal])
  const save = useCallback(async (enabled: boolean) => {
    if (inFlight.current) return
    inFlight.current = true
    setSaving(true); setError(''); requestSequence.current++
    try {
      const response = await fetch('/api/analytics/consent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-visitor-preference': preferenceProof.current }, body: JSON.stringify({ enabled }), credentials: 'same-origin' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'The preference could not be saved.')
      setStatus((value) => ({ ...value, consented: data.consented === true, revocationPending: data.revocationPending === true }))
      if (data.preferenceToken) preferenceProof.current = data.preferenceToken
      if (data.warning) setError(data.warning)
      changes.current?.postMessage('changed')
      await refresh()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The preference could not be saved.') }
    finally { inFlight.current = false; setSaving(false) }
  }, [refresh])
  const prepare = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true; setSaving(true); setError(''); requestSequence.current++
    try {
      const response = await fetch('/api/analytics/preference', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', credentials: 'same-origin' }), data = await response.json()
      if (!response.ok) throw new Error(data.error ?? 'Preferences could not be opened.')
      preferenceProof.current = data.preferenceToken ?? ''
      setStatus({ enabled: data.enabled === true, prepared: data.prepared === true, consented: data.consented === true, privacySignal: data.privacySignal === true, hasChoice: data.hasChoice === true, declined: data.declined === true, revocationPending: data.revocationPending === true })
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Preferences could not be opened.') }
    finally { inFlight.current = false; setSaving(false) }
  }, [])
  useEffect(() => {
    if (!status.revocationPending || inFlight.current || Date.now() - lastWithdrawalRetry.current < 60_000) return
    lastWithdrawalRetry.current = Date.now()
    void save(false)
  }, [status, save])
  const dialog = useRef<HTMLDialogElement>(null)
  const show = useCallback(() => { void prepare(); dialog.current?.showModal() }, [prepare])
  return (
    <StatisticsContext.Provider value={{ status, refresh, prepare, show, save, saving, error }}>
      {children}
      <VisitLog active={status.enabled && !status.privacySignal && !status.declined && !ownerDevice()} paths={publicPaths} />
      <CookieConsentBanner />
      <StatisticsDialog dialog={dialog} />
    </StatisticsContext.Provider>
  )
}

export function trackAction(actionName: string) {
  if (typeof window === 'undefined') return
  try {
    const body = JSON.stringify({
      path: window.location.pathname,
      previous: null,
      referral: '',
      action: actionName.slice(0, 32),
    })
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      credentials: 'same-origin',
      keepalive: true,
    }).catch(() => {})
  } catch {}
}

export function CookieConsentBanner() {
  const { status, prepare, save, saving } = useContext(StatisticsContext)
  const [dismissed, setDismissed] = useState(false), pathname = usePathname()
  if (pathname.startsWith('/admin') || !status.enabled || status.privacySignal || status.hasChoice || dismissed) return null
  return (
    <aside className="cookie-consent-banner" role="region" aria-label="Privacy and cookies">
      <div className="cookie-consent-inner site-width">
        <p>
          <strong>Visit statistics</strong> For each visit this site notes the pages you open and for how long, the town you are roughly in, your kind of device and the link you came by. No name, no IP address. May a cookie also count you when you come back? Decline and nothing more is noted.
        </p>
        <div className="cookie-consent-actions">
          <button
            type="button"
            className="action-button action-primary"
            disabled={saving}
            onClick={async () => {
              await prepare()
              await save(true)
              setDismissed(true)
            }}
          >
            Allow
          </button>
          <button
            type="button"
            className="action-button"
            disabled={saving}
            onClick={async () => {
              await save(false)
              setDismissed(true)
            }}
          >
            Decline
          </button>
        </div>
      </div>
    </aside>
  )
}

/** Opens the privacy settings. The dialog itself belongs to the provider, so it stays when a menu closes. */
export function StatisticsPreference() {
  const { show } = useContext(StatisticsContext)
  return <button type="button" className="privacy-link" onClick={show}>Privacy &amp; statistics</button>
}

function StatisticsDialog({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const { status, save, saving, error } = useContext(StatisticsContext)
  return (
    <dialog ref={dialog} className="privacy-dialog" aria-labelledby="statistics-privacy-title" onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div><h2 id="statistics-privacy-title">Visit statistics</h2>
        <p>For each visit this site notes the pages opened, the time on them and how far they were read, links and buttons pressed, the approximate town and country, the kind of device, browser and language, and the site or link you came by. Only Kwanho sees this, to understand what visitors look for. It is deleted after 90 days.</p>
        <p>It does not store your name, your IP address or anything you type, and it does not follow you to other sites. A visit has a random number that is forgotten when you close the page.</p>
        <p>Optional cookies use a random identifier to count daily returning browsers and sessions. Those figures cover only visitors who opt in. You can withdraw here at any time.</p>
        <p>These settings use a necessary control cookie to keep choices consistent across tabs. A preference cookie remembers withdrawal. If the server is unavailable, a sealed, revocation-only token allows a retry without resuming visitor counting.</p>
        {status.privacySignal ? <p className="privacy-status">Your browser&apos;s privacy signal disables collection.</p> : !status.enabled ? <p className="privacy-status">Statistics are not enabled on this deployment.</p> : <label className="privacy-choice"><input type="checkbox" checked={status.consented} disabled={saving || !status.prepared || status.revocationPending} onChange={(event) => void save(event.target.checked)} /><span>Allow optional visitor/session cookies</span></label>}
        {status.revocationPending ? <p className="privacy-status">Visitor counting is off. Server withdrawal is waiting to finish. <button type="button" className="text-link" disabled={saving} onClick={() => void save(false)}>Retry withdrawal</button></p> : !status.enabled && status.consented ? <button type="button" className="text-link" disabled={saving} onClick={() => void save(false)}>Remove visitor cookies</button> : null}
        {status.enabled && !status.privacySignal && !status.revocationPending ? status.declined ? <p className="privacy-status">Your visits are not noted on this browser.</p> : <button type="button" className="text-link" disabled={saving} onClick={() => void save(false)}>Do not note my visits</button> : null}
        {error ? <p role="alert">{error}</p> : null}
        <button type="button" className="action-button" onClick={() => dialog.current?.close()}>Close</button>
      </div>
    </dialog>
  )

}
