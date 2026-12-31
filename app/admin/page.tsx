import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin-shell'
import { AdminDashboard } from '@/components/admin-dashboard'

export const metadata: Metadata = { title: 'Owner workspace', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'
export default function AdminPage() {
  return <AdminShell><h1 className="admin-title">Who came by</h1><AdminDashboard /></AdminShell>
}
