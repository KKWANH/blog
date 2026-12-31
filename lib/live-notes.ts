import { unstable_cache } from 'next/cache'
import { adminConfiguration, adminStore } from '@/lib/admin-config'

/** A text written on the site itself (/notes/write). The draft is private; `live` is the copy that visitors read. */
export type NoteText = { title: string; summary: string; folder: string; slug: string; body: string }
export type LiveNote = NoteText & { id: string; rev: number; created: number; changed: number; live: (NoteText & { date: string }) | null }
export type PublishedNote = NoteText & { id: string; date: string }

export const LIVE_NOTES = 'live-notes', PUBLISHED_NOTES = 'live-notes-published'
export const noteHref = (note: Pick<NoteText, 'folder' | 'slug'>) => `${note.folder}/${note.slug}`

/** Kept until something is published or taken back; ten minutes at most, so a page built without storage repairs itself. */
const read = unstable_cache(async () => {
  const config = adminConfiguration()
  return config ? Object.values(await adminStore(config).hash<PublishedNote>(PUBLISHED_NOTES)) : []
}, [PUBLISHED_NOTES], { tags: [PUBLISHED_NOTES], revalidate: 600 })
export async function publishedNotes(): Promise<PublishedNote[]> {
  try { return await read() } catch { return [] }
}

/** The same rules as scripts/check-notes.mjs, as far as they fit a text without a file. */
export function publishProblem(note: NoteText) {
  if (!note.title.trim()) return '제목을 적어 주세요.'
  if (!note.body.trim()) return '본문이 비어 있습니다.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(note.slug)) return '주소는 영문 소문자, 숫자, 붙임표로 적어 주세요.'
  const blank = /\\?\[(?:직접 쓰기|확인 필요)[^\]]*\]/.exec(note.body)
  if (blank) return `아직 빈칸이 있습니다: ${blank[0].slice(0, 60)}`
  if (note.folder.startsWith('/notes/semiconductor') && !/https?:\/\//.test(note.body)) return '반도체 글에는 출처 링크가 하나 이상 있어야 합니다. 가벼운 글이라면 "생각" 폴더를 고르세요.'
  return null
}
