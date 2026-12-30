import fs from 'node:fs/promises'
import path from 'node:path'
import { CONTENT_ROOT } from '@/lib/content-paths'
import { HttpInputError, readJsonBody, sameOriginJson } from '@/lib/http-input'
import { translationLanguages } from '@/lib/content'
import { findNote, getNoteTree } from '@/lib/notes'
import { localDevelopmentRequest } from '@/lib/travel-editor-access'

export const dynamic = 'force-dynamic'
const reply = (body: unknown, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** Creates a note folder or page on this computer. It does not exist on the public site. */
export async function POST(request: Request) {
  if (!localDevelopmentRequest(request)) return reply({ error: 'Not found.' }, 404)
  if (!sameOriginJson(request, new URL(request.url).origin)) return reply({ error: '이 페이지에서만 만들 수 있습니다.' }, 403)
  let body: Record<string, unknown>
  try {
    const value = await readJsonBody(request, 4096)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return reply({ error: '입력이 올바르지 않습니다.' }, 400)
    body = value as Record<string, unknown>
  } catch (error) { return reply({ error: '입력을 읽지 못했습니다.' }, error instanceof HttpInputError ? error.status : 400) }

  const { kind, slug, parent } = body, title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title || title.length > 60 || /[\u0000-\u001f\u007f]/.test(title)) return reply({ error: '이름을 60자 안으로 적어 주세요.' }, 400)
  if (typeof slug !== 'string' || slug.length > 60 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return reply({ error: '주소는 영문 소문자, 숫자, 붙임표로 적어 주세요.' }, 400)
  if (translationLanguages.some((lang) => lang === slug)) return reply({ error: 'ko와 en은 번역 글의 주소로 쓰입니다. 다른 주소를 적어 주세요.' }, 400)
  if (kind !== 'folder' && kind !== 'page') return reply({ error: '폴더나 글을 골라 주세요.' }, 400)
  // The parent must be a folder already in the tree, so no path from the request reaches the disk unchecked.
  if (typeof parent !== 'string' || (parent !== '/notes' && findNote(getNoteTree(), parent)?.node.kind !== 'folder')) return reply({ error: '넣을 폴더를 찾지 못했습니다.' }, 400)

  const directory = path.join(CONTENT_ROOT, ...parent.split('/').slice(1).map(decodeURIComponent), slug)
  try { await fs.mkdir(directory) } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EEXIST' ? reply({ error: '같은 주소가 이미 있습니다.' }, 409) : reply({ error: '폴더를 만들지 못했습니다.' }, 500)
  }
  await fs.writeFile(path.join(directory, 'folder.json'), `${JSON.stringify({ title, ...(kind === 'page' ? { page: true } : {}) }, null, 2)}\n`, { flag: 'wx' })
  if (kind === 'page') {
    const template = await fs.readFile(path.join(CONTENT_ROOT, 'notes/_template/index.md'), 'utf8')
    await fs.writeFile(path.join(directory, 'index.md'), template.replace('{{title}}', () => title), { flag: 'wx' })
  }
  return reply({ href: `${parent}/${slug}` }, 201)
}
