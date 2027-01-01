'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { Visit } from '@/lib/visit-log'

export const HOUR = 3_600_000, DAY = 86_400_000
const plural = (count: number, word = 'visit') => `${count} ${word}${count === 1 ? '' : 's'}`
const press = (action: () => void) => (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); action() } }
/** Drawings are made in real pixels, so text stays the same size on a phone and on a big screen. */
export function useWidth() {
  const box = useRef<HTMLDivElement>(null), [width, setWidth] = useState(900)
  useEffect(() => { const watch = new ResizeObserver(([entry]) => setWidth(Math.max(260, entry.contentRect.width))); watch.observe(box.current!); return () => watch.disconnect() }, [])
  return [box, width] as const
}

/* ── Over time: hover to read, press a bar or drag across several to look at that time only ── */
export function Timeline({ all, shown, from, to, chosen, choose }: { all: Visit[]; shown: Visit[]; from: number; to: number; chosen: [number, number] | null; choose: (range: [number, number] | null) => void }) {
  const [box, width] = useWidth(), [over, setOver] = useState<number | null>(null), [drag, setDrag] = useState<[number, number] | null>(null)
  const step = to - from <= DAY * 1.1 ? HOUR : to - from <= DAY * 8 ? HOUR * 6 : DAY, bins = Math.ceil((to - from) / step)
  const count = (visits: Visit[]) => { const list = Array(bins).fill(0) as number[]; for (const { start } of visits) { const bin = Math.floor((start - from) / step); if (bin >= 0 && bin < bins) list[bin]++ } return list }
  const back = count(all), front = count(shown), top = Math.ceil(Math.max(4, ...back) / 2) * 2, height = 190, base = height - 26, left = 28, each = (width - left) / bins
  const y = (value: number) => base - value / top * (base - 14)
  // On big screens the page is zoomed: the pointer is in screen pixels, the drawing is not.
  const at = (event: PointerEvent) => { const seen = box.current!.getBoundingClientRect(); return Math.min(bins - 1, Math.max(0, Math.floor(((event.clientX - seen.left) / (seen.width / width) - left) / each))) }
  const range = drag ? [Math.min(...drag), Math.max(...drag)] : chosen ? [Math.floor((chosen[0] - from) / step), Math.ceil((chosen[1] - from) / step) - 1] : null
  const name = (bin: number) => new Date(from + bin * step).toLocaleString('en-GB', step === DAY ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const some = step === DAY || step === HOUR ? 1 : 4, every = Math.ceil(64 / each / some) * some, tick = (bin: number) => new Date(from + bin * step).toLocaleString('en-GB', step === HOUR ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' })
  const pick = (a: number, b: number) => choose([from + a * step, from + (b + 1) * step])
  return (
    <div ref={box} className="board-chart">
      <svg width={width} height={height} role="group" aria-label="Visits over time"
        onMouseDown={(event) => event.preventDefault()}
        onPointerDown={(event) => { if (event.button) return; event.currentTarget.setPointerCapture(event.pointerId); setDrag([at(event), at(event)]) }}
        onPointerMove={(event) => { setOver(at(event)); if (drag) setDrag([drag[0], at(event)]) }} onPointerLeave={() => setOver(null)} onPointerCancel={() => setDrag(null)}
        onPointerUp={() => { if (!drag) return; const [a, b] = [Math.min(...drag), Math.max(...drag)]; setDrag(null); if (range && chosen && a === b && Math.floor((chosen[0] - from) / step) === a && chosen[1] - chosen[0] === step) choose(null); else pick(a, b) }}>
        {[0, .5, 1].map((part) => <g key={part}><line className="board-line" x1={left} x2={width} y1={y(top * part)} y2={y(top * part)} /><text x={left - 7} y={y(top * part) + 4} textAnchor="end">{Math.round(top * part)}</text></g>)}
        {range ? <rect className="board-brush" x={left + range[0] * each} y={4} width={(range[1] - range[0] + 1) * each} height={base - 4} rx={4} /> : null}
        {back.map((value, bin) => {
          const x = left + bin * each + Math.min(2, each * .12), wide = Math.max(1, each - Math.min(4, each * .24))
          return <g key={bin} tabIndex={value ? 0 : -1} role="button" aria-label={`${name(bin)}, ${plural(value)}`} onFocus={() => setOver(bin)} onBlur={() => setOver(null)} onKeyDown={press(() => pick(bin, bin))}>
            {value ? <rect className="board-faint" x={x} y={y(value)} width={wide} height={base - y(value)} rx={Math.min(3, wide / 3)} /> : null}
            {front[bin] ? <rect className="board-mark" data-over={over === bin} x={x} y={y(front[bin])} width={wide} height={base - y(front[bin])} rx={Math.min(3, wide / 3)} /> : null}
            {bin % every === 0 && left + bin * each + 44 < width ? <text x={x} y={height - 7}>{tick(bin)}</text> : null}
          </g>
        })}
      </svg>
      {over !== null ? <p className="board-tip" style={{ left: Math.min(width - 90, Math.max(90, left + (over + .5) * each)) }}><strong>{name(over)}</strong>{plural(front[over])}{front[over] !== back[over] ? ` of ${back[over]}` : ''}</p> : null}
    </div>
  )
}

/* ── Where from: one dot for each town, or for the country when the town is not known ── */
type Country = { name: string; path: string; middle: [number, number] }
const other: Record<string, string> = { US: 'United States of America', CZ: 'Czechia', BA: 'Bosnia and Herz.', DO: 'Dominican Rep.', CD: 'Dem. Rep. Congo', CF: 'Central African Rep.', GQ: 'Eq. Guinea', SS: 'S. Sudan', MK: 'Macedonia', TR: 'Turkey', CI: "Côte d'Ivoire", MM: 'Myanmar', SZ: 'eSwatini', PS: 'Palestine', FK: 'Falkland Is.', SB: 'Solomon Is.' }
/** Too small for this map. */
const tiny: Record<string, [number, number]> = { SG: [103.8, 1.35], HK: [114.2, 22.3], MO: [113.5, 22.2], MT: [14.4, 35.9], LI: [9.5, 47.2], MC: [7.4, 43.7], AD: [1.5, 42.5], BH: [50.5, 26], MU: [57.5, -20.3], MV: [73.5, 4.2] }
const regions = new Intl.DisplayNames(['en'], { type: 'region' })
export const countryName = (code: string) => { if (!/^[A-Z]{2}$/.test(code) || code === 'ZZ') return 'Not known'; try { return regions.of(code) ?? code } catch { return code } }
export const flag = (code: string) => /^[A-Z]{2}$/.test(code) && code !== 'ZZ' ? String.fromCodePoint(...[...code].map((letter) => 0x1f1a5 + letter.charCodeAt(0))) : ''
/** West, north, east, south, and how much narrower a degree is there than at the equator. */
const views = { World: [-150, 74, 180, -50, .9], Europe: [-12, 62, 34, 35, .66], Asia: [92, 48, 150, -8, .93] } as const

async function countries(): Promise<Country[]> {
  const [{ feature }, { default: atlas }] = await Promise.all([import('topojson-client'), import('world-atlas/countries-50m.json')])
  const map = atlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
  return feature(map, map.objects.countries).features.filter((one) => one.properties.name !== 'Antarctica').map(({ properties, geometry }) => {
    const shapes = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : []) as number[][][][]
    // Land that crosses the date line would draw a stripe over the whole map.
    const rings = shapes.map(([ring]) => ring.some(([x]) => x > 170) && ring.some(([x]) => x < -170) ? ring.map(([x, y]) => [x < 0 ? x + 360 : x, y]) : ring), largest = rings.reduce((a, b) => b.length > a.length ? b : a, rings[0] ?? [])
    const xs = largest.map(([x]) => x), ys = largest.map(([, y]) => y)
    return { name: properties.name, middle: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], path: rings.map((ring) => ring.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(2)} ${(-y).toFixed(2)}`).join('') + 'Z').join('') }
  })
}
export type Place = { key: string; dim: 'city' | 'country'; value: string; label: string; country: string; at: [number, number] | null; count: number }
export function WorldMap({ visits, chosen, choose }: { visits: Visit[]; chosen: string | null; choose: (dim: 'city' | 'country', value: string) => void }) {
  const [box, width] = useWidth(), [land, setLand] = useState<Country[]>([]), [view, setView] = useState<keyof typeof views>('World'), [over, setOver] = useState<Place | null>(null)
  useEffect(() => { let here = true; countries().then((list) => { if (here) setLand(list) }, () => {}); return () => { here = false } }, [])
  const places = useMemo(() => {
    const found = new Map<string, Place>(), middle = (code: string) => { const name = other[code] ?? countryName(code); return tiny[code] ?? land.find((one) => one.name === name)?.middle ?? null }
    for (const one of visits) {
      const dim = one.city ? 'city' : 'country', value = one.city ? `${one.city}|${one.country}` : one.country || 'ZZ', known = found.get(value)
      if (known) { known.count++; continue }
      found.set(value, { key: value, dim, value, label: one.city ? `${one.city}, ${countryName(one.country)}` : countryName(one.country), country: one.country, at: one.city && one.la !== null && one.lo !== null ? [one.lo, one.la] : middle(one.country), count: 1 })
    }
    return [...found.values()].sort((a, b) => b.count - a.count)
  }, [visits, land])
  const [west, north, east, south, narrow] = views[view], tall = Math.min(430, width * (view === 'World' ? .42 : .62)), scale = Math.min(width / (east - west) / narrow, tall / (north - south)), x = (width / scale / narrow - (east - west)) / 2, y = (tall / scale - (north - south)) / 2
  const across = (degrees: number) => (degrees - west + x) * scale * narrow
  const seen = new Set(visits.map((one) => other[one.country] ?? countryName(one.country))), most = Math.max(1, ...places.map((one) => one.count)), lost = places.filter((one) => !one.at).reduce((sum, one) => sum + one.count, 0)
  return (
    <div ref={box} className="board-chart board-map">
      <div className="board-choice" role="group" aria-label="Part of the map">{(Object.keys(views) as Array<keyof typeof views>).map((name) => <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>)}</div>
      <svg width={width} height={tall} role="group" aria-label="Where visitors were">
        <g transform={`scale(${scale * narrow} ${scale}) translate(${-west + x} ${north + y})`}>{land.map((one, index) => <path key={index} d={one.path} data-seen={seen.has(one.name)} />)}</g>
        {places.filter((one) => one.at).map((one) => {
          const cx = across(one.at![0]), cy = (north - one.at![1] + y) * scale, pick = () => choose(one.dim, one.value)
          return <circle key={one.key} cx={cx} cy={cy} r={5 + Math.sqrt(one.count / most) * Math.min(13, width / 50)} data-chosen={chosen === one.value} tabIndex={0} role="button" aria-label={`${one.label}, ${plural(one.count)}`} onClick={pick} onKeyDown={press(pick)} onPointerEnter={() => setOver(one)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(one)} onBlur={() => setOver(null)} />
        })}
      </svg>
      {over?.at ? <p className="board-tip" style={{ left: Math.min(width - 90, Math.max(90, across(over.at[0]))), top: Math.max(0, (north - over.at[1] + y) * scale - 66) }}><strong>{over.label}</strong>{plural(over.count)}</p> : null}
      {lost ? <p className="board-note">{plural(lost)} without a known place.</p> : null}
    </div>
  )
}

/* ── Paths: where people came from and the first pages they opened. Point at one to follow those visits only ── */
type Node = { id: string; column: number; label: string; ids: Set<string>; y: number; height: number }
export function Flow({ visits, source, title, chosen, choose }: { visits: Visit[]; source: (visit: Visit) => string; title: (path: string) => string; chosen: Record<string, string>; choose: (column: number, value: string) => void }) {
  const [box, width] = useWidth(), [over, setOver] = useState<Node | null>(null)
  const columns = width < 560 ? 3 : width < 820 ? 4 : 5, tall = 340, gap = 12, bar = 10
  const { nodes, routes } = useMemo(() => {
    const routes = visits.map((visit) => ({ id: visit.id, stops: [source(visit), ...visit.steps.slice(0, columns - 1).map((one) => one.p)] })), nodes: Node[] = []
    for (let column = 0; column < columns; column++) {
      const groups = new Map<string, Set<string>>()
      for (const { id, stops } of routes) if (stops[column]) (groups.get(stops[column]) ?? groups.set(stops[column], new Set()).get(stops[column])!).add(id)
      const sorted = [...groups].sort((a, b) => b[1].size - a[1].size), rest = sorted.splice(sorted.length > 7 ? 6 : 7), unit = (tall - 26 - gap * 7) / Math.max(1, visits.length)
      if (rest.length) sorted.push(['Other', new Set(rest.flatMap(([, ids]) => [...ids]))])
      let y = 26
      for (const [label, ids] of sorted) { const height = Math.max(3, ids.size * unit); nodes.push({ id: `${column}|${label}`, column, label, ids, y, height }); y += height + gap }
    }
    return { nodes, routes }
  }, [visits, source, columns])
  const nodeOf = useMemo(() => { const map = new Map<string, Node>(); for (const node of nodes) for (const id of node.ids) map.set(`${node.column}|${id}`, node); return map }, [nodes])
  const label = width < 560 ? 92 : 150, space = (width - label - bar) / Math.max(1, columns - 1), x = (column: number) => column * space
  const links = useMemo(() => {
    const all = new Map<string, { from: Node; to: Node; ids: string[] }>()
    for (const { id, stops } of routes) for (let column = 0; column < stops.length - 1; column++) {
      const from = nodeOf.get(`${column}|${id}`)!, to = nodeOf.get(`${column + 1}|${id}`)!, key = `${from.id}>${to.id}`
      ;(all.get(key) ?? all.set(key, { from, to, ids: [] }).get(key)!).ids.push(id)
    }
    const out = new Map<string, number>(), into = new Map<string, number>()
    return [...all.values()].sort((a, b) => a.from.y - b.from.y || a.to.y - b.to.y).map((link) => {
      const thick = link.ids.length / link.from.ids.size * link.from.height, end = link.ids.length / link.to.ids.size * link.to.height, a = out.get(link.from.id) ?? 0, b = into.get(link.to.id) ?? 0
      out.set(link.from.id, a + thick); into.set(link.to.id, b + end)
      return { ...link, thick, y1: link.from.y + a, y2: link.to.y + b }
    })
  }, [routes, nodeOf])
  if (!visits.length) return <p className="board-empty" ref={box as never}>No visits in this selection.</p>
  return (
    <div ref={box} className="board-chart board-flow" data-over={Boolean(over)}>
      <svg width={width} height={tall} role="group" aria-label="Paths through the site">
        {Array.from({ length: columns }, (_, column) => <text key={column} className="board-head-text" x={x(column)} y={12}>{column === 0 ? 'Came from' : column === 1 ? 'First page' : column === 2 ? 'Second' : column === 3 ? 'Third' : 'Fourth'}</text>)}
        {links.map((link) => {
          const x1 = x(link.from.column) + bar, x2 = x(link.to.column), mid = (x1 + x2) / 2, part = over ? link.ids.filter((id) => over.ids.has(id)).length / link.ids.length : 0
          const ribbon = (size: number) => { const a = link.thick * size, b = link.thick * size; return `M${x1} ${link.y1}C${mid} ${link.y1} ${mid} ${link.y2} ${x2} ${link.y2}V${link.y2 + b}C${mid} ${link.y2 + b} ${mid} ${link.y1 + a} ${x1} ${link.y1 + a}Z` }
          return <g key={`${link.from.id}>${link.to.id}`}><path d={ribbon(1)} /><title>{`${link.from.column ? title(link.from.label) : link.from.label} to ${title(link.to.label)}: ${plural(link.ids.length)}`}</title>{part ? <path className="board-follow" d={ribbon(part)} /> : null}</g>
        })}
        {nodes.map((node) => {
          const pick = () => { if (node.label !== 'Other') choose(node.column, node.label) }, name = node.column ? title(node.label) : node.label, share = over ? [...node.ids].filter((id) => over.ids.has(id)).length : node.ids.size, most = Math.floor(label / 7.4) - String(share).length - 1
          return <g key={node.id} className="board-node" data-chosen={chosen[`step${node.column}`] === node.label} data-off={!share} tabIndex={0} role="button" aria-label={`${name}, ${plural(node.ids.size)}`} onClick={pick} onKeyDown={press(pick)} onPointerEnter={() => setOver(node)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(node)} onBlur={() => setOver(null)}>
            <rect className="board-hit" x={x(node.column) - 4} y={node.y - 5} width={label + 10} height={Math.max(20, node.height + 10)} />
            <rect x={x(node.column)} y={node.y} width={bar} height={node.height} rx={2} />
            <text x={x(node.column) + bar + 6} y={node.y + Math.max(5, node.height / 2) + 4}>{name.length > most ? `${name.slice(0, most - 1)}…` : name}<tspan dx={5}>{share}</tspan></text>
          </g>
        })}
      </svg>
    </div>
  )
}

/* ── When: weekday against hour, in the clock of this computer ── */
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const weekHour = (visit: Visit) => { const at = new Date(visit.start); return `${weekdays[(at.getDay() + 6) % 7]} ${String(at.getHours()).padStart(2, '0')}:00` }
export function WeekHours({ visits, chosen, choose }: { visits: Visit[]; chosen: string | null; choose: (value: string) => void }) {
  const counts = new Map<string, number>()
  for (const visit of visits) counts.set(weekHour(visit), (counts.get(weekHour(visit)) ?? 0) + 1)
  const most = Math.max(1, ...counts.values())
  return (
    <div className="board-hours" role="group" aria-label="Visits by weekday and hour">
      {weekdays.map((day) => [<span key={day}>{day}</span>, ...Array.from({ length: 24 }, (_, hour) => { const key = `${day} ${String(hour).padStart(2, '0')}:00`, value = counts.get(key) ?? 0; return <button key={key} type="button" disabled={!value} aria-pressed={chosen === key} aria-label={`${key}, ${plural(value)}`} title={`${key}: ${plural(value)}`} style={{ '--heat': value ? .18 + value / most * .82 : 0 } as never} onClick={() => choose(key)} /> })])}
      <span />{Array.from({ length: 24 }, (_, hour) => <small key={hour}>{hour % 6 ? '' : String(hour).padStart(2, '0')}</small>)}
    </div>
  )
}
