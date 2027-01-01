'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, Copy, X } from 'lucide-react'
import { useOwner } from '@/components/admin-frame'
import { referralLabels } from '@/lib/analytics-model'
import type { Visit } from '@/lib/visit-log'
import { countryName, DAY, flag, Flow, HOUR, Timeline, weekHour, WeekHours, WorldMap } from '@/components/admin-visit-charts'

const languages = new Intl.DisplayNames(['en'], { type: 'language' })
const animals = ['Otter', 'Fox', 'Heron', 'Lynx', 'Badger', 'Robin', 'Seal', 'Panda', 'Magpie', 'Koala', 'Gecko', 'Moose', 'Puffin', 'Hare', 'Tiger', 'Newt', 'Raven', 'Llama', 'Whale', 'Finch', 'Bison', 'Crab', 'Mole', 'Swan']
const moods = ['Amber', 'Quiet', 'Brisk', 'Lucky', 'Velvet', 'Sunny', 'Curious', 'Mellow', 'Swift', 'Cosmic', 'Gentle', 'Rusty', 'Clever', 'Misty', 'Golden', 'Sleepy', 'Bold', 'Paper', 'Silver', 'Merry', 'Shy', 'Electric', 'Tiny', 'Royal']
/** A name to tell visits apart. It says nothing about the person. */
const nickname = (id: string) => { let sum = 7; for (const letter of id) sum = (sum * 31 + letter.charCodeAt(0)) >>> 0; return `${moods[sum % 24]} ${animals[Math.floor(sum / 24) % 24]}` }
const pageName = (path: string) => { if (path === '/') return 'Home'; const last = decodeURIComponent(path.split('/').at(-1)!).replace(/-/g, ' '); return path.startsWith('/notes/') ? `Note: ${last}` : ({ cv: 'CV', travel: 'Map', card: 'Business card' } as Record<string, string>)[last] ?? last[0].toUpperCase() + last.slice(1) }
const sourceName = (visit: Visit) => visit.via ? `Link: ${visit.via}` : visit.source === 'other' && visit.host ? visit.host : visit.browser === 'LinkedIn app' ? 'LinkedIn' : referralLabels[visit.source] ?? visit.source
const actName = (act: string) => act.startsWith('out:') ? `Went to ${act.slice(4).replace(/^www\./, '')}` : act.startsWith('file:') ? `Downloaded ${act.slice(5)}` : ({ email: 'Pressed e-mail', pet: 'Petted the cat', fireworks: 'Set off fireworks' } as Record<string, string>)[act] ?? act
const seconds = (visit: Visit) => visit.steps.reduce((sum, step) => sum + step.s, 0)
export const length = (value: number) => value < 60 ? `${Math.round(value)} s` : value < 3600 ? `${Math.floor(value / 60)} min ${Math.round(value % 60)} s` : `${Math.floor(value / 3600)} h ${Math.round(value % 3600 / 60)} min`
const middle = (list: number[]) => { if (!list.length) return 0; const sorted = [...list].sort((a, b) => a - b), half = sorted.length >> 1; return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2 }
const clock = (at: number, second = false) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', ...(second ? { second: '2-digit' } : {}) })
const isGoal = (act: string) => act !== 'pet' && act !== 'fireworks'

/** Every panel filters by one of these; a panel leaves out its own, so the other choices in it stay in sight. */
type Filters = Record<string, string>
const reads: Record<string, (visit: Visit) => string[]> = {
  source: (one) => [sourceName(one)], page: (one) => [...new Set(one.steps.map((step) => step.p))], country: (one) => [one.country || 'ZZ'], city: (one) => one.city ? [`${one.city}|${one.country}`] : [],
  device: (one) => [one.device], browser: (one) => [one.browser], os: (one) => [one.os], language: (one) => [one.language || 'zz'], act: (one) => [...new Set(one.acts.map((act) => act.a))], hour: (one) => [weekHour(one)],
  step0: (one) => [sourceName(one)], step1: (one) => one.steps[0] ? [one.steps[0].p] : [], step2: (one) => one.steps[1] ? [one.steps[1].p] : [], step3: (one) => one.steps[2] ? [one.steps[2].p] : [], step4: (one) => one.steps[3] ? [one.steps[3].p] : [],
}
const languageName = (code: string) => { try { return code === 'zz' ? 'Not known' : languages.of(code) ?? code } catch { return code } }
const show = (dim: string, value: string) => dim === 'country' ? `${flag(value)} ${countryName(value)}`.trim() : dim === 'city' ? value.split('|')[0] : dim === 'language' ? languageName(value) : dim === 'act' ? actName(value) : dim === 'page' || /^step[1-4]$/.test(dim) ? pageName(value) : value
const dimName: Record<string, string> = { source: 'From', page: 'Opened', country: 'Country', city: 'Town', device: 'Device', browser: 'Browser', os: 'System', language: 'Language', act: 'Did', hour: 'At', step0: 'From', step1: 'First page', step2: 'Second page', step3: 'Third page', step4: 'Fourth page' }

