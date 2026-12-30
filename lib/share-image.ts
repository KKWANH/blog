import { absoluteUrl } from '@/lib/site'

/** The picture shown when a page's link is shared; drawn at build time by app/og/[...path]/route.tsx. */
export function shareImage(href: string, alt: string) {
  return { url: absoluteUrl(`/og${href === '/' ? '/home' : href}.png`), width: 1200, height: 630, alt }
}
