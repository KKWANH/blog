import type { Metadata } from 'next'
import { AdminVisits } from '@/components/admin-visits'

export const metadata: Metadata = { title: 'Visits' }
export default function VisitsPage() {
  return <><h1>Visits</h1><AdminVisits /></>
}
