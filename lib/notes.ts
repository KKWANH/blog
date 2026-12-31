import fs from 'node:fs'
import path from 'node:path'
import { CONTENT_ROOT } from '@/lib/content-paths'
import { getContentPage } from '@/lib/content'

export const noteColors = ['yellow', 'blue', 'green', 'red', 'pink'] as const
export type NoteColor = (typeof noteColors)[number]
export type NoteNode = {
  title: string
  /** English folder name, for the home page and English translations. */
  titleEn: string
  href: string
  kind: 'folder' | 'page'
  color: NoteColor
  /** One line about a folder, or the subtitle of a page. */
  summary?: string
  /** The stage a process step belongs to; a folder whose children have one is shown as a sticker album. */
  stage?: string
  /** The day the text last changed, YYYY-MM-DD. */
  updated?: string
  /** Nothing published yet: no text, or a draft. Shown while developing, left out of the public site. */
  empty: boolean
  draft: boolean
  children: NoteNode[]
}
type FolderFile = { title?: string; titleEn?: string; order?: number; color?: NoteColor; page?: boolean; summary?: string; stage?: string }

export const showEmptyNotes = process.env.NODE_ENV === 'development'

function readFolderFile(directory: string): FolderFile {
  const file = path.join(directory, 'folder.json')
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) as FolderFile : {}
}

function readChildren(slug: string[], inherited: NoteColor): NoteNode[] {
  const directory = path.join(CONTENT_ROOT, ...slug)
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !/^[._]/.test(entry.name))
    .map((entry) => {
      const next = [...slug, entry.name], meta = readFolderFile(path.join(directory, entry.name)), page = getContentPage(next)
      const color = meta.color && noteColors.includes(meta.color) ? meta.color : inherited
      const children = readChildren(next, color)
      const node: NoteNode = {
        title: meta.title ?? page?.title ?? entry.name,
        titleEn: meta.titleEn ?? meta.title ?? page?.title ?? entry.name,
        href: `/${next.map(encodeURIComponent).join('/')}`,
        kind: page || meta.page ? 'page' : 'folder',
        color,
        summary: meta.summary ?? page?.subtitle,
        stage: meta.stage,
        updated: page?.updated ?? page?.date,
        draft: page?.draft ?? false,
        empty: (!page || page.draft === true) && children.every((child) => child.empty),
        children,
      }
      return { node, order: meta.order ?? 1000 }
    })
    .filter(({ node }) => showEmptyNotes || !node.empty)
    .sort((left, right) => left.order - right.order || left.node.title.localeCompare(right.node.title, 'ko'))
    .map(({ node }) => node)
}

/** The folders under contents/notes are the menu, the addresses and the folder pages. */
export function getNoteTree() {
  return readChildren(['notes'], 'yellow')
}

export function flattenNotes(nodes: NoteNode[]): NoteNode[] {
  return nodes.flatMap((node) => [node, ...flattenNotes(node.children)])
}

/** The node at an address, with the folders above it. */
export function findNote(nodes: NoteNode[], href: string, trail: NoteNode[] = []): { node: NoteNode; trail: NoteNode[] } | null {
  for (const node of nodes) {
    if (node.href === href) return { node, trail }
    const inside = findNote(node.children, href, [...trail, node])
    if (inside) return inside
  }
  return null
}