export function Bars({ dim, visits, chosen, choose }: { dim: string; visits: Visit[]; chosen?: string; choose: (dim: string, value: string) => void }) {
  const [all, setAll] = useState(false), counts = new Map<string, number>()
  for (const visit of visits) for (const value of reads[dim](visit)) counts.set(value, (counts.get(value) ?? 0) + 1)
  const rows = [...counts].sort((a, b) => b[1] - a[1]), most = Math.max(1, rows[0]?.[1] ?? 1)
  if (!rows.length) return <p className="board-empty">Nothing here in this selection.</p>
  return <><ul className="board-bars">{rows.slice(0, all ? 60 : 8).map(([value, count]) => <li key={value}><button type="button" aria-pressed={chosen === value} onClick={() => choose(dim, value)}><i style={{ width: `${count / most * 100}%` }} aria-hidden="true" /><span>{show(dim, value)}</span><b>{count}</b><small>{Math.round(count / visits.length * 100)}%</small></button></li>)}</ul>{rows.length > 8 ? <button type="button" className="board-more" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button> : null}</>
}
function Tabs({ dims, visits, filters, choose }: { dims: Array<[string, string]>; visits: (without: string) => Visit[]; filters: Filters; choose: (dim: string, value: string) => void }) {
  const [dim, setDim] = useState(dims[0][0])
  return <><div className="board-choice" role="group" aria-label="Choose a list">{dims.map(([value, label]) => <button key={value} type="button" aria-pressed={dim === value} onClick={() => setDim(value)}>{label}</button>)}</div><Bars key={dim} dim={dim} visits={visits(dim)} chosen={filters[dim]} choose={choose} /></>
}

function Pages({ visits, chosen, choose }: { visits: Visit[]; chosen?: string; choose: (dim: string, value: string) => void }) {
  const [sort, setSort] = useState<'views' | 'time' | 'depth' | 'left'>('views'), rows = new Map<string, { views: number; times: number[]; depths: number[]; left: number }>()
  for (const visit of visits) visit.steps.forEach((step, index) => {
    const row = rows.get(step.p) ?? { views: 0, times: [], depths: [], left: 0 }
    row.views++; if (step.s) row.times.push(step.s); if (step.y) row.depths.push(step.y); if (index === visit.steps.length - 1) row.left++
    rows.set(step.p, row)
  })
  const list = [...rows].map(([path, row]) => ({ path, views: row.views, time: middle(row.times), depth: middle(row.depths), left: row.left / row.views * 100 })).sort((a, b) => b[sort] - a[sort]).slice(0, 14), most = Math.max(1, ...list.map((row) => row.views))
  if (!list.length) return <p className="board-empty">No pages in this selection.</p>
  return (
    <div className="board-scroll"><table className="board-pages">
      <thead><tr><th>Page</th>{([['views', 'Views'], ['time', 'Time'], ['depth', 'Read to'], ['left', 'Left here']] as const).map(([key, label]) => <th key={key} aria-sort={sort === key ? 'descending' : undefined}><button type="button" onClick={() => setSort(key)}>{label}</button></th>)}</tr></thead>
      <tbody>{list.map((row) => <tr key={row.path} data-chosen={chosen === row.path}>
        <td><button type="button" aria-pressed={chosen === row.path} title={row.path} onClick={() => choose('page', row.path)}><i style={{ width: `${row.views / most * 100}%` }} aria-hidden="true" /><span>{pageName(row.path)}</span></button></td>
        <td>{row.views}</td><td>{row.time ? length(row.time) : 'None'}</td><td><span className="board-depth" aria-hidden="true"><i style={{ height: `${row.depth}%` }} /></span>{Math.round(row.depth)}%</td><td>{Math.round(row.left)}%</td>
      </tr>)}</tbody>
    </table></div>
  )
}

