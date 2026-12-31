import { z } from 'zod'

/** What scripts/ai-usage.mjs reads on the Mac. Only counts and percentages: no prompts, project names, accounts or keys. */
const count = z.number().finite().min(0).max(1e15), date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time = z.iso.datetime(), name = z.string().min(1).max(80)
const limit = z.strictObject({ label: name, used: z.number().min(0).max(100), resetsAt: time.nullable(), hours: z.number().min(1).max(24 * 31) })
const work = z.strictObject({ requests: count, output: count, input: count, cached: count })
export const aiUsageSchema = z.strictObject({
  version: z.literal(1), at: time,
  claude: z.strictObject({
    /** When and where the limits were read; null when nobody is signed in to the command line. */
    limits: z.strictObject({ at: time, from: z.enum(['cli', 'app']), windows: z.array(limit).max(6) }).nullable(),
    signedIn: z.boolean(),
    days: z.array(z.strictObject({ date, main: work, agents: work })).max(31),
    models: z.array(z.strictObject({ name, main: work, agents: work })).max(20),
  }),
  gemini: z.strictObject({
    limits: z.strictObject({ at: time, from: z.literal('cli'), windows: z.array(limit).max(6) }).nullable(),
    days: z.array(z.strictObject({ date, runs: count })).max(31),
  }),
  local: z.strictObject({
    running: z.boolean(), memory: count,
    models: z.array(z.strictObject({ name, size: count, loaded: z.boolean() })).max(40),
    days: z.array(z.strictObject({ date, requests: count, seconds: count })).max(31),
  }),
})
export type AiUsage = z.infer<typeof aiUsageSchema>
export type AiLimit = z.infer<typeof limit>
export type AiWork = z.infer<typeof work>

export type Advice = 'go' | 'ease' | 'low' | 'out' | 'unknown'
export type LimitReading = AiLimit & { advice: Advice; left: number; elapsed: number | null; spare: number | null; perDay: number | null; lasts: number | null }
const rank: Record<Advice, number> = { go: 0, unknown: 1, ease: 2, low: 3, out: 4 }

/**
 * How one limit stands now. `elapsed` is how much of its time has passed; using less than that is being ahead (`spare`).
 * ease: at this pace it runs out before it resets (`lasts`: when). low: under 10% left. A limit that has reset since the reading is unknown.
 */
export function readLimit(one: AiLimit, readAt: number, now: number): LimitReading {
  const left = 100 - one.used, reset = one.resetsAt ? Date.parse(one.resetsAt) : null
  if (reset !== null && reset <= now) return { ...one, advice: 'unknown', left, elapsed: null, spare: null, perDay: null, lasts: null }
  const span = one.hours * 3_600_000
  const elapsed = reset === null ? null : Math.min(100, Math.max(0, 100 - (reset - now) / span * 100))
  const passed = reset === null ? 0 : readAt - (reset - span)
  // Too early in the window, or too little used, says nothing about the pace.
  const lasts = reset !== null && one.used >= 15 && passed > span * .05 ? readAt + left / (one.used / passed) : null
  const early = lasts !== null && reset !== null && lasts < reset
  const days = reset === null ? null : (reset - now) / 86_400_000
  return {
    ...one, left, elapsed, spare: elapsed === null ? null : elapsed - one.used,
    perDay: days !== null && days > 1 ? left / days : null, lasts: early ? lasts : null,
    advice: left <= 0 ? 'out' : left < 10 ? 'low' : early ? 'ease' : 'go',
  }
}

/** The tightest limit decides. */
export function readTool(limits: { at: string; windows: AiLimit[] } | null, now: number) {
  const windows = (limits?.windows ?? []).map((one) => readLimit(one, Date.parse(limits!.at), now))
  const worst = windows.reduce<LimitReading | null>((found, one) => !found || rank[one.advice] > rank[found.advice] ? one : found, null)
  return { windows, worst, advice: worst?.advice ?? 'unknown' as Advice }
}
