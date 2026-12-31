'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BriefcaseBusiness, ContactRound, FolderOpen, GraduationCap, Wrench } from 'lucide-react'
import { experience } from '@/lib/profile'

const sections = [
  { id: 'card', label: 'Business card', icon: ContactRound, children: [] },
  { id: 'work', label: 'Experience', icon: BriefcaseBusiness, children: experience.map((job) => ({ id: `experience-${job.id}`, label: job.company })) },
  { id: 'selected-work', label: 'Projects', icon: FolderOpen, children: [{ id: 'project-color-saves-life', label: 'Color Saves Life' }, { id: 'project-piracer-instrument', label: 'PiRacer Instrument Cluster' }] },
  { id: 'education', label: 'Education', icon: GraduationCap, children: [] },
  { id: 'skills', label: 'Skills', icon: Wrench, children: [] },
]
const ids = sections.flatMap((section) => [section.id, ...section.children.map((child) => child.id)])

/** About with the same side list as Notes. The list follows the part that is being read. */
export function AboutWindow({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false), [current, setCurrent] = useState('card'), frame = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = frame.current?.closest('.window-body')
    if (!body) return
    let wait = 0
    const look = () => {
      wait = 0
      const line = body.getBoundingClientRect().top + 60
      const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line)
      const end = body.scrollTop > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 4
      setCurrent(end ? 'skills' : passed.at(-1) ?? 'card')
    }
    const scrolled = () => { wait ||= requestAnimationFrame(look) }
    look()
    body.addEventListener('scroll', scrolled, { passive: true })
    return () => { cancelAnimationFrame(wait); body.removeEventListener('scroll', scrolled) }
  }, [])

  const row = (id: string, label: string, icon?: ReactNode) => (
    <div className="tree-row" data-current={current === id}>
      <a href={`#${id}`} aria-current={current === id ? 'location' : undefined} onClick={() => setMenu(false)}>{icon}<span>{label}</span></a>
    </div>
  )
  return (
    <div ref={frame} className="notes-frame about-frame">
      <div className="notes-side" data-open={menu}>
        <button type="button" className="notes-menu" aria-expanded={menu} aria-controls="about-sections" onClick={() => setMenu(!menu)}>{menu ? 'Close the list' : 'On this page'}</button>
        <div id="about-sections">
          <nav aria-label="On this page">
            <ul>
              {sections.map(({ id, label, icon: Icon, children: inside }) => (
                <li key={id}>
                  {row(id, label, <Icon aria-hidden="true" />)}
                  {inside.length ? <ul>{inside.map((child) => <li key={child.id}>{row(child.id, child.label)}</li>)}</ul> : null}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <main id="main-content">{children}</main>
    </div>
  )
}
