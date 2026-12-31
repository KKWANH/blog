import '../../styles/notes.css'
import { PageWindow } from '@/components/desktop/page-window'
import { NotesShell } from '@/components/notes-app/notes-shell'
import { publishedNotes } from '@/lib/live-notes'
import { getNoteTree, showEmptyNotes, type NoteNode } from '@/lib/notes'

/** The list needs names, not whole texts. */
const names = (nodes: NoteNode[]): NoteNode[] => nodes.map(({ live, ...node }) => ({ ...node, children: names(node.children) }))

export default async function NotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageWindow title="Notes" icon="notes" className="notes-app">
      <NotesShell tree={names(getNoteTree(await publishedNotes()))} canCreate={showEmptyNotes}>{children}</NotesShell>
    </PageWindow>
  )
}
