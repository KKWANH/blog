import type { Metadata } from 'next'
import { AiUsageBoard } from '@/components/ai-usage'

export const metadata: Metadata = { title: 'AI usage' }
export default function AiUsagePage() {
  return <><h1>AI usage</h1><AiUsageBoard /></>
}
