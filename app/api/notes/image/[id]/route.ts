import { adminConfiguration, adminStore } from '@/lib/admin-config'
import { imageType, noteImageKey } from '@/lib/note-image'

export const runtime = 'nodejs'
/** A picture in a text written on the site. The address never changes its picture, so it may be kept for good. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, none = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  if (!/^[A-Za-z0-9_-]{22}$/.test(id)) return none()
  try {
    const config = adminConfiguration(), data = config && await adminStore(config).get<string>(noteImageKey(id)), bytes = data ? Buffer.from(data, 'base64') : null, type = bytes && imageType(bytes)
    return bytes && type ? new Response(bytes, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" } }) : none()
  } catch { return none() }
}
