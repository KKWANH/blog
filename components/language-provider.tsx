'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LANGUAGE_KEY, isLanguage, messages, translationFile, type Language } from '@/lib/languages'
import { browserTranslator, collectBlocks, languageOf, type Block, type Saved } from '@/lib/translate'

type Choice = Language | 'original'
type State = 'original' | 'working' | 'done' | 'partly' | 'failed'
const LanguageContext = createContext<{ language: Choice; state: State; choose: (language: Choice) => void } | null>(null)
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))

/** Shows the page in the reader's language: saved translations first, the browser's own translator for the rest. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const path = usePathname()
  const [language, setLanguage] = useState<Choice>('original')
  const [state, setState] = useState<State>('original')
  const [notice, setNotice] = useState(false)
  const changed = useRef(new Map<Text, { from: string; to: string }>()), shown = useRef<Choice>('original')

  useEffect(() => { try { const saved = localStorage.getItem(LANGUAGE_KEY); if (isLanguage(saved)) setLanguage(saved) } catch {} }, [])

  function choose(next: Choice) {
    setLanguage(next)
    try { if (next === 'original') localStorage.removeItem(LANGUAGE_KEY); else localStorage.setItem(LANGUAGE_KEY, next) } catch {}
  }

  useEffect(() => {
    const page = document.querySelector('.desk-page'), html = document.documentElement
    if (shown.current !== language) {
      // React may have written newer text since; only our own words are taken back.
      changed.current.forEach(({ from, to }, node) => { if (node.data === to) node.data = from })
      changed.current.clear()
      shown.current = language
    }
    changed.current.forEach((_, node) => { if (!node.isConnected) changed.current.delete(node) })
    if (language === 'original' || !page) { setState('original'); setNotice(false); return }

    const target = language, job = new AbortController(), { signal } = job
    const marked: Array<[Element, string]> = []
    let saved: Saved = {}, timer = 0, unknown = 0

    const textOf = (node: Text) => { const entry = changed.current.get(node); return entry && entry.to === node.data ? entry.from : node.data }
    const isShown = (node: Text) => changed.current.get(node)?.to === node.data
    const write = (node: Text, to: string) => { const from = textOf(node); node.data = to; changed.current.set(node, { from, to: node.data }) }
    /** Writes every saved translation that is not on the page yet and returns the blocks that have none. */
    const apply = () => collectBlocks(page, textOf).filter(({ key, nodes }) => {
      if (languageOf(key) === target || nodes.every(isShown)) return false
      const words = saved[key]
      if (words?.length !== nodes.length) return true
      nodes.forEach((node, index) => write(node, nodes.length > 1 ? words[index] : node.data.match(/^\s*/)![0] + words[0].trim() + node.data.match(/\s*$/)![0]))
      return false
    })
    async function ask(blocks: Block[]) {
      for (const source of ['ko', 'en'] as const) {
        const mine = blocks.filter(({ key }) => languageOf(key) === source)
        const translate = mine.length && source !== target ? await browserTranslator(source, target, signal) : null
        for (const { nodes } of mine) for (const node of nodes) {
          if (!translate) { unknown++; continue }
          const text = node.data
          try {
            const result = await translate(text.trim())
            if (signal.aborted) return
            if (node.data === text) write(node, text.match(/^\s*/)![0] + result + text.match(/\s*$/)![0])
          } catch { unknown++ }
        }
      }
    }
    // Menus, project details and search results appear later.
    const observer = new MutationObserver(() => { clearTimeout(timer); timer = window.setTimeout(() => { const rest = apply(); if (process.env.NODE_ENV === 'development') Object.assign(window, { untranslated: rest.map(({ key }) => key) }) }, 30) })

    async function run() {
      setState('working')
      setNotice(true)
      html.dataset.translating = ''
      const [file] = await Promise.all([fetch(translationFile(target, path), { signal }).then((response) => response.ok ? response.json() as Promise<Saved> : null).catch(() => null), wait(420)])
      if (signal.aborted) return
      saved = file ?? {}
      const rest = apply()
      if (process.env.NODE_ENV === 'development') Object.assign(window, { untranslated: rest.map(({ key }) => key) })
      // With a saved translation the page is readable now; the few leftovers can arrive later.
      if (file) delete html.dataset.translating
      const asked = ask(rest)
      if (!file) await asked
      if (signal.aborted) return
      page!.querySelectorAll('[lang]:not([translate="no"])').forEach((element) => { marked.push([element, element.getAttribute('lang')!]); element.setAttribute('lang', target) })
      html.lang = target
      delete html.dataset.translating
      setState(file || changed.current.size ? 'done' : 'failed')
      // An English page read in English: nothing was translated, so there is nothing to tell.
      if (!rest.length && !changed.current.size) setNotice(false)
      void asked.then(() => { if (!signal.aborted && unknown && changed.current.size) setState('partly') })
      observer.observe(page!, { childList: true, characterData: true, subtree: true })
      await wait(6000)
      if (!signal.aborted) setNotice(false)
    }
    void run()
    return () => {
      job.abort()
      clearTimeout(timer)
      observer.disconnect()
      marked.forEach(([element, value]) => element.setAttribute('lang', value))
      html.lang = 'en'
      delete html.dataset.translating
    }
  }, [language, path])

  const value = useMemo(() => ({ language, state, choose }), [language, state])
  const words = language === 'original' ? null : messages[language]
  return (
    <LanguageContext.Provider value={value}>
      {children}
      <div className="translate-notice" role="status" lang={language === 'original' ? undefined : language} translate="no" data-state={state} data-shown={Boolean(words) && notice}>
        {words && notice && state !== 'original' ? <><p>{words[state]}</p>{state === 'working' ? <i aria-hidden="true" /> : <button type="button" onClick={() => choose('original')}>{words.original}</button>}</> : null}
      </div>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('Language controls require LanguageProvider.')
  return value
}
