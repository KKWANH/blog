import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AboutWindow } from '@/components/about-window'
import { PageWindow } from '@/components/desktop/page-window'
import {
  ContentFooterMeta,
  ContentHero,
} from '@/components/content-shell'
import { MarkdownBody } from '@/components/markdown-body'
import {
  getAllContentPages,
  getContentPage,
  rewriteRelativeMedia,
  rewriteRelativeMediaInReactNode,
} from '@/lib/content'
import { shareImage } from '@/lib/share-image'
import { absoluteUrl } from '@/lib/site'
import { extractTocItemsFromMarkdown, type TocItem } from '@/lib/toc'

export const dynamicParams = false

function decodeSlug(slug: string[]) {
  return slug.map((segment) => {
    try {
      return decodeURIComponent(segment)
    } catch {
      return segment
    }
  })
}

export async function generateStaticParams() {
  // /notes has its own workspace route.
  return getAllContentPages().filter((page) => page.slug[0] !== 'notes').map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const { slug } = await params
  const page = getContentPage(decodeSlug(slug))
  if (!page) return {}

  const baseMetadata = page.metadata ?? {
    title: page.title,
    description: page.description ?? page.excerpt,
  }

  return {
    ...baseMetadata,
    alternates: { canonical: page.href },
    openGraph: {
      url: absoluteUrl(page.href),
      type: 'article',
      title: baseMetadata.title ?? page.title,
      description: baseMetadata.description ?? page.description ?? page.excerpt,
      images: [shareImage(page.href, page.title)],
    },
  }
}

/** Content keeps one shared reading layout across Markdown and interactive pages. */
export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = await params
  const decodedSlug = decodeSlug(slug)
  const page = getContentPage(decodedSlug)

  if (!page) {
    notFound()
  }

  const markdownToc =
    page.kind === 'markdown' ? extractTocItemsFromMarkdown(page.content ?? '') : []
  const tocItems = page.kind === 'tsx' ? page.toc ?? [] : markdownToc
  const showInlineToc = (page.showToc ?? false) && tocItems.length > 0
  const Component = page.Component
  const html =
    page.kind === 'markdown' ? rewriteRelativeMedia(page.html ?? '', decodedSlug) : ''

  const isAbout = page.slugPath === 'about'

  // The travel atlas fills its window, without a reading column.
  if (page.bodyClassName === 'atlas-page' && Component) {
    return (
      <PageWindow title="Map" icon="map" className="atlas-window">
        <main id="main-content" className="atlas-page">
          <Component />
        </main>
      </PageWindow>
    )
  }

  if (isAbout && Component) {
    return (
      <PageWindow title="About me" icon="about" className="about-window">
        <AboutWindow>
          <article lang={page.lang} className="content-body profile-page">{rewriteRelativeMediaInReactNode(<Component />, decodedSlug)}</article>
        </AboutWindow>
      </PageWindow>
    )
  }

  return (
    <PageWindow title={page.title}>
      <main id="main-content" className="site-width">
        <ContentHero page={page} decodedSlug={decodedSlug} />

        <article
          lang={page.lang}
          className={`content-body ${page.bodyClassName ?? ''}`}
        >
          {showInlineToc ? <InlineToc items={tocItems} lang={page.lang} /> : null}

          {page.kind === 'markdown' ? (
            <MarkdownBody html={html} />
          ) : Component ? (
            <div>{rewriteRelativeMediaInReactNode(<Component />, decodedSlug)}</div>
          ) : null}

          {page.bodyClassName !== 'profile-page' ? <ContentFooterMeta page={page} /> : null}
        </article>
      </main>
    </PageWindow>
  )
}

function InlineToc({ items, lang }: { items: TocItem[]; lang?: string }) {
  return (
    <details className="reading-toc" lang="en">
      <summary>On this page</summary>
      <nav aria-label="Table of contents">
      <ul lang={lang}>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={item.level === 3 ? 'toc-nested' : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      </nav>
    </details>
  )
}
