/** What a request itself tells about a visitor: rough place, kind of device, language. The IP address is not read here. */
const text = (value: string | null, most = 60) => {
  if (!value) return ''
  let read = value
  // Vercel escapes the name, Cloudflare sends UTF-8 bytes that arrive as one character each.
  try {
    if (/%[0-9A-F]{2}/i.test(value)) read = decodeURIComponent(value)
    else if (/^[\0-\xff]*$/.test(value)) { const bytes = Buffer.from(value, 'latin1').toString('utf8'); if (!bytes.includes('\ufffd')) read = bytes }
  } catch {}
  return read.replace(/[^\p{L}\p{M}\p{N} .,'’()-]/gu, '').trim().slice(0, most)
}
/** About 10 km: enough for a dot on the map, not for an address. */
const degree = (value: string | null, most: number) => { const number = value ? Number(value) : NaN; return Number.isFinite(number) && Math.abs(number) <= most ? Math.round(number * 10) / 10 : undefined }

/** The site is behind Cloudflare, so Vercel's own location headers describe Cloudflare's server. They count only without it. */
export function visitorPlace(headers: Headers) {
  const from = headers.has('cf-ray') ? { country: 'cf-ipcountry', region: 'cf-region', city: 'cf-ipcity', la: 'cf-iplatitude', lo: 'cf-iplongitude' } : { country: 'x-vercel-ip-country', region: 'x-vercel-ip-country-region', city: 'x-vercel-ip-city', la: 'x-vercel-ip-latitude', lo: 'x-vercel-ip-longitude' }
  const country = (headers.get(from.country) ?? '').toUpperCase()
  return { country: /^[A-Z]{2}$/.test(country) && country !== 'XX' ? country : 'ZZ', region: text(headers.get(from.region)), city: text(headers.get(from.city)), la: degree(headers.get(from.la), 90), lo: degree(headers.get(from.lo), 180) }
}
export function visitorDevice(headers: Headers) {
  const agent = headers.get('user-agent') ?? '', has = (pattern: RegExp) => pattern.test(agent)
  return {
    device: has(/ipad|tablet/i) ? 'Tablet' : headers.get('sec-ch-ua-mobile') === '?1' || has(/mobile|iphone|android/i) ? 'Mobile' : 'Desktop',
    browser: has(/linkedinapp/i) ? 'LinkedIn app' : has(/instagram/i) ? 'Instagram app' : has(/kakaotalk/i) ? 'KakaoTalk' : has(/edg/i) ? 'Edge' : has(/samsungbrowser/i) ? 'Samsung Internet' : has(/opr\//i) ? 'Opera' : has(/firefox|fxios/i) ? 'Firefox' : has(/chrome|crios/i) ? 'Chrome' : has(/safari/i) ? 'Safari' : 'Other',
    os: has(/iphone|ipad/i) ? 'iOS' : has(/android/i) ? 'Android' : has(/windows/i) ? 'Windows' : has(/cros/i) ? 'ChromeOS' : has(/mac os/i) ? 'macOS' : has(/linux/i) ? 'Linux' : 'Other',
    language: (/^[a-z]{2}/i.exec(headers.get('accept-language') ?? '')?.[0] ?? '').toLowerCase(),
  }
}
export const isRobot = (headers: Headers) => { const agent = headers.get('user-agent') ?? ''; return !agent || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|facebookexternalhit|embedly|scrap/i.test(agent) }
