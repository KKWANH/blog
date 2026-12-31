'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Download, Printer, Copy, Check } from 'lucide-react'
import content from '@/contents/cv-content.json'

/* `gpa` is only passed by the local submission route (app/cv/submission), never by the public /cv. */
export function HtmlCv({ gpa }: { gpa?: Record<string, string> } = {}) {
  const [copied, setCopied] = useState(false)
  const paperRef = useRef<HTMLDivElement>(null)

  const handleCopy = async () => {
    if (paperRef.current) {
      try {
        await navigator.clipboard.writeText(paperRef.current.innerText)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {
        // clipboard fallback
      }
    }
  }

  // Phones see the whole A4 sheet scaled to fit instead of a sideways-scrolling crop; print resets it (styles/notebook.css).
  useEffect(() => {
    const paper = paperRef.current, scroller = paper?.parentElement
    if (!paper || !scroller) return
    const fit = () => {
      paper.style.zoom = ''
      const available = scroller.clientWidth - 8
      paper.style.zoom = available < paper.offsetWidth ? String(available / paper.offsetWidth) : ''
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [])

  const selectedProjects = content.projects.filter((project) => project.includeInCV)

  return (
    <div className="html-cv-container">
      <div className="html-cv-toolbar">
        <p>One page, A4</p>
        <div className="cv-toolbar-actions">
          <button type="button" onClick={handleCopy} className="action-button">
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy text'}</span>
          </button>
          <a href="/CV.pdf" download="Kwanho_Kim_CV.pdf" className="action-button">
            <Download aria-hidden="true" />
            <span>Download PDF</span>
          </a>
          <button type="button" onClick={() => window.print()} className="action-button action-primary">
            <Printer aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>

      <div className="html-cv-scroll">
        <article ref={paperRef} className="html-cv-paper" aria-label="Kwanho Kim CV">
          <header className="cv-header">
            <div>
              <h1 className="cv-name">{content.name}</h1>
              {content.role.split(' · ').map((part) => <p key={part} className="cv-role">{part}</p>)}
            </div>
            <div className="cv-contact">
              <p>{content.location}</p>
              <p><a href={`tel:${content.phone.replace(/\s/g, '')}`}>{content.phone}</a></p>
              <p><a href={`mailto:${content.email}`}>{content.email}</a></p>
              <p><a href={content.website}>kwanho.dev</a></p>
              <p><a href={content.linkedin} target="_blank" rel="noopener noreferrer">linkedin.com/in/kwanhokim</a></p>
              <p><a href={content.github} target="_blank" rel="noopener noreferrer">github.com/KKWANH</a></p>
            </div>
          </header>

          {/* Section names stand in the left column, everything else on one edge beside them. In the source each entry
              keeps its own date and place, so text taken from the PDF reads in order. */}
          <Section title="Profile"><p>{content.summary}</p></Section>

          <Section title="Experience">
            {content.experience.map((job) => (
              <article key={job.company} className="cv-entry">
                <div className="cv-line">
                  <h3>{job.company}, <span>{job.role}</span></h3>{' '}
                  <time>{job.dates}</time>
                </div>
                <p className="cv-meta">{job.domain}, {job.location}</p>
                <ul>
                  {job.currentFocus ? <li>{job.currentFocus} (in progress).</li> : null}
                  {job.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              </article>
            ))}
          </Section>

          <Section title={selectedProjects.length > 1 ? 'Projects' : 'Project'}>
            {selectedProjects.map((project) => (
              <article key={project.name} className="cv-entry">
                <div className="cv-line">
                  <h3><a href={project.link} target="_blank" rel="noopener noreferrer">{project.name}</a>{project.award ? <>, <span>{project.award.rank} place</span></> : null}</h3>{' '}
                  <time>{project.dates}</time>
                </div>
                {project.award ? <p className="cv-meta">{project.award.scope}, {project.award.event}</p> : null}
                <p>{project.description}</p>
              </article>
            ))}
          </Section>

          <Section title="Skills">
            {/* One paragraph per row so text extraction keeps each label with its values. */}
            {content.skills.map((skill) => <p key={skill.label} className="cv-skill"><strong>{skill.label}</strong> <span>{skill.text}</span></p>)}
          </Section>

          <Section title="Education">
            {content.education.map((edu) => (
              <p key={edu.name} className="cv-line">
                <span><strong>{edu.name}</strong>, {edu.detail.replace(' · ', ', ')}{gpa?.[edu.name] ? `, GPA ${gpa[edu.name]}` : null}</span>{' '}
                <time>{edu.date}</time>
              </p>
            ))}
          </Section>

          <Section title="Training">
            {content.training.map((program) => (
              <p key={program.id} className="cv-line">
                <span><strong>{program.name}</strong>, {program.program}, {program.location}</span>{' '}
                <time>{program.period || program.status}</time>
              </p>
            ))}
          </Section>

          <Section title="Languages"><p>{content.languages.replaceAll(' · ', ', ')}</p></Section>
        </article>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="cv-section"><h2>{title}</h2><div>{children}</div></section>
}
