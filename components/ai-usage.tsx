'use client'

import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useOwner } from '@/components/admin-frame'
import { readTool, type Advice, type AiUsage, type AiWork, type LimitReading } from '@/lib/ai-usage'

export const words: Record<Advice, string> = { go: 'Go ahead', ease: 'Ease off', low: 'Almost out', out: 'Used up', unknown: 'Not known' }
const percent = (value: number) => `${Math.round(value)}%`
const short = (value: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
const when = (value: number | string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
function span(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000)), days = Math.floor(minutes / 1440), hours = Math.floor(minutes % 1440 / 60)
  return days ? `${days} d ${hours} h` : hours ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}

/** One sentence that answers "how much more can I use?" */
function sentence(one: LimitReading | null, now: number) {
  if (!one) return 'No reading yet.'
  const reset = one.resetsAt ? Date.parse(one.resetsAt) : null, name = one.label.toLowerCase()
  if (one.advice === 'unknown') return `The ${name} has started again since the last reading. Read again to see it.`
  if (one.advice === 'out') return reset ? `Back in ${span(reset - now)}, on ${when(reset)}.` : 'Waiting for the limit to start again.'
  if (one.advice === 'low') return `Only ${percent(one.left)} of the ${name} is left. Keep it for something small.`
  if (one.advice === 'ease') return `At this pace the ${name} runs out ${when(one.lasts!)}, before it starts again.`
  return one.spare !== null && one.spare >= 5 ? `You are ${percent(one.spare)} under an even pace, so there is room for big jobs.` : 'You are on an even pace. Carry on as you are.'
}

function Limit({ one, now }: { one: LimitReading; now: number }) {
  const known = one.advice !== 'unknown'
  return (
    <li>
      <p><span>{one.label}</span><strong>{known ? `${percent(one.left)} left` : 'Not known'}</strong></p>
      <div className="usage-bar" role="img" aria-label={known ? `${percent(one.used)} used${one.elapsed === null ? '' : `, ${percent(one.elapsed)} of the time gone`}` : 'Not known'}>
        {known ? <i style={{ width: `${one.used}%` }} data-advice={one.advice} /> : null}
        {known && one.elapsed !== null ? <b style={{ left: `${one.elapsed}%` }} /> : null}
      </div>
      {known && one.resetsAt ? <small>{one.advice !== 'out' && one.perDay !== null ? `About ${percent(one.perDay)} a day until it starts again` : 'Starts again'} in {span(Date.parse(one.resetsAt) - now)}</small> : null}
    </li>
  )
}

