'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LANGUAGE_KEY, isLanguage, messages, translationFile, type Language } from '@/lib/languages'
import { SHARED, browserTranslator, collectBlocks, finder, isTranslatable, languageOf, needsTranslation, spokenAttributes, translateDate, type Block, type Saved, type Spot } from '@/lib/translate'

type Choice = Language | 'original'
type State = 'original' | 'working' | 'done' | 'partly' | 'failed'
const LanguageContext = createContext<{ language: Choice; state: State; choose: (language: Choice) => void } | null>(null)
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))
const SITE = / · kwanho\.dev$/
const isOnPage = (node: Spot) => node.nodeType === 2 ? Boolean((node as Attr).ownerElement?.isConnected) : node.isConnected

/** Saved translations stay in memory, so going from page to page shows them at once. */
const files = new Map<string, Promise<Saved | null>>()
function load(language: Language, page: string) {
  const address = translationFile(language, page), known = files.get(address)
  if (known) return known
  const file = fetch(address).then((response) => { if (!response.ok && response.status !== 404) files.delete(address); return response.ok ? response.json() as Promise<Saved> : null }).catch(() => { files.delete(address); return null })
  files.set(address, file)
  return file
}

/** A label in a diagram has the room of its original; a longer translation is set smaller. */
function fit(label: SVGTextElement, room: number) {
  const length = label.getComputedTextLength(), scale = Math.max(.72, room * 1.2 / length)
  if (scale >= 1) return
  label.style.fontSize = `${parseFloat(getComputedStyle(label).fontSize) * scale}px`
  label.dataset.fitted = ''
}

