import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Writer } from '@/components/notes-app/writer'

export const metadata: Metadata = { title: '글쓰기', robots: { index: false, follow: false } }
export default function WritePage() {
  return <Suspense><Writer /></Suspense>
}
