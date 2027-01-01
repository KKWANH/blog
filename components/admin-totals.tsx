'use client'

import { useCallback, useEffect, useState } from 'react'
import { AdminInsights } from '@/components/admin-insights'
import { useOwner } from '@/components/admin-frame'
import type { AnalyticsReport } from '@/lib/admin-types'

const ranges = [[7, '7 days'], [30, '30 days'], [90, '90 days']] as const
export function AdminTotals() {
  const { signedOut } = useOwner(), [days, setDays] = useState<number>(30), [report, setReport] = useState<(AnalyticsReport & { analyticsEnabled: boolean }) | null>(null), [error, setError] = useState('')
  const load = useCallback(async (signal: AbortSignal) => {
    try {
      const response = await fetch(`/api/admin/metrics?days=${days}`, { cache: 'no-store', signal }), data = await response.json()
      if (signal.aborted) return
      if (response.status === 401) return signedOut()
      if (!response.ok) throw new Error(data.error)
      setReport(data); setError('')
    } catch (cause) { if (!signal.aborted) setError(cause instanceof Error && cause.message ? cause.message : 'Statistics could not be loaded.') }
  }, [days, signedOut])
  useEffect(() => {
    let run = new AbortController()
    const again = () => { if (document.hidden) return; run.abort(); run = new AbortController(); void load(run.signal) }
    void load(run.signal)
    document.addEventListener('visibilitychange', again)
    return () => { run.abort(); document.removeEventListener('visibilitychange', again) }
  }, [load])
  return (
    <div className="board">
      <div className="board-bar">
        <div className="board-choice" role="group" aria-label="Period">{ranges.map(([value, label]) => <button key={value} type="button" aria-pressed={days === value} onClick={() => setDays(value)}>{label}</button>)}</div>
        <p className="board-note">Sums for each day (UTC), kept since before single visits were.</p>
      </div>
      {error ? <p role="alert" className="admin-error">{error}</p> : null}
      {report ? <>
        {!report.analyticsEnabled ? <p className="admin-notice">Collection is off. What was stored is still shown.</p> : null}
        <AdminInsights report={report} />
        <p className="admin-muted">Visitors are counted only among those who allowed the optional cookie, and once per day, so adding up days does not give a number of people. Your own devices and browsers that ask not to be followed are left out. Kept for 90 days.</p>
      </> : error ? null : <p role="status">Loading statistics…</p>}
    </div>
  )
}
