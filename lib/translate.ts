import type { Language } from './languages.ts'

/**
 * Text to translate, one block (paragraph, list item, button) at a time. The site and scripts/translate-pages.mjs both
 * use these functions, so the texts saved by the script are found again in the browser. Only the words inside existing
 * text nodes and four attributes ever change: images, code, links and React's own elements stay as they are.
 */
export type Spot = Text | Attr
export type Block = { key: string; nodes: Spot[] }
export type Saved = Record<string, string[]>

/** Text shown by every page (taskbar, menus, messages) is saved once under this name; the rest under its page. */
export const SHARED = '/site'
/** Owner pages: an editor must never find other words in its fields than the ones that are stored. */
export const isTranslatable = (path: string) => !/^\/(admin|cv\/submission|notes\/write|about\/manage|travel\/manage)(\/|$)/.test(path)

const KEEP = 'script, style, noscript, .sticker, [data-nosnippet], [translate="no"]'
const NEVER = `${KEEP}, pre, textarea, input`
/** Words a reader meets without seeing them as text: tooltips, screen-reader names, empty fields, pictures. */
const SPOKEN = ['aria-label', 'title', 'placeholder', 'alt'] as const
export const spokenAttributes: string[] = [...SPOKEN]
const FIXED = 'code, time, [data-value]'
const INLINE = 'a, strong, em, b, i, u, span, small, code, mark, sub, sup, abbr, time, cite, q, kbd, tspan'
export const JOIN = '\u2016'

/** Whether an element has words of its own around its links and emphasis. A plain row of links or labels does not. */
const isSentence = (element: Element) => element.matches(INLINE) || Array.from(element.childNodes).some((node) => node.nodeType === 3 && /[\p{L}\p{N}]/u.test(node.nodeValue ?? ''))

export function collectBlocks(root: Element, textOf: (node: Spot) => string = (node) => node.nodeValue ?? ''): Block[] {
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
    const nodes: Spot[] = [], parts: string[] = []
    for (const node of group) {
      const text = textOf(node).replace(/\s+/g, ' '), fixed = node.parentElement?.closest(FIXED)
      // Code gives the translator context; a date or a visitor's own words only change the key.
      if (fixed) parts.push(fixed.matches('code') ? `\u27e6${text}\u27e7` : '\u27e6\u27e7')
      else if (/\p{L}/u.test(text)) { parts.push(text); nodes.push(node) }
    }
    if (nodes.length) blocks.push({ key: parts.join(JOIN).trim(), nodes })
  }
  for (const element of root.querySelectorAll(SPOKEN.map((name) => `[${name}]`).join())) {
    if (element.closest(KEEP)) continue
    for (const name of SPOKEN) {
      const spot = element.getAttributeNode(name), text = spot ? textOf(spot).replace(/\s+/g, ' ').trim() : ''
      if (spot && /\p{L}/u.test(text)) blocks.push({ key: text, nodes: [spot] })
    }
  }
  return blocks
}

/** Which language a text is mostly written in. The site is written in Korean and English. */
export function languageOf(text: string): 'ko' | 'en' | 'ja' {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja'
  const hangul = text.match(/[\uac00-\ud7a3]/g)?.length ?? 0, latin = text.match(/[a-z]/gi)?.length ?? 0
  return hangul > latin * 0.25 ? 'ko' : 'en'
}

/** Whether a reader of this language needs a translation. Abbreviations, addresses and figures read the same everywhere. */
export function needsTranslation(key: string, language: Language) {
  const words = key.replace(/\u27e6[^\u27e7]*\u27e7|\S+@\S+|\S+\.(?:dev|com|org|io)\S*/g, ' ')
  if (/[\uac00-\ud7a3]/.test(words)) return language !== 'ko' || languageOf(words) !== 'ko'
  return language !== 'en' && /\p{Ll}{2}/u.test(words)
}

const NUMBER = /\d+(?:[.,]\d+)*/g
/**
 * Finds the saved words for a text. Without an exact match it accepts the same text with other numbers ("5 mos" for
 * "6 mos"), and then a row whose parts are each saved on their own.
 */
export function finder(saved: Saved) {
  const patterns = new Map<string, string>()
  for (const [key, words] of Object.entries(saved)) {
    const numbers = key.match(NUMBER)
    // Only where every number stands in the translation as it does in the source, and no two can be mixed up.
    if (numbers && new Set(numbers).size === numbers.length && [...numbers].sort().join() === (words.join(' ').match(NUMBER) ?? []).sort().join()) patterns.set(key.replace(NUMBER, '#'), key)
  }
  function one(key: string) {
    if (saved[key]) return saved[key]
    const numbers = key.match(NUMBER), model = numbers && patterns.get(key.replace(NUMBER, '#'))
    if (!model) return null
    const old = model.match(NUMBER)!
    return saved[model].map((text) => text.replace(NUMBER, (number) => numbers[old.indexOf(number)]))
  }
  return (key: string): string[] | null => {
    const whole = one(key)
    if (whole || !key.includes(JOIN)) return whole
    const parts = key.split(JOIN).filter((part) => !/^\u27e6[^]*\u27e7$/.test(part)).map((part) => {
      const words = one(part.trim()) ?? (/\p{Ll}{2}|[\uac00-\ud7a3]/u.test(part) ? null : [part])
      return words?.length === 1 ? part.match(/^\s*/)![0] + words[0].trim() + part.match(/\s*$/)![0] : null
    })
    return parts.every((part) => part !== null) ? parts as string[] : null
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const now: Record<Language, string> = { ko: '현재', en: 'Present', ja: '現在', fr: 'aujourd’hui', nl: 'heden', de: 'heute' }
/** An English date as it is written in another language: "Aug 2026–Present", "1 January 2027". */
export const translateDate = (text: string, language: Language) => text
  .replace(/(?:(\d{1,2}) )?\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{4})/g, (_, day, month, year) => new Intl.DateTimeFormat(language, { year: 'numeric', month: 'short', day: day ? 'numeric' : undefined }).format(new Date(+year, MONTHS.indexOf(month), +(day ?? 1))))
  .replace(/\bPresent\b/g, now[language])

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
