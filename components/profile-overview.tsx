'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { PaperIntroduction } from '@/components/paper-introduction'
import { CompanyMark } from '@/components/company-mark'
import { CareerIcon } from '@/components/career-icons'
import { JobPeriod, TenureSummary } from '@/components/tenure'
import { SelectedWork } from '@/components/selected-work'
import { SkillProfileProvider, useSkillPreferences } from '@/components/skill-profile-provider'
import { education, experience } from '@/lib/profile'
import { careerSkills } from '@/lib/skill-definitions'
import type { FamiliarityLevel } from '@/lib/skill-preferences'

const SkillWorkbench = dynamic(() => import('@/components/skill-workbench').then((module) => module.SkillWorkbench), {
  loading: () => <p role="status">Opening the skills…</p>,
})

/* Newest first; the degree still in progress has no end. */
const degrees = [...education].sort((a, b) => (b.end ?? '9999').localeCompare(a.end ?? '9999'))
const programs = [
  { subject: 'SEA:ME', institution: 'Automotive and mobility software, Wolfsburg', period: 'Jul 2023–Jun 2024' },
  { subject: '42', institution: 'Software engineering, Seoul and Wolfsburg', period: 'Completed' },
]

const skillLabels = new Map(careerSkills.map((skill) => [skill.id, skill.label]))

/** A row of tools with their marks. */
function SkillChips({ skills }: { skills: readonly string[] }) {
  return <ul className="skill-chips">{skills.map((id) => <li key={id}><CareerIcon skill={id} />{skillLabels.get(id) ?? id}</li>)}</ul>
}

export function ProfileOverview() {
  return (
    <SkillProfileProvider>
      <div className="profile-overview">
        <PaperIntroduction />

        <section className="about-section" id="work" aria-labelledby="experience-title">
          <div className="profile-section-heading"><h2 id="experience-title">Experience</h2><p><TenureSummary /></p></div>
          <ol className="job-list">
            {experience.map((job) => (
              <li key={job.id} id={`experience-${job.id}`}>
                <CompanyMark company={job.id} />
                <div>
                  <h3>{job.role}, {job.company}</h3>
                  <p className="job-place">{job.field}, {job.location}</p>
                  <ul className="job-details">{job.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                  <SkillChips skills={job.skills} />
                </div>
                <p className="job-period"><JobPeriod job={job} /></p>
              </li>
            ))}
          </ol>
        </section>

        <SelectedWork />

        <section className="about-section" id="education" aria-labelledby="education-title">
          <div className="profile-section-heading"><h2 id="education-title">Education</h2></div>
          <div className="study-groups">
            <div>
              <h3>Bachelor’s degrees</h3>
              <ul className="study-list">{degrees.map((item) => <li key={item.id} id={item.id}><h4>{item.subject}</h4><p className="job-period">{item.period.replace('Graduated ', '')}</p><p>{item.institution}</p></li>)}</ul>
            </div>
            <div>
              <h3>Training programs</h3>
              <ul className="study-list">{programs.map((item) => <li key={item.subject}><h4>{item.subject}</h4><p className="job-period">{item.period}</p><p>{item.institution}</p></li>)}</ul>
            </div>
          </div>
        </section>

        <Skills />
      </div>
    </SkillProfileProvider>
  )
}

const summaryLevels: Array<{ level: FamiliarityLevel; label: string }> = [
  { level: 'strong', label: 'Strong' },
  { level: 'comfortable', label: 'Comfortable' },
  { level: 'learning', label: 'Learning now' },
]

/** A short summary first; the full list, mind map and repositories load when asked for. */
function Skills() {
  const [open, setOpen] = useState(false)
  const { preference } = useSkillPreferences()
  useEffect(() => { if (new URLSearchParams(location.search).has('view')) setOpen(true) }, [])
  const shown = careerSkills.filter((skill) => preference(skill.id).visibility === 'profile')
  return (
    <section className="about-section" id="skills" aria-labelledby="skills-title">
      <div className="profile-section-heading"><h2 id="skills-title">Skills</h2><p>My own rating of how well I know each one.</p></div>
      <dl className="skill-summary">
        {summaryLevels.map(({ level, label }) => {
          const skills = shown.filter((skill) => preference(skill.id).level === level)
          return skills.length ? <div key={level} data-level={level}><dt>{label}</dt><dd><SkillChips skills={skills.map((skill) => skill.id)} /></dd></div> : null
        })}
      </dl>
      <button type="button" className="action-button" aria-expanded={open} aria-controls="skill-workbench" onClick={() => setOpen(!open)}>{open ? 'Close the full list' : `See all ${shown.length} skills and where I used them`}</button>
      <div id="skill-workbench">{open ? <SkillWorkbench /> : null}</div>
    </section>
  )
}
