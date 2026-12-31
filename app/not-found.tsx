import Link from 'next/link'
import { PageWindow } from '@/components/desktop/page-window'
import { Sticker } from '@/components/desktop/sticker'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <PageWindow title="Not found" className="alert-window">
      <main id="main-content" className="site-width notebook-error">
        <div>
          <Sticker name="lost" />
          <h1>
            Not found.
          </h1>
          <p>
            Error 404: this page doesn&apos;t exist or has been moved.
          </p>
          <Link
            href="/"
            className="text-link"
          >
            <ArrowLeft aria-hidden="true" /> Back home
          </Link>
        </div>
      </main>
    </PageWindow>
  )
}
