import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { AdminFrame } from '@/components/admin-frame'
import { PageWindow } from '@/components/desktop/page-window'
import buildMeta from '@/contents/build-meta.json'
import { release } from '@/lib/release'

// proxy.ts gives every answer its own script nonce, so these pages are never prepared in advance.
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: { default: 'Owner', template: '%s · kwanho.dev' }, robots: { index: false, follow: false } }
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <PageWindow title="Owner" icon="owner" className="owner-window"><AdminFrame release={release()} updated={buildMeta.timestamp}>{children}</AdminFrame></PageWindow>
}
