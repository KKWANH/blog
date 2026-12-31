import { revalidatePath, revalidateTag } from 'next/cache'
import { z } from 'zod'
import { adminCsrfAllowed, readAdminSession } from '@/lib/admin-auth'
import { adminConfiguration, adminStore } from '@/lib/admin-config'
import { HttpInputError, readJsonBody } from '@/lib/http-input'
import { LIVE_NOTES, noteHref, PUBLISHED_NOTES, publishProblem, type LiveNote, type PublishedNote } from '@/lib/live-notes'
import { findNote, getNoteTree, noteFolders } from '@/lib/notes'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'private, no-store', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Cross-Origin-Resource-Policy': 'same-origin' }
const json = (value: unknown, status = 200) => Response.json(value, { status, headers })
const id = z.string().regex(/^[A-Za-z0-9_-]{22}$/), rev = z.int().min(0)
const line = (most: number) => z.string().max(most).regex(/^[^\u0000-\u001f\u007f]*$/)
const saveSchema = z.strictObject({ id, rev, title: line(120), summary: line(240), folder: z.string().max(200), slug: z.string().max(80).regex(/^[a-z0-9-]*$/), body: z.string().max(100_000) })
const actionSchema = z.strictObject({ id, rev, action: z.enum(['publish', 'withdraw', 'delete']), day: z.iso.date().optional() })

async function owner(request: Request, write: boolean) {
  const config = adminConfiguration()
  if (!config) return { stop: json({ error: '관리자 설정이 없습니다.' }, 503) }
  const store = adminStore(config), session = await readAdminSession(request, process.env, config, store)
  if (!session) return { stop: json({ error: '로그인이 필요합니다.' }, 401) }
  if (write && !adminCsrfAllowed(request, session)) return { stop: json({ error: '이 요청은 허용되지 않습니다.' }, 403) }
  if (!await store.limit(`notes-owner:${session.id}`, 240, 60)) return { stop: json({ error: '요청이 너무 많습니다. 잠시 뒤에 다시 저장합니다.' }, 429) }
  return { store }
}
const failed = (error: unknown) => error instanceof HttpInputError ? json({ error: error.message }, error.status) : json({ error: '저장소에 연결하지 못했습니다.' }, 503)
/** The date on the writer's own clock, as long as it is today somewhere. */
const dayOf = (day?: string) => day && Math.abs(Date.parse(`${day}T12:00:00Z`) - Date.now()) < 1.6 * 86_400_000 ? day : new Date().toISOString().slice(0, 10)
function refresh(...paths: string[]) {
  revalidateTag(PUBLISHED_NOTES, { expire: 0 })
  revalidatePath('/notes', 'layout'); revalidatePath('/'); revalidatePath('/sitemap.xml')
  for (const path of paths) revalidatePath(path)
}

export async function GET(request: Request) {
  try {
    const { stop, store } = await owner(request, false)
    if (!store) return stop
    const notes = Object.values(await store.hash<LiveNote>(LIVE_NOTES)).sort((a, b) => b.changed - a.changed), wanted = new URL(request.url).searchParams.get('id')
    if (wanted) { const note = notes.find((one) => one.id === wanted); return note ? json({ note, folders: noteFolders() }) : json({ error: '글을 찾지 못했습니다.' }, 404) }
    return json({ folders: noteFolders(), notes: notes.map(({ body, live, ...note }) => ({ ...note, start: body.slice(0, 120), href: live ? noteHref(live) : null, waiting: Boolean(live) && !same({ ...note, body }, live!) })) })
  } catch (error) { return failed(error) }
}
const same = (a: Omit<PublishedNote, 'id' | 'date'>, b: Omit<PublishedNote, 'id' | 'date'>) => a.title === b.title && a.summary === b.summary && a.folder === b.folder && a.slug === b.slug && a.body === b.body

/** Saves the draft. Nothing here reaches visitors. */
export async function PUT(request: Request) {
  try {
    const { stop, store } = await owner(request, true)
    if (!store) return stop
    const read = saveSchema.safeParse(await readJsonBody(request, 420_000))
    if (!read.success) return json({ error: '저장할 수 없는 내용입니다. 글이 10만 자를 넘지 않는지 확인해 주세요.' }, 422)
    const { data } = read
    if (!noteFolders().some((folder) => folder.href === data.folder)) return json({ error: '넣을 폴더를 찾지 못했습니다.' }, 422)
    const old = await store.hashGet<LiveNote>(LIVE_NOTES, data.id), now = Date.now()
    const note: LiveNote = { ...data, rev: data.rev + 1, created: old?.created ?? now, changed: now, live: old?.live ?? null }
    if (!await store.hashSet(LIVE_NOTES, data.id, note, data.rev, 500)) return json({ error: '다른 창에서 이 글이 바뀌었습니다.', conflict: true }, 409)
    return json({ rev: note.rev, changed: now })
  } catch (error) { return failed(error) }
}

/** Publishing, taking back and deleting: only these change what visitors see. */
export async function POST(request: Request) {
  try {
    const { stop, store } = await owner(request, true)
    if (!store) return stop
    const read = actionSchema.safeParse(await readJsonBody(request, 512))
    if (!read.success) return json({ error: '요청을 읽지 못했습니다.' }, 422)
    const { data } = read, note = await store.hashGet<LiveNote>(LIVE_NOTES, data.id)
    if (!note) return json({ error: '글을 찾지 못했습니다.' }, 404)
    if (note.rev !== data.rev) return json({ error: '다른 창에서 이 글이 바뀌었습니다.', conflict: true }, 409)
    const before = note.live ? [noteHref(note.live)] : []
    if (data.action === 'delete') {
      await store.hashRemove(PUBLISHED_NOTES, note.id); await store.hashRemove(LIVE_NOTES, note.id)
      if (before.length) refresh(...before)
      return json({ deleted: true })
    }
    if (data.action === 'withdraw') {
      await store.hashRemove(PUBLISHED_NOTES, note.id)
      const next = { ...note, live: null, rev: note.rev + 1 }
      if (!await store.hashSet(LIVE_NOTES, note.id, next, note.rev, 500)) return json({ error: '다른 창에서 이 글이 바뀌었습니다.', conflict: true }, 409)
      refresh(...before)
      return json({ note: next })
    }
    const problem = publishProblem(note)
    if (problem) return json({ error: problem }, 422)
    const href = noteHref(note), others = Object.values(await store.hash<PublishedNote>(PUBLISHED_NOTES)).filter((one) => one.id !== note.id)
    if (href === '/notes/write' || findNote(getNoteTree([], true), href) || others.some((one) => noteHref(one) === href)) return json({ error: '같은 주소의 글이나 폴더가 이미 있습니다. 주소를 바꿔 주세요.' }, 409)
    const text = { title: note.title.trim(), summary: note.summary.trim(), folder: note.folder, slug: note.slug, body: note.body }, live = { ...text, date: dayOf(data.day) }
    const next: LiveNote = { ...note, ...text, live, rev: note.rev + 1 }
    if (!await store.hashSet(LIVE_NOTES, note.id, next, note.rev, 500)) return json({ error: '다른 창에서 이 글이 바뀌었습니다.', conflict: true }, 409)
    await store.hashSet(PUBLISHED_NOTES, note.id, { id: note.id, ...live } satisfies PublishedNote, null, 500)
    refresh(href, ...before)
    return json({ note: next, href })
  } catch (error) { return failed(error) }
}
