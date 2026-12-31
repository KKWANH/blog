'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, X } from 'lucide-react'
import { CareerIcon } from '@/components/career-icons'
import { CareerEvidence } from '@/components/career-evidence'
import { CompanyMark } from '@/components/company-mark'
import { ProjectEvidence } from '@/components/project-evidence'
import { RepositoryEvidence } from '@/components/repository-evidence'
import { RepositoryInspector } from '@/components/repository-inspector'
import { SkillExplorer } from '@/components/skill-explorer'
import { useSkillPreferences } from '@/components/skill-profile-provider'
import { useMotion } from '@/components/motion-provider'
import { experience, projectSkillIds, type CareerSkill } from '@/lib/profile'
import { mapTechnologies, repositoriesForTechnology } from '@/lib/repository-catalogue'
import { careerSkillGroups } from '@/lib/skill-definitions'
import { skillProjects } from '@/lib/skill-projects'

type Evidence = { id: string; label: string }

/** Everything a skill connects to: roles, team project, reviewed repositories, or only the CV. */
function evidenceFor(skill: CareerSkill): Evidence[] {
  const projects = skillProjects.filter((project) => project.skills.includes(skill))
  const list: Evidence[] = [
    ...experience.filter((job) => (job.skills as readonly string[]).includes(skill)).map((job) => ({ id: job.id, label: job.company })),
    ...(projectSkillIds.includes(skill) ? [{ id: 'bcx', label: 'Color Saves Life' }] : []),
    ...(skill === 'figma' || skill === 'ui-design' ? [{ id: 'design', label: 'Design practice' }] : []),
    ...projects.map((project) => ({ id: `repo:${project.id}`, label: project.title })),
    ...repositoriesForTechnology(skill).filter((repo) => repo.name !== 'ColorSavesLife' && !projects.some((project) => project.href.endsWith(`/${repo.name}`)))
      .slice(0, 3).map((repo) => ({ id: `catalog:${repo.name}`, label: repo.name })),
  ]
  return list.length ? list : [{ id: 'cv', label: 'CV' }]
}

export function SkillWorkbench() {
  const [skill, setSkill] = useState<CareerSkill | null>(null)
  const [selected, setSelected] = useState('')
  const { enabled } = useMotion()
  const { preference } = useSkillPreferences()
  const current = mapTechnologies.find((entry) => entry.id === skill)
  const evidence = skill ? evidenceFor(skill) : []

  useEffect(() => { if (skill && preference(skill).visibility === 'hidden') setSkill(null) }, [skill, preference])

  function view() {
    const pane = document.getElementById('skill-evidence')
    pane?.scrollIntoView({ block: 'start', behavior: enabled ? 'smooth' : 'instant' })
    pane?.focus({ preventScroll: true })
  }
  function choose(next: CareerSkill | null) {
    setSkill(next)
    if (!next) return
    setSelected(evidenceFor(next)[0].id)
    requestAnimationFrame(view)
  }

  const repository = skillProjects.find((project) => selected === `repo:${project.id}`)
  const reviewed = skill ? repositoriesForTechnology(skill).find((repo) => selected === `catalog:${repo.name}`) : undefined
  return (
    <>
      {skill && current ? (
        <div className="skill-evidence" id="skill-evidence" tabIndex={-1} role="region" aria-label={`Where I used ${current.label}`}>
          <div className="skill-evidence-head">
            <CareerIcon skill={skill} /><h3>{current.label}</h3>
            <button type="button" onClick={() => setSkill(null)} aria-label="Close"><X aria-hidden="true" /></button>
          </div>
          <div className="linked-work" role="group" aria-label="Work with this skill">
            {evidence.map((entry) => (
              <button type="button" key={entry.id} aria-pressed={selected === entry.id} onClick={() => setSelected(entry.id)}>
                {experience.some((job) => job.id === entry.id) ? <CompanyMark company={entry.id as 'kla'} compact /> : null}{entry.label}
              </button>
            ))}
          </div>
          {repository || selected === 'design' ? <RepositoryEvidence project={repository} skill={skill} />
            : reviewed ? <RepositoryInspector key={reviewed.name} repository={reviewed} />
            : selected === 'bcx' ? <ProjectEvidence compact />
            : selected === 'cv' ? <p>{careerSkillGroups.find((group) => group.id === current.group)?.label}. Listed under technical skills in <Link prefetch={false} className="text-link" href="/cv">the CV <ArrowUpRight aria-hidden="true" /></Link></p>
            : <CareerEvidence selected={selected} skill={skill} />}
        </div>
      ) : null}
      <SkillExplorer selected={skill} onSelect={choose} onViewEvidence={view} />
    </>
  )
}
