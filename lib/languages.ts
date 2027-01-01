export const languages = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'fr', label: 'Français' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'de', label: 'Deutsch' },
] as const

export type Language = (typeof languages)[number]['code']
export const LANGUAGE_KEY = 'kwanho-language'
export const isLanguage = (value: unknown): value is Language => languages.some(({ code }) => code === value)

/** Where scripts/translate-pages.mjs saves a page and the reader's browser finds it. */
export const translationFile = (language: Language, path: string) => `/translations/${language}/${path === '/' ? 'home' : path.slice(1).replaceAll('/', '.')}.json`

type Message = { working: string; done: string; partly: string; failed: string; original: string }
/** The reader who picks a language reads the answer in that language. */
export const messages: Record<Language, Message> = {
  ko: { working: '번역하는 중입니다', done: 'AI가 번역한 글입니다. 원문과 다를 수 있습니다.', partly: 'AI가 번역한 글입니다. 일부는 영어나 원문 그대로입니다.', failed: '이 페이지는 아직 번역이 없습니다.', original: '원문 보기' },
  en: { working: 'Translating', done: 'Translated by AI. It may differ from the original.', partly: 'Translated by AI. Some parts are still in the original language.', failed: 'This page has no translation yet.', original: 'Show original' },
  ja: { working: '翻訳しています', done: 'AIによる翻訳です。原文と異なる場合があります。', partly: 'AIによる翻訳です。一部は英語または原文のままです。', failed: 'このページの翻訳はまだありません。', original: '原文を表示' },
  fr: { working: 'Traduction en cours', done: 'Traduit par une IA. Le texte peut différer de l’original.', partly: 'Traduit par une IA. Certaines parties sont en anglais ou dans la langue d’origine.', failed: 'Cette page n’a pas encore de traduction.', original: 'Voir l’original' },
  nl: { working: 'Bezig met vertalen', done: 'Vertaald door AI. De tekst kan afwijken van het origineel.', partly: 'Vertaald door AI. Sommige delen staan in het Engels of in de oorspronkelijke taal.', failed: 'Deze pagina heeft nog geen vertaling.', original: 'Origineel tonen' },
  de: { working: 'Wird übersetzt', done: 'Von einer KI übersetzt. Der Text kann vom Original abweichen.', partly: 'Von einer KI übersetzt. Einige Teile stehen auf Englisch oder in der Originalsprache.', failed: 'Für diese Seite gibt es noch keine Übersetzung.', original: 'Original anzeigen' },
}
