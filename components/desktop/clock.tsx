'use client'

import { useEffect, useState } from 'react'

const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' })

/** The time where Kwanho is. Rendered in the browser only, because the page is prebuilt. */
export function LeuvenClock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () => setTime(format.format(new Date()))
    update()
    const timer = setInterval(update, 10_000)
    return () => clearInterval(timer)
  }, [])
  return <span className="header-clock">{time ? <>Leuven <time>{time}</time></> : null}</span>
}
