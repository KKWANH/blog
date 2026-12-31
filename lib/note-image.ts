export const noteImageKey = (id: string) => `note-image:${id}`
/** By the first bytes, not by what the sender says. */
export function imageType(bytes: Buffer) {
  if (bytes.length < 16) return null
  if (bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png'
  return null
}
