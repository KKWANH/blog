'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useOwner } from '@/components/admin-frame'
import { DAY, Timeline } from '@/components/admin-visit-charts'
import { Bars, figures, length, LiveNow, NoVisits, VisitRow, type VisitData } from '@/components/admin-visits'
import { words } from '@/components/ai-usage'
import { readTool, type AiUsage } from '@/lib/ai-usage'
import type { LiveNote } from '@/lib/live-notes'

type Note = Pick<LiveNote, 'id' | 'title' | 'changed'> & { href: string | null; waiting: boolean }
type Read<T> = { data: T | null; error: boolean }
/** Each part is read by itself, so one that fails leaves the others standing. */
function useRead<T>(url: string, every: number) {
  const { signedOut } = useOwner(), [state, setState] = useState<Read<T>>({ data: null, error: false })
  const load = useCallback(async () => {
    try {
      const response = await fetch(url, { cache: 'no-store' })
      if (response.status === 401) return signedOut()
      if (!response.ok) throw new Error()
      const data = await response.json() as T
      setState({ data, error: false })
    } catch { setState((old) => ({ ...old, error: true })) }
  }, [url, signedOut])
  useEffect(() => {
    void load()
    const look = () => { if (!document.hidden) void load() }, timer = setInterval(look, every)
    document.addEventListener('visibilitychange', look)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', look) }
  }, [load, every])
  return state
}
const day = (at: number | string) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const moment = (at: number | string) => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function Part<T>({ title, href, link, read, children }: { title: string; href: string; link: string; read: Read<T>; children: (data: T) => ReactNode }) {
  return <section className="board-panel"><header><h2>{title}</h2><Link prefetch={false} href={href}>{link}</Link></header>{read.data ? children(read.data) : <p className="board-empty" role={read.error ? 'alert' : 'status'}>{read.error ? 'This could not be loaded. It is tried again every minute.' : 'Loading…'}</p>}</section>
}

export function AdminOverview() {
  const { collecting, release, updated, expires } = useOwner(), router = useRouter(), [open, setOpen] = useState<string | null>(null)
  const visits = useRead<VisitData>('/api/admin/visits?days=7', 30_000), notes = useRead<{ notes: Note[] }>('/api/admin/notes', 60_000), ai = useRead<{ usage: AiUsage | null }>('/api/admin/ai', 60_000)
  const data = visits.data, now = data?.now ?? 0
  const week = useMemo(() => {
    const start = new Date(now); start.setHours(0, 0, 0, 0)
    const today = start.getTime(), tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)
    start.setDate(start.getDate() - 6)
    const from = start.getTime(), all = data?.visits ?? []
    return { from, to: tomorrow.getTime(), all: all.filter((one) => one.start >= from), today: all.filter((one) => one.start >= today), yesterday: all.filter((one) => one.start >= today - DAY && one.start < now - DAY), before: all.filter((one) => one.start >= from - 7 * DAY && one.start < now - 7 * DAY) }
  }, [data, now])
  const seven = figures(week.all), cards: Array<[string, string, string]> = [
    ['Visits today', String(week.today.length), `${week.yesterday.length} by this time yesterday`],
    ['Last 7 days', String(seven.visits), week.before.length ? `${week.before.length} in the 7 days before` : `${seven.pages.toFixed(1)} pages a visit`],
    ['Typical time', length(seven.time), 'The middle visit of the week'],
    ['Opened the CV or made contact', String(seven.goals), seven.visits ? `${Math.round(seven.goals / seven.visits * 100)}% of the week’s visits` : 'In the last 7 days'],
  ]
  return (
    <>
      <div className="owner-title"><h1>Overview</h1>{data ? <LiveNow data={data} go={(id) => router.push(`/admin/visits?open=${id}`)} /> : null}</div>
      <div className="board">
        {!data ? <p className="board-empty" role={visits.error ? 'alert' : 'status'}>{visits.error ? 'Visits could not be loaded. They are tried again every half minute.' : 'Loading visits…'}</p> : !data.visits.length ? <NoVisits /> : <>
          <dl className="board-cards owner-cards">{cards.map(([label, value, note]) => <div key={label}><dt>{label}</dt><dd>{value}</dd><small>{note}</small></div>)}</dl>
          <div className="board-two board-wide-first">
            <section className="board-panel"><header><h2>This week</h2><p>Press a bar to see those visits.</p></header><Timeline all={week.all} shown={week.all} from={week.from} to={week.to} chosen={null} choose={(range) => { if (range) router.push(`/admin/visits?from=${range[0]}&to=${range[1]}`) }} /></section>
            <section className="board-panel"><header><h2>Came from</h2></header><Bars dim="source" visits={week.all} choose={(_, value) => router.push(`/admin/visits?source=${encodeURIComponent(value)}`)} /></section>
          </div>
          <section className="board-panel"><header><h2>Latest visits</h2><Link prefetch={false} href="/admin/visits">All visits</Link></header>
            <ul className="board-visits">{data.visits.slice(0, 5).map((one) => <VisitRow key={one.id} visit={one} now={now} open={open === one.id} toggle={() => setOpen(open === one.id ? null : one.id)} />)}</ul>
          </section>
        </>}
        <div className="board-two">
          <Part title="Writing" href="/notes/write" link="Write" read={notes}>{({ notes: list }) => list.length ? (
            <ul className="owner-rows" lang="ko">{list.slice(0, 5).map((note) => <li key={note.id}><Link prefetch={false} href={`/notes/write?id=${note.id}`}><strong>{note.title || '제목 없음'}</strong><span lang="en" data-state={note.href ? note.waiting ? 'waiting' : 'live' : 'draft'}>{note.href ? note.waiting ? 'Live, edited since' : 'Live' : 'Draft'}</span><time dateTime={new Date(note.changed).toISOString()} lang="en">{day(note.changed)}</time></Link></li>)}</ul>
          ) : <p className="board-empty">Nothing written on the site yet. Drafts you start under Write appear here.</p>}</Part>
          <Part title="AI limits" href="/admin/ai" link="Details" read={ai}>{({ usage }) => usage ? (
            <ul className="owner-rows">{([['Claude', usage.claude.limits], ['Gemini', usage.gemini.limits]] as const).map(([name, limits]) => { const tool = readTool(limits, Date.now()); return <li key={name}><div><strong>{name}</strong><span data-advice={tool.advice}>{words[tool.advice]}</span><small>{tool.worst && tool.advice !== 'unknown' ? `${Math.round(tool.worst.left)}% left` : ''}</small></div></li> })}
              <li><div><strong>Local models</strong><span data-advice={usage.local.running ? 'go' : 'unknown'}>{usage.local.running ? 'No limit' : 'Not running'}</span><small /></div></li>
              <li className="board-note">Read {moment(usage.at)}</li></ul>
          ) : <p className="board-empty">The Mac has not sent any figures. Run <code>npm run ai:usage</code> there.</p>}</Part>
        </div>
        <section className="board-panel"><header><h2>Site</h2></header>
          <dl className="owner-facts">
            <div><dt>Version</dt><dd>{release ? <a href={`https://github.com/KKWANH/blog/commit/${release}`}>{release}</a> : 'This computer'}</dd></div>
            <div><dt>Last change</dt><dd>{moment(updated)}</dd></div>
            <div><dt>Visit statistics</dt><dd>{collecting ? 'On' : 'Off'}</dd></div>
            <div><dt>This browser</dt><dd>Not counted, because you signed in here</dd></div>
            {expires ? <div><dt>Signed in until</dt><dd>{moment(expires)}</dd></div> : null}
          </dl>
        </section>
      </div>
    </>
  )
}
