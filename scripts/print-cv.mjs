// Prints /cv to public/CV.pdf, the file behind "Download PDF". Run it after every change to the CV:
//   npm run cv:pdf        (needs a running dev server; CV_ORIGIN if it is not on :3100)
// With --submission it prints the local copy with grades to a file outside the repository instead (.private/cv-submission.json).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const submission = process.argv.includes('--submission')
const target = process.argv.slice(2).find((item) => !item.startsWith('--'))
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const url = `${process.env.CV_ORIGIN ?? 'http://localhost:3100'}/cv${submission ? '/submission' : ''}`
const output = path.resolve(submission ? target ?? path.join(os.homedir(), 'Documents/cv/Kwanho_Kim_CV_submission.pdf') : 'public/CV.pdf')

const page = await fetch(url).catch(() => null)
if (!page?.ok) { console.error(`${url} does not answer. Start the dev server or set CV_ORIGIN.`); process.exit(1) }
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-'))
execFileSync(chrome, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--no-pdf-header-footer', '--virtual-time-budget=8000', `--print-to-pdf=${output}`, url], { stdio: 'ignore' })
fs.rmSync(profile, { recursive: true, force: true })
console.log(`${submission ? 'Submission CV' : 'CV'} written to ${output}`)