const total = (work: AiWork) => work.output + work.input
export function AiUsageBoard() {
  const { csrf, signedOut } = useOwner()
  const [data, setData] = useState<{ usage: AiUsage | null; local: boolean } | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [now, setNow] = useState(() => Date.now())
  const load = useCallback(async (again: boolean) => {
    setError(''); setBusy(true)
    try {
      const response = await fetch('/api/admin/ai', again ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-csrf': csrf }, body: '{}' } : { cache: 'no-store' }), next = await response.json()
      if (response.status === 401) return signedOut()
      if (!response.ok) throw new Error(next.error)
      setData(next); setNow(Date.now())
    } catch (cause) { setError(cause instanceof Error && cause.message ? cause.message : 'AI usage could not be loaded.') }
    finally { setBusy(false) }
  }, [csrf, signedOut])
  useEffect(() => { void load(false) }, [load])
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(timer) }, [])

  if (!data) return error ? <p role="alert" className="admin-error">{error}</p> : <p role="status">Loading AI usage…</p>
  const { usage, local } = data
  const again = <button type="button" className="action-button" disabled={busy} onClick={() => void load(local)}><RefreshCw aria-hidden="true" />{busy ? 'Reading…' : local ? 'Read again' : 'Refresh'}</button>
  if (!usage) return <section className="board-panel owner-first"><h2>No figures yet</h2><p>{local ? 'Read them from this Mac.' : 'The Mac has not sent any. Run npm run ai:usage there.'}</p>{again}{error ? <p role="alert" className="admin-error">{error}</p> : null}</section>

  const claude = readTool(usage.claude.limits, now), gemini = readTool(usage.gemini.limits, now)
  const today = usage.local.days.at(-1), biggest = [...usage.local.models].sort((a, b) => b.size - a.size).find((one) => one.size < usage.local.memory * .7)
  const open = [['Claude', claude.advice], ['Gemini', gemini.advice]].filter(([, advice]) => advice === 'go').map(([name]) => name)
  const headline = open.length ? `Use ${open.join(' or ')} now` : usage.local.running && biggest ? 'Use the local models for now' : 'Wait, or keep to small jobs'
  const top = Math.max(1, ...usage.claude.days.map((day) => total(day.main) + total(day.agents)))
  const sum = (part: 'main' | 'agents') => usage.claude.models.reduce((value, one) => value + total(one[part]), 0), main = sum('main'), agents = sum('agents')
  const date = (value: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00`))

  return (
    <div className="usage">
      <div className="usage-now"><h2>{headline}</h2>{again}<p>Read {span(now - Date.parse(usage.at))} ago{local ? ' on this Mac' : ' on the Mac'}.</p></div>
      {error ? <p role="alert" className="admin-error">{error}</p> : null}
      <div className="usage-tools">
        {([['Claude', claude, usage.claude.limits], ['Gemini', gemini, usage.gemini.limits]] as const).map(([name, tool, limits]) => (
          <section key={name} className="board-panel" data-advice={tool.advice}>
            <h3>{name}</h3>
            <p className="usage-word">{words[tool.advice]}</p>
            <p>{sentence(tool.worst, now)}</p>
            <ul>{tool.windows.map((one) => <Limit key={one.label} one={one} now={now} />)}</ul>
            {limits && now - Date.parse(limits.at) > 1_800_000 ? <small>These limits were read {span(now - Date.parse(limits.at))} ago.</small> : null}
            {name === 'Claude' && !usage.claude.signedIn ? <small>To read Claude’s limits automatically, sign in once in Terminal: <code>claude auth login</code></small> : null}
          </section>
        ))}
        <section className="board-panel" data-advice={usage.local.running ? 'go' : 'unknown'}>
          <h3>Local models</h3>
          <p className="usage-word">{usage.local.running ? 'No limit' : 'Not running'}</p>
          <p>{usage.local.running ? `Free and private; only this Mac’s speed counts. ${today?.requests ? `${today.requests} requests today, ${span(today.seconds * 1000)} of work.` : 'Not used today.'}` : 'Open Ollama on the Mac to use them.'}</p>
          <ul className="usage-models">{usage.local.models.map((one) => <li key={one.name}><p><span>{one.name}</span><strong>{(one.size / 1e9).toFixed(1)} GB</strong></p><small>{one.loaded ? 'In memory now' : one.size > usage.local.memory * .7 ? 'Too big for this Mac’s memory' : one.size > usage.local.memory * .5 ? 'Fits, with other apps closed' : 'Fits easily'}</small></li>)}</ul>
        </section>
      </div>
      <p className="admin-muted">The bar is what has been used. The dark line is how much of the time has gone: a bar that stops before it is a slower pace than the limit allows.</p>

      <section className="board-panel">
        <h2>Claude, tokens a day</h2>
        <p className="usage-legend"><span data-part="main">Main conversation</span><span data-part="agents">Subagents</span></p>
        <ol className="usage-days">{usage.claude.days.map((day) => {
          const own = total(day.main), helped = total(day.agents)
          return <li key={day.date} title={`${date(day.date)}: ${short(own)} main, ${short(helped)} subagents`}><span className="sr-only">{date(day.date)}: {short(own)} main, {short(helped)} subagents</span><div aria-hidden="true"><i data-part="agents" style={{ height: `${helped / top * 100}%` }} /><i data-part="main" style={{ height: `${own / top * 100}%` }} /></div><small aria-hidden="true">{date(day.date)}</small></li>
        })}</ol>
        <p>{main + agents ? `In the last 7 days subagents used ${percent(agents / (main + agents) * 100)} of the tokens.` : 'Nothing in the last 7 days.'} New input and answers count; text read again from the cache is in the table.</p>
      </section>

      <section className="board-panel usage-table">
        <h2>Claude by model, last 7 days</h2>
        <div className="board-scroll"><table><thead><tr><th>Model</th><th>Where</th><th>Requests</th><th>Answers</th><th>New input</th><th>From cache</th></tr></thead><tbody>
          {usage.claude.models.flatMap((one) => (['main', 'agents'] as const).filter((part) => one[part].requests).map((part) => <tr key={one.name + part}><td>{one.name}</td><td>{part === 'main' ? 'Main' : 'Subagents'}</td><td>{one[part].requests.toLocaleString('en')}</td><td>{short(one[part].output)}</td><td>{short(one[part].input)}</td><td>{short(one[part].cached)}</td></tr>))}
        </tbody></table></div>
      </section>

      <section className="board-panel usage-table">
        <h2>Gemini and local models by day</h2>
        <div className="board-scroll"><table><thead><tr><th>Day</th><th>Gemini runs</th><th>Local requests</th><th>Local time</th></tr></thead><tbody>
          {usage.gemini.days.map((day, index) => ({ ...day, local: usage.local.days[index] })).filter((day) => day.runs || day.local?.requests).reverse().map((day) => <tr key={day.date}><td>{date(day.date)}</td><td>{day.runs}</td><td>{day.local?.requests ?? 0}</td><td>{day.local?.seconds ? span(day.local.seconds * 1000) : 'None'}</td></tr>)}
        </tbody></table></div>
        <p className="admin-muted">Antigravity does not keep token counts in a form that can be read here, so Gemini is counted in runs. Claude covers Claude Code on this Mac; chats on claude.ai count toward the limits above, not the tokens.</p>
      </section>
    </div>
  )
}
