// Stops a build when a published Markdown note about semiconductors has blanks left or facts without a source.
// Drafts are skipped. See contents/notes/semiconductor/_writing-guide.md.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function problems(text) {
  const [, front = '', body = text] = text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
  if (/^draft\s*:\s*true\s*$/m.test(front)) return []
  const found = [], [main, sources = ''] = body.split(/^## 출처\s*$/m)
  for (const [blank] of body.matchAll(/\[(?:직접 쓰기|확인 필요)[^\]]*\]/g)) found.push(`a blank is left: ${blank.slice(0, 60)}`)
  if (!/^updated\s*:\s*\d{4}-\d{2}-\d{2}\s*$/m.test(front)) found.push('the "updated: YYYY-MM-DD" line is missing')
  const listed = [...sources.matchAll(/^(\d+)\. (.*)$/gm)]
  if (!listed.length) found.push('the "## 출처" list is missing or empty')
  for (const [, number, line] of listed) if (!/https?:\/\//.test(line)) found.push(`source ${number} has no link`)
  const numbers = new Set(listed.map(([, number]) => number)), used = [...main.matchAll(/<sup>([\d, ]+)<\/sup>/g)].flatMap(([, list]) => list.split(',').map((one) => one.trim()))
  if (!used.length) found.push('no sentence points to a source')
  for (const number of new Set(used)) if (!numbers.has(number)) found.push(`source ${number} is not in the list`)
  for (const [, chart] of body.matchAll(/^```chart\n([\s\S]*?)\n```$/gm)) if (!JSON.parse(chart).source) found.push('a chart has no source')
  return found
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../contents/notes/semiconductor')
  const bad = fs.readdirSync(root, { recursive: true }).filter((file) => path.basename(file) === 'index.md').flatMap((file) => problems(fs.readFileSync(path.join(root, file), 'utf8')).map((problem) => `${file}: ${problem}`))
  if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
  console.log('Published notes have their sources.')
}
