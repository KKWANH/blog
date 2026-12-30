import countries from 'i18n-iso-countries'
import countriesAtlas from 'world-atlas/countries-110m.json'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { visitedCities } from '@/contents/travel/cities'

export const dynamic = 'force-static'

const topology = countriesAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
const point = ([lon, lat]: number[]) => [((lon + 180) / 360) * 1440, ((84 - lat) / 180) * 720]

function ring(points: number[][]) {
  let previous: number | null = null
  return points.map((coordinates) => {
    const [x, y] = point(coordinates), jump = previous !== null && Math.abs(coordinates[0] - previous) > 180
    const command = previous === null || jump ? 'M' : 'L'
    previous = coordinates[0]
    return `${command}${x.toFixed(1)} ${y.toFixed(1)}`
  }).join('')
}

/** The desktop picture on the home page: the places from contents/travel, on a flat map. */
export function GET() {
  const visited = new Set(visitedCities.map((city) => countries.alpha2ToNumeric(city.countryCode)))
  const land = { visited: '', other: '' }
  for (const country of feature(topology, topology.objects.countries).features) {
    const id = String(country.id ?? '').padStart(3, '0'), geometry = country.geometry
    if (id === '010') continue
    const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.type === 'MultiPolygon' ? geometry.coordinates.flat() : []
    land[visited.has(id) ? 'visited' : 'other'] += rings.map(ring).join('')
  }
  const dots = visitedCities.map((city) => {
    const [x, y] = point([city.lng, city.lat])
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${city.level === 'lived-there' ? 3.4 : 1.5}"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 570"><g stroke="#f4f5f7" stroke-width=".7" stroke-linejoin="round"><path fill="#e3e6ea" d="${land.other}"/><path fill="#ffe08a" d="${land.visited}"/></g><g fill="#c8321b">${dots}</g></svg>`
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' } })
}