const tones = ['#2472b0', '#8dbbe0', '#155082', '#bcd8ee']
export function VisitRow({ visit, now, open, toggle }: { visit: Visit; now: number; open: boolean; toggle: () => void }) {
  const total = seconds(visit), here = now - visit.end < 300_000
  const story = [...visit.steps.map((step) => ({ t: step.t, page: true as const, step })), ...visit.acts.map((act) => ({ t: act.t, page: false as const, act }))].sort((a, b) => a.t - b.t)
  return (
    <li className="board-visit">
      <button type="button" aria-expanded={open} onClick={toggle}>
        <ChevronRight aria-hidden="true" />
        <span className="board-who"><strong>{nickname(visit.id)}</strong>{here ? <em>Now</em> : null}<small>{new Date(visit.start).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, {clock(visit.start)}</small></span>
        <span className="board-where">{flag(visit.country)} {visit.city || countryName(visit.country)}<small>{visit.device}, {visit.browser}</small></span>
        <span className="board-from">{sourceName(visit)}<small>{languageName(visit.language || 'zz')}</small></span>
        <span className="board-trip">
          <span className="board-strip" aria-hidden="true">{visit.steps.map((step, index) => <i key={index} title={`${pageName(step.p)}, ${length(step.s)}`} style={{ flexGrow: Math.max(1, step.s), background: tones[index % 4] }} />)}</span>
          <small>{visit.steps.map((step) => pageName(step.p)).slice(0, 4).join(', ')}{visit.steps.length > 4 ? ` and ${visit.steps.length - 4} more` : ''}</small>
        </span>
        <span className="board-total">{total ? length(total) : 'Under 1 s'}{visit.acts.some((act) => isGoal(act.a)) ? <small>{visit.acts.filter((act) => isGoal(act.a)).length} pressed</small> : null}</span>
      </button>
      {open ? <ol>{story.map((one, index) => <li key={index} data-act={!one.page}><time>{clock(one.t, true)}</time>{one.page ? <><strong>{pageName(one.step.p)}</strong><span>{one.step.s ? `${length(one.step.s)}, read to ${one.step.y}%` : 'Left at once'}</span></> : <><strong>{actName(one.act.a)}</strong><span>on {pageName(one.act.p)}</span></>}</li>)}<li data-act="end"><time>{clock(visit.end, true)}</time><strong>{here ? 'Last sign of life' : 'Left'}</strong></li></ol> : null}
    </li>
  )
}

function LinkMaker({ choose, known }: { choose: (value: string) => void; known: string[] }) {
  const [name, setName] = useState(''), [page, setPage] = useState('/'), [copied, setCopied] = useState(false)
  const via = name.toLowerCase().trim().replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 32), link = `https://www.kwanho.dev${page === '/' ? '/' : page}?via=${via || 'name'}`
  return (
    <div className="board-link">
      <p>Give each post, CV or business card its own link and you will see which one brought people. Use the name of the place, not of a person: everyone can read it in the address.</p>
      <label>For<input value={name} maxLength={40} placeholder="linkedin-new-year" onChange={(event) => { setName(event.target.value); setCopied(false) }} /></label>
      <label>Opens<select value={page} onChange={(event) => { setPage(event.target.value); setCopied(false) }}><option value="/">Home</option><option value="/cv">CV</option><option value="/about">About</option><option value="/notes">Notes</option></select></label>
      <output>{link}</output>
      <button type="button" className="action-button action-primary" disabled={!via} onClick={() => void navigator.clipboard.writeText(link).then(() => setCopied(true), () => {})}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? 'Copied' : 'Copy link'}</button>
      {known.length ? <p className="board-known">Used so far: {known.map((one) => <button key={one} type="button" onClick={() => choose(`Link: ${one}`)}>{one}</button>)}</p> : null}
    </div>
  )
}

export type VisitData = { visits: Visit[]; now: number; collecting: boolean }
export const figures = (list: Visit[]) => ({ visits: list.length, pages: list.length ? list.reduce((sum, one) => sum + one.steps.length, 0) / list.length : 0, time: middle(list.map(seconds)), one: list.length ? list.filter((one) => one.steps.length === 1).length / list.length * 100 : 0, goals: list.filter((one) => one.acts.some((act) => isGoal(act.a)) || one.steps.some((step) => step.p === '/cv')).length })
export function LiveNow({ data, go }: { data: VisitData; go: (id: string) => void }) {
  const live = data.visits.filter((one) => data.now - one.end < 300_000)
  return <p className="board-live" data-on={live.length > 0}>{live.length ? <>{live.length === 1 ? 'One visitor' : `${live.length} visitors`} in the last 5 minutes: {live.slice(0, 3).map((one) => <button key={one.id} type="button" onClick={() => go(one.id)}>{one.city || (one.country === 'ZZ' ? 'Someone' : countryName(one.country))} on {pageName(one.steps.at(-1)!.p)}</button>)}</> : 'Nobody here right now'}</p>
}
export const NoVisits = () => <section className="board-panel owner-first"><h2>No visits noted yet</h2><p>Single visits are noted since 1 January 2027; older days are under <Link prefetch={false} href="/admin/totals">Daily totals</Link>. Browsers in which you signed in are not counted. To try it, open the site on a phone that never signed in: the visit appears here within half a minute.</p></section>

