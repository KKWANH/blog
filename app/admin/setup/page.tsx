import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AdminSetup } from '@/components/admin-setup'

export const metadata: Metadata = { title: 'Local admin setup' }
export default function AdminSetupPage() {
  if (process.env.NODE_ENV !== 'development' || process.env.VERCEL || process.env.TRAVEL_EDITOR_ENABLED !== '1') notFound()
  return <AdminSetup />
}
