/** One visit as a list of small events: which pages, how long, how far down, what was pressed. No name, no IP address, no cookie. */
export type VisitEvent = {
  /** when (set by the server), visit, kind, page, number of the page within the visit */
  t: number; v: string; k: 'view' | 'end' | 'act'; p: string; n: number
  /** end: seconds in sight, percent scrolled. act: what was pressed. */
  s?: number; y?: number; a?: string
  /** view: where from. `via` is the name in a link such as kwanho.dev/?via=linkedin */
  src?: string; host?: string; via?: string
  c?: string; rg?: string; ct?: string; la?: number; lo?: number; d?: string; b?: string; o?: string; l?: string
}
export type VisitStep = { p: string; t: number; s: number; y: number }
export type Visit = {
  id: string; start: number; end: number; steps: VisitStep[]; acts: Array<{ t: number; a: string; p: string }>
  source: string; host: string; via: string; country: string; region: string; city: string; la: number | null; lo: number | null
  device: string; browser: string; os: string; language: string
}
export const LOG_DAYS = 90
export const logKey = (date: string) => `visit-log:${date}`

export function buildVisits(events: VisitEvent[]): Visit[] {
  const visits = new Map<string, Visit & { byNumber: Map<number, VisitStep> }>()
  for (const one of [...events].sort((a, b) => a.t - b.t)) {
    let visit = visits.get(one.v)
    if (!visit) {
      if (one.k !== 'view') continue
      visits.set(one.v, visit = { id: one.v, start: one.t, end: one.t, steps: [], acts: [], source: one.src ?? 'direct', host: one.host ?? '', via: one.via ?? '', country: one.c ?? '', region: one.rg ?? '', city: one.ct ?? '', la: one.la ?? null, lo: one.lo ?? null, device: one.d ?? '', browser: one.b ?? '', os: one.o ?? '', language: one.l ?? '', byNumber: new Map() })
    }
    visit.end = Math.max(visit.end, one.t)
    if (one.k === 'view' && !visit.byNumber.has(one.n)) { const step = { p: one.p, t: one.t, s: 0, y: 0 }; visit.byNumber.set(one.n, step); visit.steps.push(step) }
    else if (one.k === 'end') { const step = visit.byNumber.get(one.n); if (step) { step.s = Math.max(step.s, one.s ?? 0); step.y = Math.max(step.y, one.y ?? 0) } }
    else if (one.k === 'act' && one.a) visit.acts.push({ t: one.t, a: one.a, p: one.p })
  }
  return [...visits.values()].map(({ byNumber: _, ...visit }) => visit).sort((a, b) => b.start - a.start)
}
