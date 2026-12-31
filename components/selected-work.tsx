'use client'

import { Fragment, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Sticker } from '@/components/desktop/sticker'
import { ArrowUpRight, ChevronDown } from 'lucide-react'

const ProjectEvidence = dynamic(() => import('@/components/project-evidence').then((module) => module.ProjectEvidence), { loading: () => <p role="status">Opening project material…</p> })
const PiRacerEvidence = dynamic(() => import('@/components/piracer-evidence').then((module) => module.PiRacerEvidence), { loading: () => <p role="status">Opening project material…</p> })

const projects = [
  {
    id: 'color-saves-life',
    name: 'Color Saves Life',
    context: 'Team project at the BCX hackathon, February 2024',
    summary: 'Driver visual-assistance prototype with eye tracking, image processing and simulation.',
    award: '1st place, digital.auto & mobility challenge',
    image: { src: '/project-media/bcx-driver-view.webp', width: 971, height: 553, alt: 'Driver’s view in the simulation, with a green traffic light ahead' },
    Evidence: ProjectEvidence,
  },
  {
    id: 'piracer-instrument',
    name: 'PiRacer Instrument Cluster',
    context: 'SEA:ME automotive project',
    summary: 'Digital speedometer on a Raspberry Pi, built with CAN bus, D-Bus and Qt/QML.',
    award: null,
    image: { src: '/project-media/piracer-assembled.webp', width: 1121, height: 1200, alt: 'The assembled PiRacer car from above, with its boards, wiring and breadboard' },
    Evidence: PiRacerEvidence,
  },
]

export function SelectedWork() {
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    const follow = () => {
      const hash = window.location.hash
      const project = projects.find((item) => hash === `#project-${item.id}`)
      if (project) setOpen(project.id)
      else if (hash === '#selected-project') setOpen('color-saves-life')
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])

  return (
    <section id="selected-work" className="selected-work" aria-labelledby="selected-work-title">
      <span id="selected-project" className="legacy-project-anchor" />
      <div className="profile-section-heading">
        <h2 id="selected-work-title">Projects</h2>
        <p>Each one opens to photos and diagrams.</p>
      </div>
      <div className="work-cards">
        {projects.map(({ id, name, context, summary, award, image, Evidence }) => {
          const expanded = open === id
          return (
            <Fragment key={id}>
              <article id={`project-${id}`} className="work-card" data-open={expanded}>
                <div className="work-picture" data-project={id}><img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" /></div>
                {award ? <Sticker name="first" className="work-award" /> : null}
                <h3 id={`project-summary-${id}`}>{name}</h3>
                <p className="work-context">{context}</p>
                {award ? <p className="work-result">{award}</p> : null}
                <p>{summary}</p>
                <button type="button" aria-expanded={expanded} aria-controls={expanded ? `project-details-${id}` : undefined} onClick={() => setOpen(expanded ? null : id)}>
                  {expanded ? 'Close' : 'See how it works'}<span className="sr-only">{`: ${name}`}</span><ChevronDown aria-hidden="true" />
                </button>
              </article>
              {expanded ? <div id={`project-details-${id}`} className="selected-work-detail" role="region" aria-labelledby={`project-summary-${id}`}><Evidence /></div> : null}
            </Fragment>
          )
        })}
      </div>
      <Link prefetch={false} href="/projects/earprint" className="work-more">
        <img src="/earprint-logo.svg" width="40" height="40" alt="" />
        <span><strong>Earprint</strong><small>Explore a YouTube Music library through artists, listening patterns and recommendations. Personal project, on hold.</small></span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
    </section>
  )
}
