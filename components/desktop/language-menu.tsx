'use client'

import { Check, Languages } from 'lucide-react'
import { BarMenu } from '@/components/desktop/bar-menu'
import { useLanguage } from '@/components/language-provider'
import { languages, messages } from '@/lib/languages'

export function LanguageMenu() {
  const { language, state, choose } = useLanguage()
  return (
    <BarMenu label="Language" className="language-menu" trigger={<><Languages aria-hidden="true" />{language === 'original' ? null : <span translate="no">{language.toUpperCase()}</span>}</>}>
      {(close) => (
        <div translate="no">
          {[{ code: 'original' as const, label: 'Original' }, ...languages].map(({ code, label }) => (
            <button key={code} type="button" lang={code === 'original' ? 'en' : code} aria-pressed={language === code} onClick={() => { choose(code); close() }}>
              <Check aria-hidden="true" />{label}
            </button>
          ))}
          <p lang={language === 'original' ? 'en' : language}>{language === 'original' || state === 'original' ? 'Notes are written in Korean, the rest in English. Other languages are translated by AI.' : messages[language][state]}</p>
        </div>
      )}
    </BarMenu>
  )
}