/** Shows the page in the reader's language: saved translations first, the browser's own translator for the rest. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const path = usePathname()
  const [language, setLanguage] = useState<Choice>('original')
  const [state, setState] = useState<State>('original')
  const [notice, setNotice] = useState(false)
  const changed = useRef(new Map<Spot, { from: string; to: string }>()), title = useRef<{ from: string; to: string } | null>(null)
  const shown = useRef<Choice>('original'), chosen = useRef(false)

  useEffect(() => { try { const saved = localStorage.getItem(LANGUAGE_KEY); if (isLanguage(saved)) setLanguage(saved) } catch {} }, [])

  function choose(next: Choice) {
    chosen.current = next !== 'original'
    setLanguage(next)
    try { if (next === 'original') localStorage.removeItem(LANGUAGE_KEY); else localStorage.setItem(LANGUAGE_KEY, next) } catch {}
  }

  useEffect(() => {
    const body = document.body, html = document.documentElement
    if (shown.current !== language) {
      // React may have written newer text since; only our own words are taken back.
      changed.current.forEach(({ from, to }, node) => { if (node.nodeValue === to) node.nodeValue = from })
      if (title.current && document.title === title.current.to) document.title = title.current.from
      changed.current.clear()
      title.current = null
      shown.current = language
      body.querySelectorAll<SVGTextElement>('text[data-fitted]').forEach((label) => { label.style.fontSize = ''; delete label.dataset.fitted })
    }
    changed.current.forEach((_, node) => { if (!isOnPage(node)) changed.current.delete(node) })
    if (language === 'original' || !isTranslatable(path)) { setState('original'); setNotice(false); return }

    const target = language, job = new AbortController(), { signal } = job, asking = chosen.current
    chosen.current = false
    const marked: Array<[Element, string]> = [], asked = new Map<string, string | null>()
    let find: ReturnType<typeof finder> = () => null, english: ReturnType<typeof finder> = () => null, unknown = false

    const textOf = (node: Spot) => { const entry = changed.current.get(node); return entry && entry.to === node.nodeValue ? entry.from : node.nodeValue ?? '' }
    const write = (node: Spot, to: string) => {
      const from = textOf(node)
      if (node.nodeValue === to) return
      const label = node.nodeType === 3 ? (node as Text).parentElement?.closest<SVGTextElement>('svg text') : null, room = label && !label.dataset.fitted ? label.getComputedTextLength() : 0
      node.nodeValue = to
      changed.current.set(node, { from, to })
      if (label && room) fit(label, room)
    }
    const padded = (node: Spot, words: string) => { const from = textOf(node); return from.match(/^\s*/)![0] + words.trim() + from.match(/\s*$/)![0] }

    /** Writes everything that is known and returns the blocks that are not. Running it again changes nothing. */
    function apply() {
      const rest = collectBlocks(body, textOf).filter(({ key, nodes }) => {
        if (!needsTranslation(key, target)) return false
        // A Korean text without a translation is still of more use in English.
        const words = find(key) ?? english(key)
        if (words?.length !== nodes.length) return true
        nodes.forEach((node, index) => write(node, nodes.length > 1 ? words[index] : padded(node, words[0])))
        return !find(key)
      })
      body.querySelectorAll('time').forEach((time) => { if (!time.closest('[translate="no"]')) time.childNodes.forEach((node) => { if (node.nodeType === 3) write(node as Text, translateDate(textOf(node as Text), target)) }) })
      const from = title.current?.to === document.title ? title.current.from : document.title, name = from.replace(SITE, ''), words = find(name) ?? english(name)
      if (words) { const to = words[0] + from.slice(name.length); if (document.title !== to) document.title = to; title.current = { from, to: document.title } }
      body.querySelectorAll('[lang]').forEach((element) => { const value = element.getAttribute('lang')!; if (value !== target && !element.closest('[translate="no"], .sticker')) { marked.push([element, value]); element.setAttribute('lang', target) } })
      if (process.env.NODE_ENV === 'development') Object.assign(window, { untranslated: rest.map(({ key }) => key) })
      return rest
    }
    /** The browser's own translator for what is left, such as a note published a minute ago. */
    async function ask(blocks: Block[]) {
      for (const source of ['ko', 'en'] as const) {
        const texts = new Set(blocks.filter(({ key }) => languageOf(key) === source).flatMap(({ nodes }) => nodes.map((node) => textOf(node).trim())).filter((text) => !asked.has(text)))
        if (!texts.size || source === target) continue
        texts.forEach((text) => asked.set(text, null))
        const translate = await browserTranslator(source, target, signal)
        if (translate) for (const text of texts) { try { asked.set(text, await translate(text)) } catch {} if (signal.aborted) return }
      }
      if (signal.aborted) return
      for (const { nodes } of blocks) for (const node of nodes) { const words = asked.get(textOf(node).trim()); if (words) write(node, padded(node, words)); else unknown = true }
      observer.takeRecords()
    }
    // Menus, project details and search results appear later. This runs before they are painted, so nothing flickers.
    const observer = new MutationObserver(() => { const rest = apply(); observer.takeRecords(); if (rest.length) void ask(rest) })

    async function run() {
      const pages = [SHARED, path]
      if (asking) { setState('working'); setNotice(true); html.dataset.translating = '' }
      const [[site, page], [siteEnglish, pageEnglish]] = await Promise.all([Promise.all(pages.map((name) => load(target, name))), target === 'ko' || target === 'en' ? [] : Promise.all(pages.map((name) => load('en', name))), asking ? wait(420) : null])
      if (signal.aborted) return
      find = finder({ ...site, ...page }); english = finder({ ...siteEnglish, ...pageEnglish })
      html.lang = target
      const rest = apply()
      observer.observe(body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: spokenAttributes })
      observer.observe(document.head, { childList: true, characterData: true, subtree: true })
      // With a saved translation the page is readable now; the few leftovers can arrive later.
      if (page) delete html.dataset.translating
      const asked = ask(rest)
      if (!page) await asked
      if (signal.aborted) return
      delete html.dataset.translating
      setState(!changed.current.size ? 'failed' : 'done')
      // An English page read in English: nothing was translated, so there is nothing to tell.
      if (!rest.length && !changed.current.size) setNotice(false)
      void asked.then(() => { if (!signal.aborted && unknown && changed.current.size) setState('partly') })
      await wait(6000)
      if (!signal.aborted) setNotice(false)
    }
    void run()
    return () => {
      job.abort()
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
