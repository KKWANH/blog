'use client'

import { createContext, useContext, useEffect, type ReactNode } from 'react'

/** The site ships one dark theme. `useTheme` stays so map components keep a single source. */
// The map components still carry light branches; the type keeps them compiling until they are pruned.
type Theme = 'dark' | 'light'
const ThemeContext = createContext<{ theme: Theme }>({ theme: 'dark' })

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Visitors who picked the old light theme keep a stale key; drop it.
  useEffect(() => { try { localStorage.removeItem('kwanho-theme') } catch {} }, [])
  return <ThemeContext.Provider value={{ theme: 'dark' }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