const ranges = [[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days']] as const
export function AdminVisits() {
  const { signedOut } = useOwner(), asked = useSearchParams()
  const [days, setDays] = useState<number>(7), [data, setData] = useState<VisitData | null>(null), [error, setError] = useState('')
  const [filters, setFilters] = useState<Filters>((): Filters => asked.get('source') ? { source: asked.get('source')! } : {}), [range, setRange] = useState<[number, number] | null>(() => Number(asked.get('from')) && Number(asked.get('to')) ? [Number(asked.get('from')), Number(asked.get('to'))] : null), [open, setOpen] = useState<string | null>(asked.get('open')), [most, setMost] = useState(20)
  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/visits?days=${days}`, { cache: 'no-store' }), next = await response.json()
      if (response.status === 401) return signedOut()
      if (!response.ok) throw new Error(next.error)
      setData(next); setError('')
    } catch (cause) { setError(cause instanceof Error && cause.message ? cause.message : 'Visits could not be loaded.') }
  }, [days, signedOut])
  useEffect(() => {
    void load()
    const look = () => { if (!document.hidden) void load() }, timer = setInterval(look, 30_000)
    document.addEventListener('visibilitychange', look)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look) }
  }, [load])

  const now = data?.now ?? Date.now(), [from, to] = useMemo(() => { const start = new Date(now); start.setHours(0, 0, 0, 0); const end = new Date(start); end.setDate(end.getDate() + 1); start.setDate(start.getDate() - days + 1); return [start.getTime(), end.getTime()] }, [now, days])
  const inRange = useMemo(() => (data?.visits ?? []).filter((one) => one.start >= from), [data, from]), before = useMemo(() => (data?.visits ?? []).filter((one) => one.start >= from - days * DAY && one.start < from && one.start < now - days * DAY), [data, from, days, now])
  const pass = useCallback((visit: Visit, without?: string) => Object.entries(filters).every(([dim, value]) => dim === without || reads[dim](visit).includes(value)) && (without === 'time' || !range || visit.start >= range[0] && visit.start < range[1]), [filters, range])
  const pick = useCallback((without: string) => inRange.filter((one) => pass(one, without)), [inRange, pass])
  const visits = useMemo(() => inRange.filter((one) => pass(one)), [inRange, pass])
  const choose = useCallback((dim: string, value: string) => { setMost(20); setFilters((old) => { const next = { ...old }; if (next[dim] === value) delete next[dim]; else next[dim] = value; return next }) }, [])
  if (!data) return error ? <p role="alert" className="admin-error">{error}</p> : <p role="status">Loading visits…</p>

  const current = figures(visits), past = figures(before.filter((one) => pass(one, 'time'))), compare = !range && past.visits >= 5
  const change = (a: number, b: number, was: string, unit = '%') => { if (!compare || !b) return null; const by = unit === '%' ? (a - b) / b * 100 : a - b; return `${by >= 0 ? '+' : ''}${Math.round(by)}${unit}, was ${was}` }
  if (!data.visits.length) return <div className="board">{!data.collecting ? <p className="admin-notice">Collection is off.</p> : null}<NoVisits /><section className="board-panel"><header><h2>Make a named link</h2></header><LinkMaker known={[]} choose={() => {}} /></section></div>

  const showVisit = (id: string) => { setFilters({}); setRange(null); setOpen(id); setTimeout(() => document.getElementById('visit-list')?.scrollIntoView({ block: 'start' })) }
  const active = Object.entries(filters), known = [...new Set(data.visits.map((one) => one.via).filter(Boolean))]
  const cards: Array<[string, string, string | null]> = [
    ['Visits', String(current.visits), change(current.visits, past.visits, String(past.visits))], ['Pages a visit', current.pages.toFixed(1), change(current.pages, past.pages, past.pages.toFixed(1))], ['Typical time', length(current.time), change(current.time, past.time, length(past.time))],
    ['Left after one page', `${Math.round(current.one)}%`, change(current.one, past.one, `${Math.round(past.one)}%`, ' points')], ['Opened the CV or made contact', String(current.goals), current.visits ? `${Math.round(current.goals / current.visits * 100)}% of visits` : null],
  ]
  return (
    <div className="board">
      <div className="board-bar">
        <div className="board-choice" role="group" aria-label="Period">{ranges.map(([value, label]) => <button key={value} type="button" aria-pressed={days === value} onClick={() => { setDays(value); setRange(null) }}>{label}</button>)}</div>
        <LiveNow data={data} go={showVisit} />
      </div>
      {active.length || range ? <div className="board-filters" role="status"><span>Only visits</span>{active.map(([dim, value]) => <button key={dim} type="button" onClick={() => choose(dim, value)}><small>{dimName[dim]}</small>{show(dim, value)}<X aria-label="Remove" /></button>)}{range ? <button type="button" onClick={() => setRange(null)}><small>Time</small>{new Date(range[0]).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} to {new Date(range[1]).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}<X aria-label="Remove" /></button> : null}<button type="button" className="board-more" onClick={() => { setFilters({}); setRange(null) }}>Clear all</button></div> : null}
      {error ? <p role="alert" className="admin-error">{error}</p> : null}
      {!data.collecting ? <p className="admin-notice">Collection is off.</p> : null}

      <dl className="board-cards">{cards.map(([label, value, note]) => <div key={label}><dt>{label}</dt><dd>{value}</dd>{note ? <small>{note}</small> : null}</div>)}</dl>
      {compare ? <p className="board-note">Compared with the {days === 1 ? 'day' : `${days} days`} before.</p> : null}
      <section className="board-panel"><header><h2>Visits over time</h2><p>Press a bar or drag across several. Everything below follows.</p></header><Timeline all={inRange} shown={pick('time')} from={from} to={days === 1 ? to : Math.max(to, from + HOUR)} chosen={range} choose={setRange} /></section>
      <section className="board-panel"><header><h2>Paths through the site</h2><p>Point at a page to follow the people who opened it. Press to keep only them.</p></header><Flow visits={visits} source={sourceName} title={pageName} chosen={filters} choose={(column, value) => choose(`step${column}`, value)} /></section>
      <div className="board-two board-wide-first">
        <section className="board-panel"><header><h2>Where they were</h2></header><WorldMap visits={inRange.filter((one) => pass(one, 'city') )} chosen={filters.city ?? filters.country ?? null} choose={choose} /></section>
        <section className="board-panel"><header><h2>Places</h2></header><Tabs dims={[['country', 'Countries'], ['city', 'Towns'], ['language', 'Languages']]} visits={pick} filters={filters} choose={choose} /></section>
      </div>
      <div className="board-two">
        <section className="board-panel"><header><h2>How they came, what they did</h2></header><Tabs dims={[['source', 'Came from'], ['act', 'Pressed']]} visits={pick} filters={filters} choose={choose} /></section>
        <section className="board-panel"><header><h2>What they used</h2></header><Tabs dims={[['device', 'Device'], ['browser', 'Browser'], ['os', 'System']]} visits={pick} filters={filters} choose={choose} /></section>
      </div>
      <section className="board-panel"><header><h2>Pages</h2><p>Press a heading to sort. Time and depth are the middle value.</p></header><Pages visits={pick('page')} chosen={filters.page} choose={choose} /></section>
      <div className="board-two">
        <section className="board-panel"><header><h2>When they come</h2><p>In this computer’s time.</p></header><WeekHours visits={pick('hour')} chosen={filters.hour ?? null} choose={(value) => choose('hour', value)} /></section>
        <section className="board-panel"><header><h2>Make a named link</h2></header><LinkMaker known={known} choose={(value) => choose('source', value)} /></section>
      </div>
      <section className="board-panel" id="visit-list"><header><h2>Every visit</h2><p>{visits.length === inRange.length ? `${visits.length} in this period` : `${visits.length} of ${inRange.length}`}. The names are made up to tell them apart.</p></header>
        <ul className="board-visits">{visits.slice(0, most).map((one) => <VisitRow key={one.id} visit={one} now={now} open={open === one.id} toggle={() => setOpen(open === one.id ? null : one.id)} />)}</ul>
        {visits.length > most ? <button type="button" className="board-more" onClick={() => setMost(most + 40)}>Show more</button> : null}
      </section>
      <p className="admin-muted">Places come from the network address and are rough; the address itself is not kept. Robots, your own devices, browsers that ask not to be followed and people who declined are not in here.</p>
    </div>
  )
}
