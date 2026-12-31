import { readAdminSession } from '@/lib/admin-auth'
import { adminConfiguration, adminStore } from '@/lib/admin-config'
import { reportDates } from '@/lib/visit-analytics'
import { buildVisits, logKey, type VisitEvent } from '@/lib/visit-log'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'private, no-store', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Cross-Origin-Resource-Policy': 'same-origin' }
const json = (value: unknown, status = 200) => Response.json(value, { status, headers })
export async function GET(request: Request) {
  try {
    const config = adminConfiguration()
    if (!config) return json({ error: 'Admin access is unavailable.' }, 503)
    const store = adminStore(config), session = await readAdminSession(request, process.env, config, store)
    if (!session) return json({ error: 'Sign in as the administrator.' }, 401)
    const days = Number(new URL(request.url).searchParams.get('days') ?? '7')
    if (![1, 7, 30, 90].includes(days)) return json({ error: 'Choose 1, 7, 30 or 90 days.' }, 400)
    if (!await store.limit(`visits-read:${session.id}`, 60, 60)) return json({ error: 'Too many requests.' }, 429)
    // Twice the range, so that the figures can be set against the days before.
    const events = await store.lists<VisitEvent>(reportDates(Math.min(90, days * 2) + 1).map(logKey))
    return json({ visits: buildVisits(events.flat()), now: Date.now(), collecting: config.analyticsEnabled })
  } catch { return json({ error: 'Visits are temporarily unavailable.' }, 503) }
}
