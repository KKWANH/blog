import countries from 'i18n-iso-countries'
import countriesAtlas from 'world-atlas/countries-110m.json'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { visitedCities } from '@/contents/travel/cities'

export const dynamic = 'force-static'

const topology = countriesAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
// Whole numbers on a 2880-wide sheet and relative steps keep the file small.
const point = ([lon, lat]: number[]) => [Math.round(((lon + 180) / 360) * 2880), Math.round(((84 - lat) / 180) * 1440)]

function ring(points: number[][]) {
  let longitude: number | null = null, at = [0, 0], path = ''
  for (const coordinates of points) {
    const next = point(coordinates), jump = longitude !== null && Math.abs(coordinates[0] - longitude) > 180
    if (longitude === null || jump) path += `M${next[0]} ${next[1]}`
    else if (next[0] !== at[0] || next[1] !== at[1]) path += `l${next[0] - at[0]} ${next[1] - at[1]}`
    longitude = coordinates[0]
    at = next
  }
  return path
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
    return `<circle cx="${x}" cy="${y}" r="${city.level === 'lived-there' ? 7 : 3}"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2880 1140"><g stroke="#f4f5f7" stroke-width="1.4" stroke-linejoin="round"><path fill="#e3e6ea" d="${land.other}"/><path fill="#ffe08a" d="${land.visited}"/></g><g fill="#c8321b">${dots}</g></svg>`
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' } })
}
