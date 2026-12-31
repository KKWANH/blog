'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { LiveNote, NoteText } from '@/lib/live-notes'

const LiveEditor = dynamic(() => import('@/components/notes-app/live-editor'), { ssr: false, loading: () => <p className="note-empty" role="status">편집기를 여는 중입니다.</p> })
type Folder = { href: string; title: string }
type Listed = Omit<LiveNote, 'body' | 'live'> & { start: string; href: string | null; waiting: boolean }
type Draft = NoteText & { id: string }
const text = ({ title, summary, folder, slug, body }: NoteText): NoteText => ({ title, summary, folder, slug, body })
const same = (a: NoteText, b: NoteText) => JSON.stringify(text(a)) === JSON.stringify(text(b))
const newId = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
const spare = (id: string) => `kwanho-draft:${id}`
const slugOf = (title: string) => title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '')

class Refused extends Error { constructor(message: string, public status: number, public conflict: boolean) { super(message) } }
let csrf = ''
async function ask<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, { method, cache: 'no-store', ...(body ? { headers: { 'Content-Type': 'application/json', 'x-admin-csrf': csrf }, body: JSON.stringify(body) } : {}) })
  const data = await response.json().catch(() => ({})) as T & { error?: string; conflict?: boolean }
  if (!response.ok) throw new Refused(data.error ?? '서버가 답하지 않습니다.', response.status, data.conflict === true)
  return data
}
const told = (cause: unknown) => cause instanceof Refused ? cause.message : '연결이 끊겼습니다.'

/** Makes a picture smaller and draws it again, which also drops the place and camera kept inside the file. */
async function smaller(file: File) {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' })
  for (const [side, quality] of [[1800, .84], [1400, .78], [1000, .7]]) {
    const scale = Math.min(1, side / Math.max(picture.width, picture.height)), canvas = document.createElement('canvas')
    canvas.width = Math.round(picture.width * scale); canvas.height = Math.round(picture.height * scale)
    const pen = canvas.getContext('2d')!
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height); pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
    let [head, data] = canvas.toDataURL('image/webp', quality).split(',')
    if (!head.includes('webp')) [head, data] = canvas.toDataURL('image/jpeg', quality).split(',')
    if (data.length < 850_000) return data
  }
  throw new Error('사진이 너무 큽니다.')
}

export function Writer() {
  const id = useSearchParams().get('id'), [signedIn, setSignedIn] = useState<boolean | null>(null), [error, setError] = useState('')
  const look = useCallback(async () => {
    try { const session = await ask<{ authenticated: boolean; csrf?: string }>('/api/admin/session'); csrf = session.csrf ?? ''; setSignedIn(session.authenticated) } catch (cause) { setError(told(cause)) }
  }, [])
  useEffect(() => { void look() }, [look])
  if (error) return <div className="writer" lang="ko"><h1>글쓰기</h1><p role="alert" className="note-notice">{error}</p></div>
  if (signedIn === null) return <p className="note-empty" lang="ko" role="status">로그인을 확인하는 중입니다.</p>
  if (!signedIn) return <div className="writer" lang="ko"><h1>글쓰기</h1><SignIn done={() => setSignedIn(true)} /></div>
  return id ? <Page key={id} id={id} /> : <Shelf />
}

function SignIn({ done }: { done: () => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget, password = String(new FormData(form).get('password') ?? '')
    setBusy(true); setError('')
    try {
      const session = await ask<{ csrf: string }>('/api/admin/session', 'POST', { password })
      csrf = session.csrf; form.reset()
      document.cookie = 'kwanho-admin-device=1; path=/; max-age=31536000; SameSite=Lax;'
      try { localStorage.setItem('kwanho-admin-device', '1') } catch {}
      done()
    } catch (cause) { setError(cause instanceof Refused && cause.status === 401 ? '비밀번호가 맞지 않습니다.' : told(cause)) } finally { setBusy(false) }
  }
  return (
    <form className="writer-sign" onSubmit={submit}>
      <label htmlFor="writer-password">관리자 비밀번호</label>
      <div><input id="writer-password" name="password" type="password" autoComplete="current-password" maxLength={256} required disabled={busy} /><button type="submit" className="action-button action-primary" disabled={busy}>로그인</button></div>
      {error ? <p role="alert">{error}</p> : null}
    </form>
  )
}

