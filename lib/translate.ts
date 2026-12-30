export type Language = 'ko' | 'en' | 'ja'
export type Translate = (text: string) => Promise<string>

type BrowserTranslator = {
  availability(pair: { sourceLanguage: string; targetLanguage: string }): Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>
  create(options: { sourceLanguage: string; targetLanguage: string; signal?: AbortSignal; monitor?: (target: EventTarget) => void }): Promise<{ translate(text: string, options?: { signal?: AbortSignal }): Promise<string>; destroy(): void }>
}

/**
 * The one place that knows who translates. Today that is the translator built into Chrome and Edge: free, on the
 * reader's own computer, no key. A keyed service such as Google Cloud Translation would replace the body of this
 * function. Resolves to null when this browser cannot translate the pair.
 */
export async function openTranslator(from: Language, to: Language, signal: AbortSignal, onDownload: (part: number) => void): Promise<Translate | null> {
  const api = (globalThis as { Translator?: BrowserTranslator }).Translator
  const pair = { sourceLanguage: from, targetLanguage: to }
  if (!api) return null
  // Some Chromium-based apps expose the API without a translator behind it, and the question is never answered.
  const available = await Promise.race([api.availability(pair), new Promise<'unavailable'>((resolve) => setTimeout(resolve, 4000, 'unavailable'))])
  if (available === 'unavailable') return null
  const translator = await api.create({ ...pair, signal, monitor: (target) => target.addEventListener('downloadprogress', (event) => onDownload((event as ProgressEvent).loaded)) })
  signal.addEventListener('abort', () => translator.destroy(), { once: true })
  return (text) => translator.translate(text, { signal })
}

const SKIP = 'code, pre, svg, script, style, button, input, textarea, time, [translate="no"]'
const EMPHASIS = 'strong, em, b, i'

/** Which language a text is mostly written in. */
export function languageOf(text: string): Language {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja'
  const hangul = text.match(/[\uac00-\ud7a3]/g)?.length ?? 0, latin = text.match(/[a-z]/gi)?.length ?? 0
  return hangul > latin * 0.25 ? 'ko' : 'en'
}

/**
 * Runs of text to translate, in reading order. Only the text inside existing text nodes ever changes, so images,
 * charts, links and React's own elements stay as they are. A paragraph whose only markup is emphasis is one run,
 * because translating it in pieces would break the sentence.
 */
export function collectRuns(root: Element): Text[][] {
  const runs: Text[][] = [], byBlock = new Map<Element, Text[]>()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text, parent = node.parentElement
    if (!parent || !node.data.trim() || parent.closest(SKIP)) continue
    let block: Element = parent
    while (block.matches(EMPHASIS) && block.parentElement) block = block.parentElement
    const whole = Array.from(block.children).every((child) => child.matches(EMPHASIS) && !child.children.length)
    const open = whole ? byBlock.get(block) : undefined
    if (open) { open.push(node); continue }
    const run = [node]
    runs.push(run)
    if (whole) byBlock.set(block, run)
  }
  return runs
}
