'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/components/language-provider'

/** The visitor's own date and time, as in any menu bar. Rendered in the browser only, because the page is prebuilt. */
export function DeskClock() {
  const { language } = useLanguage()
  const [time, setTime] = useState('')
  useEffect(() => {
    const format = new Intl.DateTimeFormat(language === 'original' || language === 'en' ? 'en-GB' : language, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const update = () => setTime(format.format(new Date()))
    update()
    const timer = setInterval(update, 10_000)
    return () => clearInterval(timer)
  }, [language])
  return <time className="header-clock" translate="no">{time}</time>
}
