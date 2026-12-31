import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { DesktopIcon, type DesktopIconName } from '@/components/desktop/icons'
import { FolderIcon } from '@/components/notes-app/icons'
import { getAllContentPages, getContentPage } from '@/lib/content'
import { findNote, flattenNotes, getNoteTree } from '@/lib/notes'
import { photographyPublished } from '@/lib/photographs'

// Drawn once at build time, from the same published lists as the pages, so a draft title never gets a picture.
export const dynamic = 'force-static'
export const dynamicParams = false

const named: Record<string, { bar: string; title: string; icon: DesktopIconName }> = {
  '/about': { bar: 'About me', title: 'Work, projects and the person behind them', icon: 'about' },
  '/travel': { bar: 'Map', title: 'Places I\u2019ve been', icon: 'map' },
  '/photography': { bar: 'Photos', title: 'Frames to keep', icon: 'photos' },
}
const folders: Record<string, [string, string]> = { yellow: ['#ffc92e', '#dfa200'], blue: ['#5b9bff', '#2f6fdb'], green: ['#4cc48d', '#23905f'], red: ['#ff7759', '#d1452a'], pink: ['#ff9cc8', '#d95f97'] }

export function generateStaticParams() {
  const pages = getAllContentPages().filter((page) => page.slug[0] !== 'notes').map((page) => page.href)
  const notes = flattenNotes(getNoteTree()).map((node) => decodeURI(node.href))
  return ['/home', '/notes', ...(photographyPublished ? ['/photography'] : []), ...pages, ...notes].map((href) => ({ path: `${href}.png`.split('/').slice(1) }))
}

const asset = (name: string) => readFile(join(process.cwd(), 'assets', name))
const uri = (data: Buffer | string, type: string) => `data:${type};base64,${Buffer.from(data).toString('base64')}`

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const segments = (await params).path.map(decodeURIComponent), href = `/${segments.join('/').replace(/\.png$/, '')}`
  const note = href.startsWith('/notes/') ? findNote(getNoteTree(), href)?.node : undefined
  const page = getContentPage(href.slice(1).split('/'))
  const about = named[href]
  const title = href === '/home' ? 'Kwanho Kim' : href === '/notes' ? 'Notes' : about?.title ?? page?.title ?? note?.title
  if (!title) return new Response('Not found', { status: 404 })

  const [ground, portrait, bold] = await Promise.all([asset('og-ground.png'), asset('og-portrait.png'), readFile(join(process.cwd(), 'node_modules/pretendard/dist/web/static/woff/Pretendard-Bold.woff'))])
  const [front, back] = folders[note?.color ?? 'yellow'] ?? folders.yellow
  const home = href === '/home', bar = home ? 'Profile' : about?.bar ?? (href.startsWith('/notes') ? 'Notes' : 'Projects')

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Pretendard', color: '#17191c' }}>
      <img src={uri(ground, 'image/png')} width={1200} height={630} style={{ position: 'absolute', top: 0, left: 0 }} />
      <div style={{ display: 'flex', flexDirection: 'column', width: 1000, height: 460, background: '#fff', border: '2px solid #c9ced6', borderRadius: 22, boxShadow: '0 26px 50px rgba(16, 32, 60, .35)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 62, padding: '0 28px', borderBottom: '2px solid #e3e6eb', fontSize: 27, color: '#5d636b' }}>
          {bar}
          <div style={{ display: 'flex', gap: 14 }}>{['#ffc92e', '#5b9bff', '#ff7759'].map((colour) => <div key={colour} style={{ width: 20, height: 20, borderRadius: 10, background: colour }} />)}</div>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
          {home
            ? <img src={uri(portrait, 'image/png')} width={300} height={386} style={{ borderBottomLeftRadius: 20 }} />
            : <div style={{ display: 'flex', width: 280, justifyContent: 'center', transform: 'scale(2.1)' }}>{about ? <div style={{ display: 'flex', width: 96, height: 80 }}><DesktopIcon name={about.icon} /></div> : <div style={{ display: 'flex', width: 96, height: 80 }}><FolderIcon front={front} back={back} papers={1} /></div>}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: home ? '0 40px 0 48px' : '0 56px 0 24px' }}>
            <div style={{ display: 'flex', fontSize: home ? 80 : title.length > 34 ? 54 : 68, lineHeight: 1.15, wordBreak: 'keep-all' }}>{title}</div>
            <div style={{ display: 'flex', marginTop: 20, fontSize: 32, color: '#5d636b' }}>{home ? 'Software engineer in Leuven' : 'kwanho.dev'}</div>
          </div>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: 'Pretendard', data: bold, weight: 700, style: 'normal' }] },
  )
}
