import { z } from 'zod'
import { adminOrigin, adminWriteOrigin, clientRateKey, readAdminSession } from '@/lib/admin-auth'
import { coarseReferral } from '@/lib/analytics-model'
import { HttpInputError, readJsonBody } from '@/lib/http-input'
import { analyticsConfiguration, browserPrivacySignal, publicAnalyticsPath, visitorOptedOut } from '@/lib/visit-analytics'
import { noteHref, publishedNotes } from '@/lib/live-notes'
import { LOG_DAYS, logKey, type VisitEvent } from '@/lib/visit-log'
import { isRobot, visitorDevice, visitorPlace } from '@/lib/visit-request'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
const done = (status = 204) => new Response(null, { status, headers })
const page = z.string().max(240), number = z.int().min(1).max(200)
const host = z.string().max(100).regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/), short = z.string().regex(/^[a-z0-9_-]{1,32}$/)
const bodySchema = z.strictObject({
  v: z.string().regex(/^[A-Za-z0-9_-]{22}$/),
  events: z.array(z.discriminatedUnion('k', [
    z.strictObject({ k: z.literal('view'), p: page, n: number, host: host.optional(), via: short.optional() }),
    z.strictObject({ k: z.literal('end'), p: page, n: number, s: z.int().min(0).max(14_400), y: z.int().min(0).max(100) }),
    z.strictObject({ k: z.literal('act'), p: page, n: number, a: z.string().regex(/^[a-z0-9:._-]{1,80}$/) }),
  ])).min(1).max(10),
})

export async function POST(request: Request) {
  if (!adminWriteOrigin(request)) return done(403)
  // Saying no, a browser privacy signal, the owner's devices and robots are never written down.
  if (browserPrivacySignal(request) || visitorOptedOut(request) || isRobot(request.headers) || (request.headers.get('cookie') ?? '').includes('kwanho-admin-device=1')) return done()
  try {
    const service = analyticsConfiguration()
    if (!service) return done()
    const { config, store } = service
    if (!await store.limit(`visit-source:${clientRateKey(request, config)}`, 600, 60) || !await store.limit('visit-global', 3000, 60)) return done(429)
    const read = bodySchema.safeParse(await readJsonBody(request, 4096))
    if (!read.success) return done(422)
    // Texts written on the site are not in the list made at build time.
    const written = read.data.events.every((one) => publicAnalyticsPath(one.p)) ? [] : (await publishedNotes()).map(noteHref)
    const known = read.data.events.filter((one) => publicAnalyticsPath(one.p) || written.includes(one.p))
    if (!known.length) return done(422)
    if (await readAdminSession(request, process.env, config, store)) return done()
    const now = Date.now(), place = visitorPlace(request.headers), device = visitorDevice(request.headers), own = new URL(adminOrigin(request)!).hostname
    const events = known.map((one, index): VisitEvent => {
      const base = { ...one, t: now + index, v: read.data.v }
      if (one.k !== 'view') return base
      const source = coarseReferral(one.host ?? '', own)
      return { ...base, host: source === 'internal' ? undefined : one.host, src: source, c: place.country, rg: place.region, ct: place.city, la: place.la, lo: place.lo, d: device.device, b: device.browser, o: device.os, l: device.language }
    })
    await store.append(logKey(new Date(now).toISOString().slice(0, 10)), events, LOG_DAYS * 86_400, 20_000)
    return done()
  } catch (error) { return done(error instanceof HttpInputError ? error.status : 503) }
}
