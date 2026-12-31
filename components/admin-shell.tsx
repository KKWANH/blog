import type { ReactNode } from 'react'

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="admin-viewport">
      <header className="admin-site-header site-width">
        <a href="/"><span className="site-mark" aria-hidden="true" />kwanho.dev</a>
        <nav aria-label="Owner"><a href="/admin">Statistics</a><a href="/admin/ai">AI usage</a></nav>
      </header>
      <main id="main-content" className="site-width admin-page">
        {children}
      </main>
    </div>
  )
}
