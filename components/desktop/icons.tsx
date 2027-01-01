import type { ReactNode } from 'react'
import { FolderIcon } from '@/components/notes-app/icons'

/**
 * Desktop icons in the note folders' language: flat shapes, two tones, no outlines. Pages of the site are the same
 * folder with one white emblem and one thing peeking out; objects such as the card stay objects.
 */
function Icon({ children }: { children: ReactNode }) {
  return <svg className="desk-icon" viewBox="0 0 96 80" aria-hidden="true">{children}</svg>
}

const sheet = <rect x="17" y="15" width="60" height="46" rx="3" fill="#fff" />
const NotesIcon = () => (
  <FolderIcon front="#ffc92e" back="#dfa200" inside={<>{sheet}<path d="M25 22h30" stroke="#c3cedd" strokeWidth="3" strokeLinecap="round" /></>}
    emblem={<path d="m37 60 2.5-9.5 17-17a4.2 4.2 0 0 1 6 0l1 1a4.2 4.2 0 0 1 0 6l-17 17Z" fill="#fff" />} />
)
const AboutIcon = () => (
  <FolderIcon front="#a78bfa" back="#7a5bd6" inside={<><rect x="17" y="13" width="60" height="48" rx="3" fill="#fff" /><rect x="21" y="17" width="52" height="40" rx="1.5" fill="#ffd9bd" /></>}
    emblem={<><circle cx="48" cy="42" r="7.5" fill="#fff" /><path d="M33 64c0-8 6-12 15-12s15 4 15 12Z" fill="#fff" /></>} />
)
const MapIcon = () => (
  <FolderIcon front="#3cc3cf" back="#178a98" inside={<><path d="M17 17 37 13l20 4 20-4v44H17Z" fill="#dff5d3" /><path d="M37 13l20 4v40H37Z" fill="#bfe8ae" /><path d="M20 26c12-8 18 4 30-1s16-4 24-6" fill="none" stroke="#5b9bff" strokeWidth="3" strokeLinecap="round" /></>}
    emblem={<path fillRule="evenodd" d="M48 66S35 55 35 46a13 13 0 0 1 26 0c0 9-13 20-13 20Zm0-15.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" fill="#fff" />} />
)
const CvIcon = () => (
  <FolderIcon front="#ff7759" back="#d1452a" inside={<>{sheet}<path d="M25 22h20" stroke="#8b95a5" strokeWidth="3.5" strokeLinecap="round" /></>}
    emblem={<path fillRule="evenodd" d="M36 34h17l8 8v20a3 3 0 0 1-3 3H36a3 3 0 0 1-3-3V37a3 3 0 0 1 3-3Zm3 13.5v3.5h16v-3.5Zm0 7.5v3.5h11V55Z" fill="#fff" />} />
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
    <path d="M6 30 43 5a9 9 0 0 1 10 0l37 25v35a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8Z" fill="#2f6fdb" />
    <g className="paper-1"><rect x="16" y="14" width="64" height="48" rx="3" fill="#fff" /><path d="M25 25h30M25 34h44" stroke="#c3cedd" strokeWidth="3.5" strokeLinecap="round" /></g>
    <path d="m6 32 42 26 42-26v33a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8Z" fill="#7db4ff" /><path d="M9 71 40 49c5-3.5 11-3.5 16 0l31 22a8 8 0 0 1-5 2H14a8 8 0 0 1-5-2Z" fill="#a6cdff" />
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

const OwnerIcon = () => (
  <FolderIcon front="#64748b" back="#3f4b5e" inside={<>{sheet}<path d="M27 54V40M38 54V29M49 54V35M60 54V23" stroke="#5b9bff" strokeWidth="5" strokeLinecap="round" /></>}
    emblem={<path fillRule="evenodd" d="M37 40a9.500 9.500 0 0 1 9 6.500h18v6h-4v6h-6v-6h-8A9.500 9.500 0 1 1 37 40Zm0 6.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" fill="#fff" />} />
)

const icons = { owner: OwnerIcon, home: HomeIcon, notes: NotesIcon, about: AboutIcon, map: MapIcon, cv: CvIcon, card: CardIcon, mail: MailIcon, photos: PhotosIcon }
export type DesktopIconName = keyof typeof icons
export function DesktopIcon({ name }: { name: DesktopIconName }) {
  const Drawing = icons[name]
  return <Drawing />
}
