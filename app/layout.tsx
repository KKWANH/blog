import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { LanguageProvider } from '@/components/language-provider'
import { MotionProvider } from '@/components/motion-provider'
import { VisitStatisticsProvider } from '@/components/visit-statistics'
import { displayScript } from '@/lib/display'
import { shareImage } from '@/lib/share-image'
import { siteUrl } from '@/lib/site'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './globals.css'
import '../styles/notebook.css'
import '../styles/fieldbook.css'
import '../styles/cinema.css'
import '../styles/profile.css'
import '../styles/mind-map.css'
import '../styles/skill-editor.css'
import '../styles/stationery.css'
import '../styles/admin.css'
import '../styles/atlas.css'
import '../styles/side-list.css'
import '../styles/site.css'
import '../styles/stickers.css'
import '../styles/retro.css'

const figtree = localFont({
  src: '../public/font/Figtree.woff2',
  variable: '--font-figtree',
  weight: '300 900',
  preload: false,
  display: 'swap',
})

const bastliga = localFont({
  src: '../public/font/Bastliga-One.woff',
  variable: '--font-signature',
  weight: '400',
  preload: false, // 150KB, and only the business card needs it
  display: 'swap',
})

const description =
  'Kwanho Kim, Software Engineer at KLA in Leuven. C++ device software, machine interfaces, projects and technical notes.'

export const metadata: Metadata = {
  title: {
    default: 'Kwanho Kim — kwanho.dev',
    template: '%s · kwanho.dev',
  },
  description,
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'kwanho.dev',
    title: 'Kwanho Kim — kwanho.dev',
    description,
    images: [shareImage('/', 'Kwanho Kim, software engineer at KLA')],
  },
  // Title, text and picture come from each page's openGraph.
  twitter: { card: 'summary_large_image' },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-motion="off" suppressHydrationWarning>
      <head>
        {/* Stops extension dark-mode generators (Dark Reader) from repainting the business card. */}
        <meta name="darkreader-lock" />
        <script dangerouslySetInnerHTML={{ __html: displayScript }} />
      </head>
      <body className={`${figtree.variable} ${bastliga.variable} font-sans antialiased`}>
        <a className="skip-link" href="#main-content">Skip to content</a>
          <MotionProvider>
            <VisitStatisticsProvider possible={process.env.NODE_ENV !== 'production' || process.env.ANALYTICS_ENABLED === '1'}>
              <LanguageProvider>{children}</LanguageProvider>
            </VisitStatisticsProvider>
          </MotionProvider>
      </body>
    </html>
  )
}
