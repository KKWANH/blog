import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin-shell'
import { AdminDashboard } from '@/components/admin-dashboard'

export const metadata: Metadata = { title: 'AI usage', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'
export default function AiUsagePage() {
  return <AdminShell><header className="management-heading"><h1>AI usage</h1><p>How much more Claude, Gemini and the local models can do.</p></header><AdminDashboard view="ai" /></AdminShell>
}
