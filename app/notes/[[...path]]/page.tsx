import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FolderIcon, PageIcon } from '@/components/notes-app/icons'
import { isSticker, Sticker, type StickerName } from '@/components/desktop/sticker'
import { NoteBody } from '@/components/notes-app/note-body'
import { liveMarkdownToHtml } from '@/lib/live-markdown'
import { publishedNotes } from '@/lib/live-notes'
import { OwnerLink } from '@/components/notes-app/owner-link'
import { getContentPage, rewriteRelativeMediaInReactNode } from '@/lib/content'
import { findNote, flattenNotes, getNoteTree, type NoteNode } from '@/lib/notes'
import { shareImage } from '@/lib/share-image'
import { absoluteUrl } from '@/lib/site'
import { extractTocItemsFromMarkdown, type TocItem } from '@/lib/toc'

// A folder made while the dev server runs is not in the static list yet; unknown addresses still end in notFound().
export const dynamicParams = true
type Props = { params: Promise<{ path?: string[] }> }

const segmentsOf = (path: string[] = []) => ['notes', ...path.map((part) => { try { return decodeURIComponent(part) } catch { return part } })]
const hrefOf = (segments: string[]) => `/${segments.map(encodeURIComponent).join('/')}`

export async function generateStaticParams() {
  return [{ path: [] }, ...flattenNotes(getNoteTree(await publishedNotes())).map((node) => ({ path: node.href.split('/').slice(2).map(decodeURIComponent) }))]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const segments = segmentsOf((await params).path), href = hrefOf(segments), page = getContentPage(segments)
  const node = findNote(getNoteTree(await publishedNotes()), href)?.node, title = page?.title ?? node?.title
  if (!title) return {}
  const description = page?.description ?? page?.excerpt ?? node?.summary
  return {
    title, description, alternates: { canonical: href },
    openGraph: { url: absoluteUrl(href), type: 'article', title, description, images: [shareImage(node?.live ? '/notes' : href, title)] },
  }
}

export default async function NotePage({ params }: Props) {
  const segments = segmentsOf((await params).path), tree = getNoteTree(await publishedNotes())
  if (segments.length === 1) return <Folder title="노트" summary="반도체와 소프트웨어를 공부하며 적어 둔 글입니다." nodes={tree} />
  const found = findNote(tree, hrefOf(segments))
  if (!found) notFound()
  const { node, trail } = found
  if (node.kind === 'folder') return <><Trail trail={trail} /><Folder title={node.title} summary={node.summary} nodes={node.children} /></>

  if (node.live) {
    const { live } = node, contents = extractTocItemsFromMarkdown(live.body)
    return (
      <div key={node.href} className="note-page">
        <article lang={/[가-힣]/.test(live.title + live.body) ? 'ko' : 'en'}>
          <Trail trail={trail} />
          <h1>{live.title}</h1>
          {live.summary ? <p className="note-lead">{live.summary}</p> : null}
          <p className="note-date" lang="ko">마지막 업데이트 <time dateTime={live.date} translate="no">{live.date}</time><OwnerLink id={live.id}>고치기</OwnerLink></p>
          <div className="note-body" dangerouslySetInnerHTML={{ __html: liveMarkdownToHtml(live.body) }} />
        </article>
        <Contents items={contents} />
      </div>
    )
  }

  const page = getContentPage(segments)
  if (!page) {
    return <><Trail trail={trail} /><h1>{node.title}</h1><p className="note-empty">아직 글이 없습니다. <code>contents/{segments.join('/')}/index.md</code>에 쓰면 여기에 나타납니다.</p></>
  }
  const toc = page.kind === 'tsx' ? page.toc ?? [] : extractTocItemsFromMarkdown(page.content ?? '')
  const Component = page.Component, name = segments[segments.length - 1]
  return (
    <div key={node.href} className="note-page">
      <article lang={page.lang}>
        <Trail trail={trail} />
        {isSticker(name) ? <Sticker name={name} className="note-sticker" /> : null}
        <h1>{page.title}</h1>
        {page.subtitle ? <p className="note-lead">{page.subtitle}</p> : null}
        {node.updated ? <p className="note-date" lang="ko">마지막 업데이트 <time dateTime={node.updated} translate="no">{node.updated}</time></p> : null}
        {page.draft ? <p className="note-notice" lang="ko">초안입니다. 공개 사이트에는 나오지 않습니다. 다 쓰면 <code>index.md</code>에서 <code>draft: true</code> 줄을 지우세요.</p> : null}
        {page.category === 'Study archive' ? (
          <p className="note-notice" lang="ko">2026년 6월에 AI의 도움을 받아 공개 자료로 정리한 글입니다.{node.href.endsWith('/kla') ? ' KLA에서 하는 제 업무와는 관계가 없습니다.' : ''}</p>
        ) : null}
        {Component ? rewriteRelativeMediaInReactNode(<Component />, segments) : <NoteBody content={page.content ?? ''} slug={segments} />}
        {node.children.length ? <Folder title="하위 글" nodes={node.children} nested /> : null}
      </article>
      <Contents items={toc} />
    </div>
  )
}

