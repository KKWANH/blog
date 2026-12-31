import type { MetadataRoute } from 'next'
import { getAllContentPages } from '@/lib/content'
import { noteHref, publishedNotes } from '@/lib/live-notes'
import { absoluteUrl } from '@/lib/site'
import { photographyPublished } from '@/lib/photographs'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const written = (await publishedNotes()).map((note) => ({ url: absoluteUrl(noteHref(note)), lastModified: new Date(note.date), changeFrequency: 'monthly' as const, priority: .7 }))
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl('/'),
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ]

  const contentRoutes: MetadataRoute.Sitemap = getAllContentPages().filter((page) => page.href !== '/projects').map((page) => ({
    url: absoluteUrl(page.href),
    lastModified: page.date ? new Date(page.date) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticRoutes, ...contentRoutes, ...written, ...(photographyPublished ? [{ url: absoluteUrl('/photography'), changeFrequency: 'monthly' as const, priority: .6 }] : [])]
}
