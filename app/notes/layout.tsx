import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '../../styles/notes.css'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { NotesShell } from '@/components/notes-app/notes-shell'
import { getNoteTree, showEmptyNotes } from '@/lib/notes'

export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="notes-app">
      <SiteHeader />
      <NotesShell tree={getNoteTree()} canCreate={showEmptyNotes}>{children}</NotesShell>
      <SiteFooter />
    </div>
  )
}
