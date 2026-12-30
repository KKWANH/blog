import '@fontsource/jua/400.css'
import '../../styles/notes.css'
import { PageWindow } from '@/components/desktop/page-window'
import { NotesShell } from '@/components/notes-app/notes-shell'
import { getNoteTree, showEmptyNotes } from '@/lib/notes'

export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageWindow title="Notes" className="notes-app">
      <NotesShell tree={getNoteTree()} canCreate={showEmptyNotes}>{children}</NotesShell>
    </PageWindow>
  )
}
