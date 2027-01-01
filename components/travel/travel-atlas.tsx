'use client'

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import dynamic from 'next/dynamic'
import { ArrowLeft, ArrowRight, Camera, Minus, Plus, RotateCcw, Search } from 'lucide-react'
import { Sticker } from '@/components/desktop/sticker'
import { MapBoundary } from './map-boundary'
import { globePalette, levelConfig, StayLevel, type MapUnit, type TravelCity } from './travel-types'
import type { GlobeHandle } from './travel-globe'
import { PhotoGallery } from '@/components/photo-gallery'
import { useMotion } from '@/components/motion-provider'
import type { TravelGallery } from '@/lib/travel-galleries'

const TravelGlobe = dynamic(() => import('./travel-globe').then((module) => module.TravelGlobe), {
  ssr: false,
  loading: () => <div className="globe-loading" role="status">Turning the globe…</div>,
})

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const byName = (a: TravelCity, b: TravelCity) => a.city.localeCompare(b.city, 'en')
const longestFirst = (a: TravelCity, b: TravelCity) => levelConfig[b.level].priority - levelConfig[a.level].priority || byName(a, b)
const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`
type Selection = { kind: 'place'; id: string } | { kind: 'country'; code: string } | null

export function TravelAtlas({ places, galleries }: { places: TravelCity[]; galleries: Record<string, TravelGallery[]> }) {
  const { enabled: motion } = useMotion()
  const [selection, setSelection] = useState<Selection>(null)
  const [mapUnit, setMapUnit] = useState<MapUnit>('country')
  const [query, setQuery] = useState('')
  const globe = useRef<GlobeHandle>(null), heading = useRef<HTMLHeadingElement>(null), panel = useRef<HTMLDivElement>(null)
  const inputId = useId()

  const photoPlaceIds = useMemo(() => new Set(Object.keys(galleries).filter((id) => galleries[id]?.length)), [galleries])
  // Stepping runs west to east, so "next" follows the globe's own turn.
  const journey = useMemo(() => [...places].sort((a, b) => a.lng - b.lng), [places])
  const lived = useMemo(() => places.filter((place) => place.level === StayLevel.LivedThere), [places])
  const countries = useMemo(() => {
    const groups = new Map<string, TravelCity[]>()
    for (const place of places) groups.set(place.countryCode, [...groups.get(place.countryCode) ?? [], place])
    return [...groups].map(([code, list]) => ({ code, name: list[0].country, places: list.sort(longestFirst) }))
      .sort((a, b) => b.places.length - a.places.length || a.name.localeCompare(b.name, 'en'))
  }, [places])

  const place = selection?.kind === 'place' ? places.find((candidate) => candidate.id === selection.id) ?? null : null
  const country = countries.find((entry) => entry.code === (selection?.kind === 'country' ? selection.code : place?.countryCode)) ?? null
  const term = normalize(query)
  const matches = term ? places.filter((candidate) => normalize(`${candidate.city} ${candidate.country}`).includes(term)).sort(byName) : []

  // Deep links: /travel?place=<id> opens that place, as /photography links do.
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('place')
    if (id && places.some((candidate) => candidate.id === id)) setSelection({ kind: 'place', id })
  }, [places])
  useEffect(() => {
    const url = new URL(location.href)
    if (place) url.searchParams.set('place', place.id)
    else url.searchParams.delete('place')
    if (url.href !== location.href) history.replaceState(history.state, '', url)
  }, [place])

  function show(next: Selection, focus = true) {
    setSelection(next)
    setQuery('')
    requestAnimationFrame(() => {
      panel.current?.scrollTo({ top: 0 })
      if (matchMedia('(max-width: 860px)').matches) panel.current?.closest('.window-body')?.scrollTo({ top: 0 })
      if (focus) heading.current?.focus({ preventScroll: true })
    })
  }
  const back = () => show(place && selection ? { kind: 'country', code: place.countryCode } : null)
  function step(direction: number) {
    if (!place) return
    const index = journey.findIndex((candidate) => candidate.id === place.id)
    show({ kind: 'place', id: journey[(index + direction + journey.length) % journey.length].id })
  }
  function keys(event: KeyboardEvent) {
    if (event.key !== 'Escape' || document.querySelector('[role="dialog"]')) return
    if (query) setQuery('')
    else if (selection) back()
  }

  const row = (candidate: TravelCity, detail: string) => (
    <li key={candidate.id}>
      <button type="button" aria-current={candidate.id === place?.id || undefined} onClick={() => show({ kind: 'place', id: candidate.id })}>
        <i className="atlas-dot" style={{ background: globePalette[candidate.level] }} aria-hidden="true" />
        <span>{candidate.city}</span>
        {photoPlaceIds.has(candidate.id) ? <Camera role="img" aria-label="Has photographs" /> : null}
        <small>{detail}</small>
      </button>
    </li>
  )

  return (
    <div className="atlas-stage" onKeyDown={keys}>
      <div className="atlas-globe">
        <MapBoundary>
          <TravelGlobe
            ref={globe}
            places={places}
            mapUnit={mapUnit}
            activeId={place?.id ?? null}
            activeCountry={country?.code ?? null}
            photoPlaceIds={photoPlaceIds}
            motion={motion}
            onSelectPlace={(id) => show(id ? { kind: 'place', id } : null, false)}
            onSelectCountry={(code) => show(code ? { kind: 'country', code } : null, false)}
          />
        </MapBoundary>
        <div className="atlas-key">
          <div className="atlas-unit" role="group" aria-label="Show on the globe">
            <button type="button" aria-pressed={mapUnit === 'country'} onClick={() => setMapUnit('country')}>Countries</button>
            <button type="button" aria-pressed={mapUnit === 'city'} onClick={() => setMapUnit('city')}>Cities</button>
          </div>
          <ul aria-label="Longest stay">
            {Object.values(StayLevel).map((level) => <li key={level}><i className="atlas-dot" style={{ background: globePalette[level] }} aria-hidden="true" />{levelConfig[level].label}</li>)}
          </ul>
        </div>
        <div className="atlas-controls" role="group" aria-label="Globe view">
          <button type="button" aria-label="Zoom in" onClick={() => globe.current?.zoomIn()}><Plus aria-hidden="true" /></button>
          <button type="button" aria-label="Zoom out" onClick={() => globe.current?.zoomOut()}><Minus aria-hidden="true" /></button>
          <button type="button" aria-label="Show the whole globe" onClick={() => { show(null, false); globe.current?.reset() }}><RotateCcw aria-hidden="true" /></button>
        </div>
      </div>

      <div className="atlas-panel" ref={panel}>
        <div className="atlas-finder" role="search">
          <label htmlFor={inputId} className="sr-only">Find a place</label>
          <Search aria-hidden="true" />
          <input id={inputId} type="search" placeholder="Find a place" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter' && matches[0]) show({ kind: 'place', id: matches[0].id }) }} />
          <span className="sr-only" role="status">{term ? count(matches.length, 'place found', 'places found') : ''}</span>
        </div>

        {term ? (
          <section aria-label="Search results">
            {matches.length ? <ul className="atlas-list">{matches.slice(0, 30).map((match) => row(match, match.country))}</ul> : <p className="atlas-note">No place matches “<span data-value>{query}</span>”.</p>}
          </section>
        ) : country ? (
          <>
            <button type="button" className="atlas-back" onClick={back}><ArrowLeft aria-hidden="true" />{place ? country.name : 'All countries'}</button>
            <h1 ref={heading} tabIndex={-1}>{place?.city ?? country.name}</h1>
            <p className="atlas-lead">{place ? levelConfig[place.level].label : count(country.places.length, 'place', 'places')}</p>
            {place ? (galleries[place.id] ?? []).map((gallery) => (
              <section key={gallery.id} className="atlas-gallery" aria-label={gallery.title}>
                <h2>{gallery.title}</h2>
                {gallery.date ? <p>{gallery.date}</p> : null}
                {gallery.summary ? <p>{gallery.summary}</p> : null}
                <PhotoGallery photographs={gallery.photos} />
              </section>
            )) : null}
            {place ? (
              <nav className="atlas-steps" aria-label="Nearest places by longitude">
                <button type="button" onClick={() => step(-1)}><ArrowLeft aria-hidden="true" />Go west</button>
                <button type="button" onClick={() => step(1)}>Go east<ArrowRight aria-hidden="true" /></button>
              </nav>
            ) : null}
            {place && country.places.length > 1 ? <h2>In {country.name}</h2> : null}
            {!place || country.places.length > 1 ? <ul className="atlas-list">{country.places.map((entry) => row(entry, levelConfig[entry.level].label))}</ul> : null}
          </>
        ) : (
          <>
            <Sticker name="globe" className="atlas-sticker" />
            <h1 ref={heading} tabIndex={-1}>Places I&apos;ve been</h1>
            <p className="atlas-lead">{places.length} towns and cities in {countries.length} countries. {lived.length} of the towns have been home.</p>
            <h2>Where I&apos;ve lived</h2>
            <ul className="atlas-list">{[...lived].sort(byName).map((entry) => row(entry, entry.country))}</ul>
            <h2>Countries</h2>
            <ul className="atlas-list">
              {countries.map((entry) => (
                <li key={entry.code}>
                  <button type="button" onClick={() => show({ kind: 'country', code: entry.code })}>
                    <i className="atlas-dot" style={{ background: globePalette[entry.places[0].level] }} aria-hidden="true" />
                    <span>{entry.name}</span><small>{count(entry.places.length, 'place', 'places')}</small>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
