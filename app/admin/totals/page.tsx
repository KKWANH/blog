import type { Metadata } from 'next'
import { AdminTotals } from '@/components/admin-totals'

export const metadata: Metadata = { title: 'Daily totals' }
export default function TotalsPage() {
  return <><h1>Daily totals</h1><AdminTotals /></>
}
