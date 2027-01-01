import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { CompanyMark } from '@/components/company-mark'
import { Desk } from '@/components/desktop/desk'
import { DeskWindow } from '@/components/desktop/desk-window'
import { DeskPet } from '@/components/desktop/desk-pet'
import { PetBowl } from '@/components/desktop/pet-bowl'
import { NewYear } from '@/components/desktop/new-year'
import { LooseStickers } from '@/components/desktop/loose-stickers'
import { Sticker } from '@/components/desktop/sticker'
import { DesktopIcon } from '@/components/desktop/icons'
import { FolderIcon } from '@/components/notes-app/icons'
import { publishedNotes } from '@/lib/live-notes'
import { getNoteTree } from '@/lib/notes'
import { photographyPublished } from '@/lib/photographs'
import { experience, profile } from '@/lib/profile'

const projects = [
  { name: 'Color Saves Life', text: 'Eye tracking and simulation to help drivers see. First place, digital.auto & mobility challenge, BCX 2024.', image: '/project-media/bcx-driver-view.webp', href: '/about#project-color-saves-life' },
  { name: 'PiRacer instrument cluster', text: 'A live speedometer on a Raspberry Pi, with CAN bus and Qt.', image: '/project-media/piracer-dashboard.webp', href: '/about#project-piracer-instrument' },
]

export default async function HomePage() {
  return (
    <div className="desk-page">
      <SiteHeader />
      <Desk>
        <LooseStickers />
        <DeskWindow title="Profile" status={profile.location} className="desk-hello">
          <img src="/portrait-pixel.png" alt="Pixel version of a photo: Kwanho in round glasses on a train, hand on chin, looking out of a blue window" width="1024" height="1696" fetchPriority="high" />
          <div>
            <h1>Kwanho Kim</h1>
            <p className="desk-role">Software engineer at KLA in Leuven, Belgium.</p>
            <p>I write C++ device software for semiconductor inspection equipment: machine interfaces, and what happens when a machine needs to recover from a fault.</p>
            <p className="desk-actions">
              <Link prefetch={false} className="action-button action-primary" href="/cv">Read the CV</Link>
              <Link className="action-button" href="/about">About me</Link>
            </p>
          </div>
          <Sticker name="hello" className="hello-sticker" />
          <NewYear />
          <PetBowl />
        </DeskWindow>

        <DeskWindow title="Work" status={`${experience.length} jobs`} className="desk-work">
          <ul>
            {experience.map((job) => (
              <li key={job.id}>
                <Link href={`/about#experience-${job.id}`}>
                  <CompanyMark company={job.id} />
                  <span><strong>{job.company}</strong>{job.role}</span>
                  <small>{job.period}</small>
                </Link>
              </li>
            ))}
          </ul>
        </DeskWindow>

        <DeskWindow title="Projects" status={`${projects.length} projects`} className="desk-projects">
          <ul>
            {projects.map((project) => (
              <li key={project.name}>
                <Link prefetch={false} href={project.href}>
                  <img src={project.image} alt="" loading="lazy" />
                  <span><strong>{project.name}</strong>{project.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </DeskWindow>

        <nav className="desk-icons folder-view" aria-label="Desktop">
          <ul>
            {getNoteTree(await publishedNotes()).map((node) => <li key={node.href}><Link href={node.href} data-color={node.color}><FolderIcon papers={Math.min(node.children.length, 3)} /><span>{node.titleEn}</span></Link></li>)}
            <li><Link href="/about"><DesktopIcon name="about" /><span>About me</span></Link></li>
            <li><Link href="/travel"><DesktopIcon name="map" /><span>Map</span></Link></li>
            <li><Link prefetch={false} href="/cv"><DesktopIcon name="cv" /><span>CV</span></Link></li>
            <li><Link prefetch={false} href="/card"><DesktopIcon name="card" /><span>Business card</span></Link></li>
            {photographyPublished ? <li><Link href="/photography"><DesktopIcon name="photos" /><span>Photos</span></Link></li> : null}
            <li><a href={`mailto:${profile.contact}`}><DesktopIcon name="mail" /><span>Email me</span></a></li>
          </ul>
        </nav>
        <DeskPet />
      </Desk>
    </div>
  )
}
