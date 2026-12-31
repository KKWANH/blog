import { randomBytes } from 'node:crypto'
import { adminCsrfAllowed, readAdminSession } from '@/lib/admin-auth'
import { adminConfiguration, adminStore } from '@/lib/admin-config'
import { HttpInputError, readJsonBody } from '@/lib/http-input'
import { imageType, noteImageKey } from '@/lib/note-image'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const json = (value: unknown, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
/** Takes a picture that the editor has already made smaller. Redrawing it there also removes where it was taken. */
export async function POST(request: Request) {
  try {
    const config = adminConfiguration()
    if (!config) return json({ error: '관리자 설정이 없습니다.' }, 503)
    const store = adminStore(config), session = await readAdminSession(request, process.env, config, store)
    if (!session) return json({ error: '로그인이 필요합니다.' }, 401)
    if (!adminCsrfAllowed(request, session)) return json({ error: '이 요청은 허용되지 않습니다.' }, 403)
    if (!await store.limit(`notes-image:${session.id}`, 60, 600)) return json({ error: '사진을 너무 많이 올렸습니다. 잠시 뒤에 다시 해 주세요.' }, 429)
    const { data } = await readJsonBody(request, 900_000) as { data?: unknown }
    if (typeof data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return json({ error: '사진을 읽지 못했습니다.' }, 422)
    if (!imageType(Buffer.from(data, 'base64'))) return json({ error: 'JPEG, PNG, WebP 사진만 올릴 수 있습니다.' }, 422)
    const id = randomBytes(16).toString('base64url')
    await store.set(noteImageKey(id), data, 20 * 365 * 86_400)
    return json({ url: `/api/notes/image/${id}` }, 201)
  } catch (error) { return error instanceof HttpInputError ? json({ error: error.message }, error.status) : json({ error: '사진을 저장하지 못했습니다.' }, 503) }
}
