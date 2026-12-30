'use client'

import { useEffect, useRef, useState } from 'react'
import { collectRuns, languageOf, openTranslator, type Language } from '@/lib/translate'

const languages: Array<[Language, string]> = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語']]
type State = { kind: 'original' | 'done' | 'unsupported' | 'failed' } | { kind: 'loading' | 'working'; part: number }

/** Translates the nearest [data-translate] in place. One control for every note; no translated files. */
export function TranslateControl({ source }: { source: Language }) {
  const box = useRef<HTMLDivElement>(null), originals = useRef(new Map<Text, string>()), job = useRef<AbortController | null>(null)
  const [language, setLanguage] = useState<Language>(source)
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

  const message = state.kind === 'loading' ? `번역기를 준비하는 중입니다${state.part ? ` (${Math.round(state.part * 100)}%)` : ''}`
    : state.kind === 'working' ? `번역하는 중입니다 (${Math.round(state.part * 100)}%)`
    : state.kind === 'done' ? '브라우저가 번역한 글입니다. 원문과 다를 수 있습니다.'
    : state.kind === 'unsupported' ? '이 브라우저에는 번역기가 들어 있지 않습니다. 컴퓨터의 Chrome이나 Edge에서 열거나, 브라우저 메뉴의 번역을 쓰세요.'
    : state.kind === 'failed' ? '번역하지 못했습니다. 잠시 뒤 다시 눌러 보세요.' : ''

  return (
    <div ref={box} className="translate-control" translate="no" lang="ko">
      <div role="group" aria-label="글의 언어">
        {languages.map(([code, label]) => <button key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => show(code)}>{label}{code === source ? <small lang="ko">원문</small> : null}</button>)}
      </div>
      <p role="status">{message}</p>
    </div>
  )
}
