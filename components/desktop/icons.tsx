import type { ReactNode } from 'react'

/**
 * Desktop icons in the note folders' language (components/notes-app/icons.tsx): flat shapes, two tones,
 * no outlines. A darker shape always sits behind a lighter one.
 */
function Icon({ children }: { children: ReactNode }) {
  return <svg className="desk-icon" viewBox="0 0 96 80" aria-hidden="true">{children}</svg>
}

const AboutIcon = () => (
  <Icon>
    <path d="M42 2h12v12H42Z" fill="#7a5bd6" />
    <rect x="16" y="9" width="64" height="66" rx="9" fill="#8f74e0" />
    <rect x="16" y="9" width="64" height="61" rx="9" fill="#b7a2f5" />
    <rect x="24" y="21" width="48" height="41" rx="6" fill="#f3eeff" />
    <path d="M30 62c0-12 7-18 18-18s18 6 18 18Z" fill="#2c3550" />
    <circle cx="48" cy="38" r="11" fill="#ffd9bd" />
    <path d="M36 38c-3-12 4-17 13-16 9 0 14 6 11 16-1-6-5-8-10-8-6 1-12 1-14 8Z" fill="#35302f" />
    <g fill="none" stroke="#35302f" strokeWidth="1.6"><circle cx="43.6" cy="40" r="3.4" /><circle cx="52.4" cy="40" r="3.4" /></g>
    <rect x="41" y="13" width="14" height="4" rx="2" fill="#7a5bd6" />
  </Icon>
)
const MapIcon = () => (
  <Icon>
    <path d="m8 22 26-10v54L8 76Z" fill="#5fc48f" /><path d="m34 12 28 10v54L34 66Z" fill="#8bdcae" /><path d="m62 22 26-10v54L62 76Z" fill="#5fc48f" />
    <path d="m8 52 26-13 28 13 26-13v13L62 65 34 52 8 65Z" fill="#8cc8ff" /><path d="m34 39 28 13v13L34 52Z" fill="#b5dcff" />
    <path d="M18 34c10-6 14 4 24 1" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
    <path d="M59 47S44 32 44 21a15 15 0 0 1 30 0c0 11-15 26-15 26Z" fill="#ee5a3d" /><path d="M59 47S74 32 74 21A15 15 0 0 0 59 6Z" fill="#d1452a" /><circle cx="59" cy="21" r="6" fill="#fff" />
  </Icon>
)
const CvIcon = () => (
  <Icon>
    <path d="M24 6h40l14 14v49a7 7 0 0 1-7 7H24a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7Z" fill="#c3cedd" />
    <path d="M24 3h36l18 18v45a7 7 0 0 1-7 7H24a7 7 0 0 1-7-7V10a7 7 0 0 1 7-7Z" fill="#fff" />
    <path d="M60 3v11a7 7 0 0 0 7 7h11Z" fill="#d6dfeb" />
    <rect x="25" y="12" width="17" height="19" rx="4" fill="#5b9bff" /><circle cx="33.5" cy="19" r="4" fill="#fff" /><path d="M27 31c0-9 13-9 13 0Z" fill="#fff" />
    <path d="M47 18h9M47 27h21M27 41h42M27 50h42M27 59h26" stroke="#c3cedd" strokeWidth="4" strokeLinecap="round" />
  </Icon>
)
const CardIcon = () => (
  <Icon>
    <rect x="15" y="10" width="72" height="46" rx="6" fill="#2f7d5b" transform="rotate(7 51 33)" />
    <rect x="7" y="23" width="74" height="48" rx="6" fill="#dccfae" /><rect x="7" y="20" width="74" height="48" rx="6" fill="#fbf5e4" />
    <path d="M20 45c7-17 12-14 7-2s4 4 9-4 3 8 9 1 4 5 10-1 5 2 11-1" fill="none" stroke="#2f7d5b" strokeWidth="3" strokeLinecap="round" />
    <path d="M18 59h20" stroke="#dccfae" strokeWidth="4" strokeLinecap="round" />
    <path d="M65 53h4v4h-4zM71 53h4v4h-4zM65 59h4v4h-4zM71 59h4v4h-4z" fill="#2f7d5b" />
  </Icon>
)
const MailIcon = () => (
  <Icon>
    <path d="M8 32 42 7a10 10 0 0 1 12 0l34 25v34a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill="#d95f97" />
    <rect x="18" y="12" width="60" height="48" rx="4" fill="#fff" />
    <path d="M48 41S35 33 35 25c0-7 10-9 13-2 3-7 13-5 13 2 0 8-13 16-13 16Z" fill="#ff7759" />
    <path d="m8 32 40 27 40-27v34a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill="#ff9cc8" /><path d="M11 72 40 50c5-4 11-4 16 0l29 22a8 8 0 0 1-5 2H16a8 8 0 0 1-5-2Z" fill="#ffb8d7" />
  </Icon>
)
const PhotosIcon = () => (
  <Icon>
    <rect x="22" y="6" width="60" height="58" rx="5" fill="#c3cedd" transform="rotate(8 52 35)" />
    <rect x="12" y="10" width="62" height="64" rx="5" fill="#d6dfeb" /><rect x="12" y="8" width="62" height="63" rx="5" fill="#fff" />
    <rect x="18" y="14" width="50" height="42" rx="2" fill="#9ad2ff" /><circle cx="56" cy="25" r="6" fill="#ffd95a" />
    <path d="m18 49 14-17 12 14 7-7 17 14v3H18Z" fill="#4cc48d" /><path d="m18 56v-7l14-17 5 6-8 18Z" fill="#23905f" />
  </Icon>
)
const HomeIcon = () => (
  <Icon>
    <path d="M36 62h24l4 13H32Z" fill="#c3cedd" /><rect x="6" y="6" width="84" height="60" rx="8" fill="#c3cedd" /><rect x="6" y="4" width="84" height="58" rx="8" fill="#eef2f7" />
    <rect x="13" y="11" width="70" height="44" rx="4" fill="#8cc8ff" /><path d="M13 43c18-14 34-10 70-2v10a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#5fc48f" />
    <rect x="24" y="19" width="34" height="23" rx="3" fill="#fff" /><path d="M24 25v-3a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v3Z" fill="#ffc92e" />
  </Icon>
)

const icons = { home: HomeIcon, about: AboutIcon, map: MapIcon, cv: CvIcon, card: CardIcon, mail: MailIcon, photos: PhotosIcon }
export type DesktopIconName = keyof typeof icons
export function DesktopIcon({ name }: { name: DesktopIconName }) {
  const Drawing = icons[name]
  return <Drawing />
}
