'use client'

import { lazy, Suspense, useSyncExternalStore } from 'react'
import { currentDisplay } from '@/lib/display'

const Pet = lazy(() => import('@/components/desktop/pet'))
const follow = (change: () => void) => { addEventListener('desk:display', change); return () => removeEventListener('desk:display', change) }

/** The pet chosen in the display settings. With "None" its code is never loaded. */
export function DeskPet() {
  const kind = useSyncExternalStore(follow, () => currentDisplay().pet, () => 'none')
  return kind === 'none' ? null : <Suspense fallback={null}><Pet key={kind} kind={kind} /></Suspense>
}
