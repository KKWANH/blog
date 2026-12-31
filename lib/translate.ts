import type { Language } from './languages.ts'

/**
 * Text to translate, one block (paragraph, list item, button) at a time. The site and scripts/translate-pages.mjs both
 * use these functions, so the texts saved by the script are found again in the browser. Only the words inside existing
 * text nodes ever change: images, code, charts, links and React's own elements stay as they are.
 */
export type Block = { key: string; nodes: Text[] }
export type Saved = Record<string, string[]>

const NEVER = 'script, style, svg, pre, textarea, input, select, [data-nosnippet], [translate="no"]'
const FIXED = 'code, time'
const INLINE = 'a, strong, em, b, i, u, span, small, code, mark, sub, sup, abbr, time, cite, q, kbd'
export const JOIN = '\u2016'

/** Whether an element has words of its own around its links and emphasis. A plain row of links or labels does not. */
const isSentence = (element: Element) => element.matches(INLINE) || Array.from(element.childNodes).some((node) => node.nodeType === 3 && /[\p{L}\p{N}]/u.test(node.nodeValue ?? ''))

export function collectBlocks(root: Element, textOf: (node: Text) => string = (node) => node.data): Block[] {
  const groups = new Map<Element, Text[]>()
  const walker = root.ownerDocument.createTreeWalker(root, 4 /* text */)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text, parent = node.parentElement
    if (!parent || !textOf(node).trim() || parent.closest(NEVER)) continue
    let block: Element = parent
    while (block !== root && block.matches(INLINE) && block.parentElement && isSentence(block.parentElement)) block = block.parentElement
    const group = groups.get(block)
    if (group) group.push(node)
    else groups.set(block, [node])
  }
  const blocks: Block[] = []
  for (const group of groups.values()) {
    const nodes: Text[] = [], parts: string[] = []
    for (const node of group) {
      const text = textOf(node).replace(/\s+/g, ' '), fixed = node.parentElement?.closest(FIXED)
      // Code gives the translator context; a date only changes the key from one build to the next.
      if (fixed) parts.push(fixed.matches('time') ? '\u27e6\u27e7' : `\u27e6${text}\u27e7`)
      else if (/\p{L}/u.test(text)) { parts.push(text); nodes.push(node) }
    }
    if (nodes.length) blocks.push({ key: parts.join(JOIN).trim(), nodes })
  }
  return blocks
}

/** Which language a text is mostly written in. The site is written in Korean and English. */
export function languageOf(text: string): 'ko' | 'en' | 'ja' {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja'
  const hangul = text.match(/[\uac00-\ud7a3]/g)?.length ?? 0, latin = text.match(/[a-z]/gi)?.length ?? 0
  return hangul > latin * 0.25 ? 'ko' : 'en'
}

type BrowserTranslator = {
  availability(pair: { sourceLanguage: string; targetLanguage: string }): Promise<string>
  create(options: { sourceLanguage: string; targetLanguage: string; signal?: AbortSignal }): Promise<{ translate(text: string, options?: { signal?: AbortSignal }): Promise<string> }>
}

/** For text with no saved translation: the translator built into desktop Chrome and Edge. Null where there is none. */
export async function browserTranslator(from: string, to: Language, signal: AbortSignal) {
  const api = (globalThis as { Translator?: BrowserTranslator }).Translator
  if (!api) return null
  const pair = { sourceLanguage: from, targetLanguage: to }
  try {
    // Some Chromium-based apps expose the API without a translator behind it, and the question is never answered.
    const ready = await Promise.race([api.availability(pair), new Promise<string>((resolve) => setTimeout(resolve, 3000, 'unavailable'))])
    if (ready === 'unavailable') return null
    const translator = await api.create({ ...pair, signal })
    return (text: string) => translator.translate(text, { signal })
  } catch { return null }
}
