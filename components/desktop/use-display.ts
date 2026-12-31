import { useSyncExternalStore } from 'react'
import { currentDisplay } from '@/lib/display'

const defaults = JSON.stringify({ look: 'light', wallpaper: '', pet: 'none', window: 'normal', stickers: 'on' })
const follow = (change: () => void) => { addEventListener('desk:display', change); return () => removeEventListener('desk:display', change) }

/** The chosen display settings. On the server, and until the page is ready, the plain defaults. */
export function useDisplay() {
  return JSON.parse(useSyncExternalStore(follow, () => JSON.stringify(currentDisplay()), () => defaults)) as ReturnType<typeof currentDisplay>
}
