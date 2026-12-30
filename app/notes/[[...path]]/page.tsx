import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FolderIcon, PageIcon } from '@/components/notes-app/icons'
import { NoteBody } from '@/components/notes-app/note-body'
import { formatContentDate, getContentPage, getTranslations, rewriteRelativeMediaInReactNode, type ContentPage } from '@/lib/content'
import { findNote, flattenNotes, getNoteTree, showEmptyNotes, type NoteNode } from '@/lib/notes'
import { absoluteUrl } from '@/lib/site'
import { extractTocItemsFromMarkdown } from '@/lib/toc'

// A folder made while the dev server runs is not in the static list yet; unknown addresses still end in notFound().
export const dynamicParams = true
const languageNames: Record<string, string> = { ko: '한국어', en: 'English' }
type Props = { params: Promise<{ path?: string[] }> }

const segmentsOf = (path: string[] = []) => ['notes', ...path.map((part) => { try { return decodeURIComponent(part) } catch { return part } })]
const hrefOf = (segments: string[]) => `/${segments.map(encodeURIComponent).join('/')}`

/** The page at an address: an original, or its translation when the address ends in a language. */
function openPage(segments: string[]) {
  const tree = getNoteTree(), own = findNote(tree, hrefOf(segments))
  const found = own ?? findNote(tree, hrefOf(segments.slice(0, -1)))
  if (!found) return null
  const original = getContentPage(own ? segments : segments.slice(0, -1))
  const versions: ContentPage[] = original && (!original.draft || showEmptyNotes) ? [original, ...getTranslations(original)] : []
  const page = own ? original : versions.find((version) => version.href === hrefOf(segments)) ?? null
  return own || page ? { ...found, page, versions } : null
}

export function generateStaticParams() {
  return [{ path: [] }, ...flattenNotes(getNoteTree()).flatMap((node) => {
    const path = node.href.split('/').slice(2).map(decodeURIComponent), page = getContentPage(['notes', ...path])
    return [{ path }, ...(page ? getTranslations(page).map((version) => ({ path: [...path, version.lang ?? ''] })) : [])]
  })]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const segments = segmentsOf((await params).path), href = hrefOf(segments)
  const opened = segments.length > 1 ? openPage(segments) : null, page = opened?.page
  const title = page?.title ?? (segments.length > 1 ? opened?.node.title : '노트')
  if (!title) return {}
  const description = page?.description ?? page?.excerpt
  return {
    title, description, alternates: { canonical: href, ...(opened && opened.versions.length > 1 ? { languages: Object.fromEntries(opened.versions.map((version) => [version.lang, version.href])) } : {}) },
    openGraph: { url: absoluteUrl(href), type: 'article', title, description, images: [{ url: absoluteUrl('/og-image.png'), width: 1200, height: 630, alt: 'Kwanho Kim' }] },
  }
}

export default async function NotePage({ params }: Props) {
  const segments = segmentsOf((await params).path), tree = getNoteTree()
  if (segments.length === 1) return <Folder title="노트" nodes={tree} />
  const opened = openPage(segments)
  if (!opened) notFound()
  const { node, trail, page, versions } = opened
  if (node.kind === 'folder') return <><Trail trail={trail} /><Folder title={node.title} nodes={node.children} /></>

  if (!page) {
    return <><Trail trail={trail} /><h1>{node.title}</h1><p className="note-empty">아직 글이 없습니다. <code>contents/{segments.join('/')}/index.md</code>에 쓰면 여기에 나타납니다.</p></>
  }
  const toc = page.kind === 'tsx' ? page.toc ?? [] : extractTocItemsFromMarkdown(page.content ?? '')
  const Component = page.Component, english = page.lang === 'en'
  return (
    <div className="note-page">
      <article lang={page.lang}>
        <Trail trail={trail} english={english} />
        <h1>{page.title}</h1>
        {versions.length > 1 ? (
          <nav className="note-languages" aria-label={english ? 'Language' : '언어'}>
            {versions.map((version) => <Link key={version.href} href={version.href} lang={version.lang} hrefLang={version.lang} aria-current={version.href === page.href ? 'page' : undefined}>{languageNames[version.lang ?? ''] ?? version.lang}</Link>)}
          </nav>
        ) : null}
        {page.subtitle ? <p className="note-lead">{page.subtitle}</p> : null}
        {page.date ? <p className="note-date"><time dateTime={page.date}>{formatContentDate(page.date, page.lang)}</time></p> : null}
        {page.draft ? <p className="note-notice" lang="ko">초안입니다. 공개 사이트에는 나오지 않습니다. 다 확인하면 <code>{page === versions[0] ? 'index.md' : `index.${page.lang}.md`}</code>에서 <code>draft: true</code> 줄을 지우세요.</p> : null}
        {page.category === 'Study archive' ? (
          english
            ? <p className="note-notice">Compiled from public sources in June 2026 with the help of AI.{node.href.endsWith('/kla') ? ' It is not about my work at KLA.' : ''}</p>
            : <p className="note-notice" lang="ko">2026년 6월에 AI의 도움을 받아 공개 자료로 정리한 글입니다.{node.href.endsWith('/kla') ? ' KLA에서 하는 제 업무와는 관계가 없습니다.' : ''}</p>
        ) : null}
        {Component ? rewriteRelativeMediaInReactNode(<Component />, page.slug) : <NoteBody content={page.content ?? ''} slug={page.slug} />}
        {node.children.length ? <Folder title="하위 글" nodes={node.children} nested /> : null}
      </article>
      {toc.length > 1 ? (
        <nav className="note-toc" aria-label={english ? 'On this page' : '이 글의 차례'}>
          <ul>{toc.map((item) => <li key={item.id} data-level={item.level}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul>
        </nav>
      ) : null}
    </div>
  )
}

function Trail({ trail, english = false }: { trail: NoteNode[]; english?: boolean }) {
  return (
    <nav className="note-trail" aria-label={english ? 'Location' : '위치'} lang={english ? 'en' : 'ko'}>
      <Link href="/notes">{english ? 'Notes' : '노트'}</Link>
      {trail.map((node) => <Link key={node.href} href={node.href}>{english ? node.titleEn : node.title}</Link>)}
    </nav>
  )
}

function Folder({ title, nodes, nested = false }: { title: string; nodes: NoteNode[]; nested?: boolean }) {
  const Heading = nested ? 'h2' : 'h1'
  return (
    <section className="folder-view" lang="ko">
      <Heading>{title}</Heading>
      {nodes.length ? (
        <ul>
          {nodes.map((node) => (
            <li key={node.href}>
              <Link href={node.href} data-color={node.color} data-empty={node.empty}>
                {node.kind === 'folder' ? <FolderIcon papers={Math.min(node.children.length, 3)} /> : <PageIcon />}
                <span>{node.title}</span>
                {node.empty ? <small>{node.draft ? '초안' : '비어 있음'}</small> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="note-empty">이 폴더는 비어 있습니다.</p>}
    </section>
  )
}
