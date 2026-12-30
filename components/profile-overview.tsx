'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { PaperIntroduction } from '@/components/paper-introduction'
import { CompanyMark } from '@/components/company-mark'
import { JobPeriod, TenureSummary } from '@/components/tenure'
import { SelectedWork } from '@/components/selected-work'
import { SkillProfileProvider, useSkillPreferences } from '@/components/skill-profile-provider'
import { education, experience } from '@/lib/profile'
import { careerSkills } from '@/lib/skill-definitions'
import type { FamiliarityLevel } from '@/lib/skill-preferences'

const SkillWorkbench = dynamic(() => import('@/components/skill-workbench').then((module) => module.SkillWorkbench), {
  loading: () => <p role="status">Opening the skills…</p>,
})

const programs = [
  { subject: '42 Seoul / Wolfsburg', institution: 'Software engineering program', period: 'Completed' },
  { subject: 'SEA:ME', institution: 'Automotive & Mobility', period: 'Jul 2023–Jun 2024' },
]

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
                  <ul>{job.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                </div>
                <p className="job-period"><JobPeriod job={job} /></p>
              </li>
            ))}
          </ol>
        </section>

        <SelectedWork />

        <section className="about-section" id="education" aria-labelledby="education-title">
          <div className="profile-section-heading"><h2 id="education-title">Education</h2></div>
          <ul className="study-list">
            {education.map((item) => <li key={item.id} id={item.id}><h3>{item.subject}</h3><p>{item.institution}. {item.end ? 'Bachelor’s degree.' : 'Bachelor’s degree in progress.'}</p><p className="job-period">{item.period}</p></li>)}
            {programs.map((item) => <li key={item.subject}><h3>{item.subject}</h3><p>{item.institution}</p><p className="job-period">{item.period}</p></li>)}
          </ul>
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
          return skills.length ? <div key={level}><dt>{label}</dt><dd>{skills.map((skill) => skill.label).join(', ')}</dd></div> : null
        })}
      </dl>
      <button type="button" className="action-button" aria-expanded={open} aria-controls="skill-workbench" onClick={() => setOpen(!open)}>{open ? 'Close the full list' : `See all ${shown.length} skills and where I used them`}</button>
      <div id="skill-workbench">{open ? <SkillWorkbench /> : null}</div>
    </section>
  )
}