function Contents({ items }: { items: TocItem[] }) {
  return items.length > 1 ? (
    <nav className="note-toc" aria-label="이 글의 차례">
      <ul>{items.map((item) => <li key={item.id} data-level={item.level}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul>
    </nav>
  ) : null
}

function Trail({ trail }: { trail: NoteNode[] }) {
  return (
    <nav className="note-trail" aria-label="위치" lang="ko">
      <Link href="/notes">노트</Link>
      {trail.map((node) => <Link key={node.href} href={node.href}>{node.title}</Link>)}
    </nav>
  )
}

function Folder({ title, summary, nodes, nested = false }: { title: string; summary?: string; nodes: NoteNode[]; nested?: boolean }) {
  const Heading = nested ? 'h2' : 'h1'
  const folders = nodes.filter((node) => node.kind === 'folder' && !isAlbum(node))
  const albums = nodes.filter(isAlbum), steps = nodes.some((node) => node.stage)
  // Every page below, so a folder is never just a few icons on an empty sheet. Album steps have their own place.
  const pages = steps ? [] : flattenNotes(nodes).filter((node) => node.kind === 'page' && !node.stage)
  return (
    <section className="folder-view" lang="ko">
      <Heading>{title}</Heading>
      {summary ? <p className="note-lead">{summary}</p> : null}
      {albums.map((node) => (
        <section key={node.href} className="album-section">
          <h2><Link href={node.href}>{node.title}</Link></h2>
          {node.summary ? <p>{node.summary}</p> : null}
          <Album steps={node.children} />
        </section>
      ))}
      {folders.length ? (
        <ul>
          {folders.map((node) => (
            <li key={node.href}>
              <Link href={node.href} data-color={node.color} data-empty={node.empty}>
                <FolderIcon papers={Math.min(node.children.length, 3)} />
                <span>{node.title}</span>
                {node.empty ? <small>준비 중</small> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {steps ? <Album steps={nodes} /> : null}
      {pages.length ? (
        <section className="page-rows">
          {folders.length || albums.length ? <h2>{'글'}</h2> : null}
          <ol>
            {pages.map((node) => (
              <li key={node.href}>
                <Link href={node.href} data-color={node.color} data-empty={node.empty}>
                  <PageIcon />
                  <span><strong>{node.title}</strong>{node.summary}</span>
                  {node.empty ? <small>{node.draft ? '초안' : '준비 중'}</small> : null}
                  {node.updated ? <time dateTime={node.updated} translate="no">{node.updated}</time> : null}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {nodes.length ? null : <p className="note-empty">이 폴더는 비어 있습니다.</p>}
    </section>
  )
}

const isAlbum = (node: NoteNode) => node.children.some((child) => child.stage)

const Place = () => <svg className="album-place" viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" /></svg>

/** The process steps in order. A finished article shows its sticker; an unfinished one is still an empty place on the sheet. */
function Album({ steps }: { steps: NoteNode[] }) {
  const stages = [...new Set(steps.map((step) => step.stage))]
  return (
    <div className="album">
      {stages.map((stage) => (
        <section key={stage}>
          <h3>{stage}</h3>
          <ol>
            {steps.map((step, index) => step.stage === stage ? (
              <li key={step.href} value={index + 1}>
                <Link href={step.href} data-state={step.draft ? 'draft' : step.empty ? 'empty' : 'done'}>
                  {step.empty && !step.draft ? <Place /> : <Sticker name={step.href.split('/').pop() as StickerName} />}
                  <span>{index + 1}. {step.title}</span>
                  {step.empty ? <small>{step.draft ? '초안' : '준비 중'}</small> : null}
                </Link>
              </li>
            ) : null)}
          </ol>
        </section>
      ))}
    </div>
  )
}
