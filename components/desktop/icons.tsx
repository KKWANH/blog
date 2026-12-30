import type { ReactNode } from 'react'

/** Desktop icons, drawn in the same outline as the note folders (components/notes-app/icons.tsx). */
function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 96 80" aria-hidden="true" fill="#fff" stroke="#17191c" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">{children}</svg>
}

export const AboutIcon = () => (
  <Icon><rect x="20" y="4" width="56" height="70" rx="4" /><rect x="27" y="11" width="42" height="42" fill="#4cc48d" /><path d="M34 53c0-10 6-15 14-15s14 5 14 15Z" fill="#17191c" /><circle cx="48" cy="28" r="8" /><path d="M38 64h20" /></Icon>
)
export const MapIcon = () => (
  <Icon><path d="M48 66v8M34 75h28" /><path d="M66 11a32 32 0 0 1-36 50" fill="none" /><circle cx="46" cy="35" r="25" fill="#cfe3ff" /><path d="M38 12c8 3 4 9 9 12s1 8-6 8-3 8-9 8-9-5-11-8c1-9 8-17 17-20ZM71 33c-7-3-13 0-14 6s5 5 5 13c5-4 9-11 9-19Z" fill="#ffc92e" /></Icon>
)
export const CvIcon = () => (
  <Icon><path d="M24 4h34l16 16v50a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Z" /><path d="M58 4v12a4 4 0 0 0 4 4h12Z" fill="#ff7759" /><path d="M29 26h18" strokeWidth="6" /><path d="M29 40h34M29 50h34M29 60h20" strokeWidth="3" /></Icon>
)
export const MailIcon = () => (
  <Icon><rect x="10" y="14" width="76" height="54" rx="5" /><path d="m12 18 36 28 36-28" fill="#ff9cc8" /></Icon>
)
export const CardIcon = () => (
  <Icon><rect x="8" y="16" width="80" height="50" rx="3" fill="#f6f0df" /><path d="M26 42c6-14 10-12 7-3s6 4 9-2 4 6 9 1 5 4 11 0 4 1 9 0" fill="none" /><path d="M20 56h22" /></Icon>
)
export const PhotoIcon = () => (
  <Icon><rect x="10" y="20" width="76" height="50" rx="6" fill="#5b9bff" /><path d="M34 20l5-10h18l5 10" fill="#5b9bff" /><circle cx="48" cy="45" r="17" /><circle cx="48" cy="45" r="8" fill="#17191c" /></Icon>
)
