import { execFile } from 'node:child_process'
import { createHash, timingSafeEqual } from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { adminCsrfAllowed, clientRateKey, readAdminSession } from '@/lib/admin-auth'
import { adminConfiguration, adminStore } from '@/lib/admin-config'
import { aiUsageSchema } from '@/lib/ai-usage'
import { HttpInputError, readJsonBody } from '@/lib/http-input'
import { localDevelopmentRequest } from '@/lib/travel-editor-access'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60
const KEY = 'ai-usage', KEEP = 30 * 86_400
const headers = { 'Cache-Control': 'private, no-store', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Cross-Origin-Resource-Policy': 'same-origin' }
const json = (value: unknown, status = 200) => Response.json(value, { status, headers })

/** On the Mac itself the file is read directly; the public site shows what the Mac last sent. */
async function fromThisComputer() {
  try { return aiUsageSchema.parse(JSON.parse(await fs.readFile(path.join(process.env.AI_USAGE_DIR ?? path.join(os.homedir(), '.kwanho-portfolio'), 'ai-usage.json'), 'utf8'))) } catch { return null }
}

export async function GET(request: Request) {
  try {
    const config = adminConfiguration()
    if (!config) return json({ error: 'Admin access is unavailable.' }, 503)
    const store = adminStore(config), session = await readAdminSession(request, process.env, config, store)
    if (!session) return json({ error: 'Sign in as the administrator.' }, 401)
    if (!await store.limit(`ai-usage-read:${session.id}`, 60, 60)) return json({ error: 'Too many requests.' }, 429)
    const local = localDevelopmentRequest(request)
    return json({ usage: local ? await fromThisComputer() : aiUsageSchema.safeParse(await store.get(KEY)).data ?? null, local })
  } catch { return json({ error: 'AI usage is temporarily unavailable.' }, 503) }
}

/** "Read again": only on the Mac, because the figures live there. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development' || !localDevelopmentRequest(request)) return json({ error: 'Only the computer with the figures can read them.' }, 403)
  try {
    const session = await readAdminSession(request)
    if (!session || !adminCsrfAllowed(request, session)) return json({ error: 'Sign in as the administrator.' }, 401)
    await promisify(execFile)('node', ['scripts/ai-usage.mjs'], { timeout: 55_000 }).catch(() => {})
    return json({ usage: await fromThisComputer(), local: true })
  } catch { return json({ error: 'The figures could not be read.' }, 503) }
}

/** The Mac sends its figures with a key of its own. The site knows only the key's SHA-256. */
export async function PUT(request: Request) {
  const expected = process.env.AI_USAGE_KEY_HASH ?? '', key = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!/^[a-f0-9]{64}$/.test(expected)) return json({ error: 'Sending is not set up.' }, 503)
  try {
    const config = adminConfiguration()
    if (!config) return json({ error: 'Admin access is unavailable.' }, 503)
    const store = adminStore(config)
    if (!await store.limit(`ai-usage-send:${clientRateKey(request, config)}`, 30, 600)) return json({ error: 'Too many requests.' }, 429)
    if (!key || !timingSafeEqual(createHash('sha256').update(key).digest(), Buffer.from(expected, 'hex'))) return json({ error: 'This key is not accepted.' }, 401)
    const read = aiUsageSchema.safeParse(await readJsonBody(request, 64_000))
    if (!read.success) return json({ error: 'The figures are not valid.' }, 422)
    await store.set(KEY, read.data, KEEP)
    return json({ saved: true })
  } catch (error) { return json({ error: error instanceof HttpInputError ? error.message : 'The figures could not be saved.' }, error instanceof HttpInputError ? error.status : 503) }
}
