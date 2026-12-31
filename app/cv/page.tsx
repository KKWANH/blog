import type { Metadata } from 'next'
import { PageWindow } from '@/components/desktop/page-window'
import { HtmlCv } from '@/components/html-cv'

export const metadata: Metadata = {
  title: 'CV — Kwanho Kim',
  description: 'Software Engineer CV: experience at KLA, Pickit 3D and Bosch, education and technical skills.',
}

export default function CvPage() {
  return (
    <PageWindow title="CV" icon="cv" className="cv-window">
      <main id="main-content" className="cv-route-page" lang="en" translate="no">
        <HtmlCv />
      </main>
    </PageWindow>
  )
}
