'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { NoteNode } from '@/lib/notes'

const flatten = (nodes: NoteNode[]): NoteNode[] => nodes.flatMap((node) => [node, ...flatten(node.children)])
const STORE = 'kwanho-open-notes'

export function NotesShell({ tree, canCreate, children }: { tree: NoteNode[]; canCreate: boolean; children: ReactNode }) {
  const address = usePathname(), router = useRouter()
  const [menu, setMenu] = useState(false)
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const [tabs, setTabs] = useState<string[]>([])
  // A translation (/notes/…/en) belongs to its original in the list and the tabs.
  const nodes = flatten(tree), path = nodes.some((node) => node.href === address) ? address : address.replace(/\/(ko|en)$/, '')
  const current = nodes.find((node) => node.href === path)

  // Pages stay open as tabs until the browser tab closes.
  useEffect(() => {
    let saved: unknown = []
    try { saved = JSON.parse(sessionStorage.getItem(STORE) ?? '[]') } catch {}
    const known = new Set(flatten(tree).filter((node) => node.kind === 'page').map((node) => node.href))
    const open = (Array.isArray(saved) ? saved : []).filter((href): href is string => known.has(href))
    if (known.has(path) && !open.includes(path)) open.push(path)
    setTabs(open.slice(-8))
    setMenu(false)
  }, [path, tree])
  useEffect(() => { if (tabs.length) try { sessionStorage.setItem(STORE, JSON.stringify(tabs)) } catch {} }, [tabs])

  function close(href: string) {
    const next = tabs.filter((tab) => tab !== href)
    setTabs(next)
    try { sessionStorage.setItem(STORE, JSON.stringify(next)) } catch {}
    if (href === path) router.push(next[Math.max(0, tabs.indexOf(href) - 1)] ?? path.slice(0, path.lastIndexOf('/')))
  }

  function branch(list: NoteNode[], depth = 0) {
    return (
      <ul>
        {list.map((node) => {
          const open = toggled[node.href] ?? (depth === 0 || path.startsWith(`${node.href}/`) || path === node.href)
          return (
            <li key={node.href} data-color={node.color}>
              <div className="tree-row" data-current={node.href === path}>
                {node.children.length ? (
                  <button type="button" aria-expanded={open} aria-label={`${node.title} ${open ? '접기' : '펼치기'}`} onClick={() => setToggled({ ...toggled, [node.href]: !open })}>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>
                  </button>
                ) : <span className="tree-gap" />}
                <Link href={node.href} aria-current={node.href === path ? 'page' : undefined}>
                  {depth === 0 ? <i aria-hidden="true" /> : null}<span>{node.title}</span>{node.empty && node.kind === 'page' ? <small>{node.draft ? '초안' : '비어 있음'}</small> : null}
                </Link>
              </div>
              {node.children.length && open ? branch(node.children, depth + 1) : null}
            </li>
          )
        })}
      </ul>
    )
  }

  const folder = current?.kind === 'folder' ? current : nodes.filter((node) => node.kind === 'folder' && path.startsWith(`${node.href}/`)).at(-1)
  return (
    <div className="notes-frame">
      <div className="notes-side" data-open={menu} lang="ko">
        <button type="button" className="notes-menu" aria-expanded={menu} aria-controls="notes-tree" onClick={() => setMenu(!menu)}>{menu ? '목록 닫기' : '글 목록'}</button>
        <div id="notes-tree">
          <nav aria-label="글 목록">
            <Link className="tree-home" href="/notes" aria-current={path === '/notes' ? 'page' : undefined}>노트</Link>
            {branch(tree)}
          </nav>
          {canCreate ? <Create key={folder?.href ?? '/notes'} parent={folder?.href ?? '/notes'} parentTitle={folder?.title ?? '노트'} /> : null}
        </div>
      </div>
      <div className="notes-main">
        {tabs.length ? (
          <nav className="notes-tabs" aria-label="열어 둔 글" lang="ko">
            {tabs.map((href) => {
              const title = nodes.find((node) => node.href === href)?.title ?? href
              return <span key={href} data-current={href === path}><Link href={href} aria-current={href === path ? 'page' : undefined}>{title}</Link><button type="button" aria-label={`${title} 닫기`} onClick={() => close(href)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg></button></span>
            })}
          </nav>
        ) : null}
        <main id="main-content">{children}</main>
      </div>
    </div>
  )
}

/** Development only: writes a folder or a page into contents/notes on this computer. */
function Create({ parent, parentTitle }: { parent: string; parentTitle: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget, data = Object.fromEntries(new FormData(form))
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/notes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...data, parent }) })
      const result = await response.json() as { href?: string; error?: string }
      if (!response.ok || !result.href) { setError(result.error ?? '만들지 못했습니다.'); return }
      form.reset(); setOpen(false)
      router.push(result.href); router.refresh()
    } catch { setError('서버에 연결하지 못했습니다.') } finally { setBusy(false) }
  }

  if (!open) return <button type="button" className="create-open" onClick={() => setOpen(true)}>새로 만들기</button>
  return (
    <form className="create" onSubmit={submit}>
      <p>{parentTitle} 안에 만들기</p>
      <div className="create-kind">
        <label><input type="radio" name="kind" value="folder" defaultChecked /> 폴더</label>
        <label><input type="radio" name="kind" value="page" /> 글</label>
      </div>
      <label>이름<input name="title" required maxLength={60} autoFocus autoComplete="off" /></label>
      <label>주소 (영문)<input name="slug" required maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="영문 소문자, 숫자, 붙임표만 쓸 수 있습니다." placeholder="예: machine-learning" autoComplete="off" autoCapitalize="none" /></label>
      {error ? <p role="alert">{error}</p> : null}
      <div className="create-actions"><button type="submit" disabled={busy}>만들기</button><button type="button" onClick={() => setOpen(false)}>취소</button></div>
    </form>
  )
}
