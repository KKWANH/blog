'use client'

import { useEffect, useRef, useState } from 'react'
import { collectRuns, languageOf, openTranslator, type Language } from '@/lib/translate'

const languages: Array<[Language, string]> = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語']]
// The reader who presses English or 日本語 reads the answer in that language.
const messages: Record<Language, Record<'loading' | 'working' | 'done' | 'unsupported' | 'failed', string>> = {
  ko: { loading: '번역기를 준비하는 중입니다', working: '번역하는 중입니다', done: '브라우저가 번역한 글입니다. 원문과 다를 수 있습니다.', unsupported: '이 브라우저에는 번역기가 들어 있지 않습니다. 컴퓨터의 Chrome이나 Edge에서 열거나, 브라우저 메뉴의 번역을 쓰세요.', failed: '번역하지 못했습니다. 잠시 뒤 다시 눌러 보세요.' },
  en: { loading: 'Getting the translator ready', working: 'Translating', done: 'Translated by your browser. It may differ from the original.', unsupported: 'This browser has no built-in translator. Open the page in Chrome or Edge on a computer, or use Translate in your browser\u2019s menu.', failed: 'The translation did not work. Try again in a moment.' },
  ja: { loading: '翻訳機能を準備しています', working: '翻訳しています', done: 'ブラウザーが翻訳した文章です。原文と異なる場合があります。', unsupported: 'このブラウザーには翻訳機能がありません。パソコンのChromeかEdgeで開くか、ブラウザーのメニューにある翻訳をお使いください。', failed: '翻訳できませんでした。しばらくしてからもう一度お試しください。' },
}
type State = { kind: 'original' | 'done' | 'unsupported' | 'failed' } | { kind: 'loading' | 'working'; part: number }

/** Translates the nearest [data-translate] in place. One control for every note; no translated files. */
export function TranslateControl({ source }: { source: Language }) {
  const box = useRef<HTMLDivElement>(null), originals = useRef(new Map<Text, string>()), job = useRef<AbortController | null>(null)
  const [language, setLanguage] = useState<Language>(source)
  const [asked, setAsked] = useState<Language>(source)
  const [state, setState] = useState<State>({ kind: 'original' })

  function restore() {
    job.current?.abort()
    originals.current.forEach((text, node) => { node.data = text })
    originals.current.clear()
    box.current?.closest('[data-translate]')?.querySelector('article')?.setAttribute('lang', source)
  }
  useEffect(() => () => job.current?.abort(), [])

  async function show(target: Language) {
    const root = box.current?.closest('[data-translate]')
    if (!root) return
    restore()
    setLanguage(target)
    setAsked(target)
    if (target === source) { setState({ kind: 'original' }); return }
    const current = new AbortController()
    job.current = current
    setState({ kind: 'loading', part: 0 })
    try {
      const translate = await openTranslator(source, target, current.signal, (part) => { if (!current.signal.aborted) setState({ kind: 'loading', part }) })
      if (current.signal.aborted) return
      if (!translate) { setLanguage(source); setState({ kind: 'unsupported' }); return }
      const runs = collectRuns(root).filter((run) => languageOf(run.map((node) => node.data).join('')) === source)
      for (const [index, run] of runs.entries()) {
        const text = run.map((node) => node.data).join('')
        const result = await translate(text.trim())
        if (current.signal.aborted) return
        const carrier = run.find((node) => !node.parentElement?.matches('strong, em, b, i')) ?? run[0]
        for (const node of run) { originals.current.set(node, node.data); node.data = node === carrier ? (text.match(/^\s*/)?.[0] ?? '') + result + (text.match(/\s*$/)?.[0] ?? '') : '' }
        if (index % 5 === 0) setState({ kind: 'working', part: index / runs.length })
      }
      root.querySelector('article')?.setAttribute('lang', target)
      setState({ kind: 'done' })
    } catch {
      if (current.signal.aborted) return
      restore()
      setLanguage(source)
      setState({ kind: 'failed' })
    }
  }

  const percent = 'part' in state && state.part ? ` (${Math.round(state.part * 100)}%)` : ''
  const message = state.kind === 'original' ? '' : messages[asked][state.kind] + percent

  return (
    <div ref={box} className="translate-control" translate="no" lang="ko">
      <div role="group" aria-label="글의 언어">
        {languages.map(([code, label]) => <button key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => show(code)}>{label}{code === source ? <small lang="ko">원문</small> : null}</button>)}
      </div>
      <p role="status" lang={asked}>{message}</p>
    </div>
  )
}