/** Everything written here, drafts first by the day of the last change. */
function Shelf() {
  const router = useRouter(), [data, setData] = useState<{ notes: Listed[] } | null>(null), [error, setError] = useState('')
  useEffect(() => { ask<{ notes: Listed[] }>('/api/admin/notes').then(setData, (cause) => setError(told(cause))) }, [])
  return (
    <div className="writer" lang="ko">
      <div className="writer-top"><h1>글쓰기</h1><button type="button" className="action-button action-primary" onClick={() => router.push(`/notes/write?id=${newId()}`)}>새 글</button></div>
      {error ? <p role="alert" className="note-notice">{error}</p> : null}
      {data ? data.notes.length ? (
        <ul className="writer-list">{data.notes.map((note) => (
          <li key={note.id}><Link prefetch={false} href={`/notes/write?id=${note.id}`}>
            <strong>{note.title || '제목 없음'}</strong><span>{note.summary || note.start.replace(/[#*>`\\]|<br \/>/g, ' ').trim() || '아직 내용이 없습니다.'}</span>
            <small data-live={Boolean(note.href)}>{note.href ? note.waiting ? '공개 중, 바뀐 내용 있음' : '공개 중' : '초안'}</small><time dateTime={new Date(note.changed).toISOString()}>{new Date(note.changed).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}</time>
          </Link></li>
        ))}</ul>
      ) : <p className="note-empty">아직 쓴 글이 없습니다. 새 글을 누르면 바로 쓸 수 있고, 공개하기 전에는 나만 봅니다.</p> : error ? null : <p className="note-empty" role="status">불러오는 중입니다.</p>}
    </div>
  )
}

function Page({ id }: { id: string }) {
  const router = useRouter()
  const [folders, setFolders] = useState<Folder[]>([]), [draft, setDraft] = useState<Draft | null>(null), [live, setLive] = useState<LiveNote['live']>(null)
  const [state, setState] = useState<'saved' | 'waiting' | 'saving' | 'offline' | 'out' | 'conflict'>('saved'), [message, setMessage] = useState(''), [panel, setPanel] = useState(false), [source, setSource] = useState(false), [round, setRound] = useState(0), [busy, setBusy] = useState(false)
  /** What the server has, and the newest text: kept beside React so a save never uses an old copy. */
  const now = useRef<{ draft: Draft | null; saved: NoteText | null; rev: number }>({ draft: null, saved: null, rev: 0 }), timer = useRef<ReturnType<typeof setTimeout>>(undefined), running = useRef<Promise<boolean> | null>(null)

  const load = useCallback(async (keepSpare = true) => {
    const list = await ask<{ folders: Folder[] }>('/api/admin/notes')
    let note: LiveNote | null = null
    try { note = (await ask<{ note: LiveNote }>(`/api/admin/notes?id=${id}`)).note } catch (cause) { if (!(cause instanceof Refused && cause.status === 404)) throw cause }
    const first = list.folders.find((one) => one.href === '/notes/thoughts') ?? list.folders[0]
    let next: Draft = note ? { id, ...text(note) } : { id, title: '', summary: '', folder: first?.href ?? '/notes', slug: '', body: '' }
    now.current = { draft: next, saved: text(next), rev: note?.rev ?? 0 }
    // Words that never reached the server, from a lost connection or an ended session.
    try { const kept = JSON.parse(localStorage.getItem(spare(id)) ?? 'null') as NoteText | null; if (keepSpare && kept && !same(kept, next)) { next = { id, ...text(kept) }; now.current.draft = next; setState('waiting'); setMessage('저장되지 않았던 내용을 이 컴퓨터에서 되살렸습니다.') } } catch {}
    setFolders(list.folders); setLive(note?.live ?? null); setDraft(next); setRound((value) => value + 1)
  }, [id])
  useEffect(() => { load().catch((cause) => setMessage(told(cause))) }, [load])

  const save = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current)
    if (running.current) return running.current.then(() => save())
    const { draft: current, saved, rev } = now.current
    if (!current || saved && same(current, saved)) return Promise.resolve(true)
    const sent = text(current)
    setState('saving')
    running.current = ask<{ rev: number }>('/api/admin/notes', 'PUT', { id, rev, ...sent }).then((answer) => {
      now.current.rev = answer.rev; now.current.saved = sent
      const done = same(now.current.draft!, sent)
      if (done) { try { localStorage.removeItem(spare(id)) } catch {} }
      setState(done ? 'saved' : 'waiting')
      return true
    }, (cause) => {
      setState(cause instanceof Refused ? cause.conflict ? 'conflict' : cause.status === 401 || cause.status === 403 ? 'out' : 'offline' : 'offline')
      if (cause instanceof Refused && cause.status === 422) setMessage(cause.message)
      return false
    }).finally(() => { running.current = null })
    return running.current
  }, [id])
  const change = useCallback((part: Partial<NoteText>) => {
    if (!now.current.draft) return
    const next = { ...now.current.draft, ...part }
    now.current.draft = next; setDraft(next)
    if (now.current.saved && same(next, now.current.saved)) return
    try { localStorage.setItem(spare(id), JSON.stringify(text(next))) } catch {}
    setState((value) => value === 'conflict' || value === 'out' ? value : 'waiting'); setMessage('')
    clearTimeout(timer.current); timer.current = setTimeout(() => void save(), 900)
  }, [id, save])
  useEffect(() => {
    if (state !== 'offline') return
    const again = setTimeout(() => void save(), 8000)
    return () => clearTimeout(again)
  }, [state, save])
  useEffect(() => {
    if (state === 'saved') return
    const stay = (event: BeforeUnloadEvent) => { event.preventDefault() }
    addEventListener('beforeunload', stay)
    return () => removeEventListener('beforeunload', stay)
  }, [state])
  useEffect(() => () => { clearTimeout(timer.current); void save() }, [save])
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key === 's') { event.preventDefault(); void save() } }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [save])

  const upload = useCallback(async (file: File) => {
    try { return (await ask<{ url: string }>('/api/admin/notes/image', 'POST', { data: await smaller(file) })).url } catch (cause) { setMessage(cause instanceof Refused ? cause.message : '사진을 올리지 못했습니다. JPEG, PNG, WebP로 다시 해 보세요.'); throw cause }
  }, [])
  async function act(action: 'publish' | 'withdraw' | 'delete') {
    if (action === 'delete' && !confirm('이 글을 지웁니다. 되돌릴 수 없습니다.')) return
    setBusy(true); setMessage('')
    try {
      if (!await save()) return
      const answer = await ask<{ note?: LiveNote; href?: string }>('/api/admin/notes', 'POST', { id, rev: now.current.rev, action, day: new Date().toLocaleDateString('sv-SE') })
      if (action === 'delete') { now.current.draft = null; try { localStorage.removeItem(spare(id)) } catch {} router.push('/notes/write'); router.refresh(); return }
      const note = answer.note!
      now.current.rev = note.rev; now.current.saved = text(note); now.current.draft = { id, ...text(note) }
      setDraft(now.current.draft); setLive(note.live); setPanel(false); setState('saved')
      setMessage(action === 'publish' ? '공개했습니다.' : '비공개로 돌렸습니다. 초안은 그대로 있습니다.')
      router.refresh()
    } catch (cause) { if (cause instanceof Refused && cause.conflict) setState('conflict'); else if (cause instanceof Refused && cause.status === 401) setState('out'); else setMessage(told(cause)) } finally { setBusy(false) }
  }

  if (!draft) return <p className="note-empty" lang="ko" role="status">{message || '글을 여는 중입니다.'}</p>
  const changed = !live || !same(draft, live), href = live ? `${live.folder}/${live.slug}` : null
  return (
    <div className="writer" lang="ko">
      <div className="writer-bar">
        <Link href="/notes/write">내 글</Link>
        <span role="status">{{ saved: now.current.rev ? '저장됨' : '새 글', waiting: '저장 중', saving: '저장 중', offline: '연결을 기다리는 중. 이 컴퓨터에는 남아 있습니다.', out: '로그인이 끝났습니다', conflict: '다른 창에서 바뀜' }[state]}</span>
        <button type="button" aria-pressed={source} onClick={() => { setSource(!source); setRound(round + 1) }}>Markdown</button>
        {href ? <Link href={href}>공개된 글 보기</Link> : null}
        <button type="button" className="action-button action-primary" aria-expanded={panel} disabled={busy || !changed} onClick={() => { if (!draft.slug) change({ slug: slugOf(draft.title) || `note-${new Date().toLocaleDateString('sv-SE')}` }); setPanel(!panel) }}>{live ? changed ? '바뀐 내용 공개' : '공개됨' : '공개하기'}</button>
      </div>
      {state === 'out' ? <div className="note-notice"><p>쓰던 내용은 이 컴퓨터에 남아 있습니다. 다시 로그인하면 이어서 저장합니다.</p><SignIn done={() => { setState('waiting'); void save() }} /></div> : null}
      {state === 'conflict' ? <div className="note-notice"><p>이 글이 다른 창이나 기기에서 바뀌었습니다. 어느 쪽을 남길까요?</p><button type="button" className="action-button" onClick={() => void ask<{ note: LiveNote }>(`/api/admin/notes?id=${id}`).then(({ note }) => { now.current.rev = note.rev; now.current.saved = text(note); setState('waiting'); return save() }, (cause) => setMessage(told(cause)))}>지금 이 창의 내용</button> <button type="button" className="action-button" onClick={() => { try { localStorage.removeItem(spare(id)) } catch {} void load(false).then(() => setState('saved'), (cause) => setMessage(told(cause))) }}>다른 쪽의 내용</button></div> : null}
      {message ? <p className="writer-message" role="alert">{message}</p> : null}
      {panel ? (
        <form className="writer-publish" onSubmit={(event) => { event.preventDefault(); void act('publish') }}>
          <label>폴더<select value={draft.folder} onChange={(event) => change({ folder: event.target.value })}>{folders.map((folder) => <option key={folder.href} value={folder.href}>{folder.title}</option>)}</select></label>
          <label>주소<input value={draft.slug} maxLength={80} required pattern="[a-z0-9]+(-[a-z0-9]+)*" title="영문 소문자, 숫자, 붙임표만 쓸 수 있습니다." autoCapitalize="none" autoComplete="off" onChange={(event) => change({ slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} /></label>
          <p>kwanho.dev{draft.folder}/{draft.slug}. 누구나 읽을 수 있게 됩니다. 회사 내부 정보가 들어 있지 않은지 한 번 더 봐 주세요.</p>
          <div><button type="submit" className="action-button action-primary" disabled={busy}>{busy ? '공개하는 중' : '지금 공개'}</button><button type="button" className="action-button" onClick={() => setPanel(false)}>취소</button></div>
        </form>
      ) : null}
      <textarea className="writer-title" aria-label="제목" placeholder="제목" rows={1} maxLength={120} value={draft.title} onChange={(event) => change({ title: event.target.value.replace(/\n/g, ' ') })} />
      <textarea className="writer-summary note-lead" aria-label="한 줄 설명" placeholder="한 줄 설명 (없어도 됩니다)" rows={1} maxLength={240} value={draft.summary} onChange={(event) => change({ summary: event.target.value.replace(/\n/g, ' ') })} />
      {source ? <textarea className="writer-source" aria-label="Markdown" spellCheck={false} value={draft.body} onChange={(event) => change({ body: event.target.value })} /> : <LiveEditor key={round} value={draft.body} change={(body) => change({ body })} upload={upload} />}
      <div className="writer-end">
        {live ? <button type="button" disabled={busy} onClick={() => void act('withdraw')}>비공개로 돌리기</button> : null}
        {now.current.rev ? <button type="button" disabled={busy} onClick={() => void act('delete')}>글 지우기</button> : null}
      </div>
    </div>
  )
}
