'use client'

import { useEffect } from 'react'
import { PageWindow } from '@/components/desktop/page-window'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[kwanho.dev] Unhandled error:', error)
  }, [error])

  return (
    <PageWindow title="Something broke" className="alert-window">
      <main id="main-content" className="site-width notebook-error">
        <div>
          <h1>
            Something broke.
          </h1>
          <p>
            The page could not be loaded. Try again, or head back to the home page.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="text-link"
            >
              Try again
            </button>
            <a
              href="/"
              className="text-link"
            >
              Go home
            </a>
          </div>
        </div>
      </main>
    </PageWindow>
  )
}
