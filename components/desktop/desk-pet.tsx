'use client'

import { lazy, Suspense } from 'react'
import { useDisplay } from '@/components/desktop/use-display'

const Pet = lazy(() => import('@/components/desktop/pet'))

/** The pet chosen in the display settings. With "None" its code is never loaded. */
export function DeskPet() {
  const kind = useDisplay().pet
  return kind === 'none' ? null : <Suspense fallback={null}><Pet key={kind} kind={kind} /></Suspense>
}
