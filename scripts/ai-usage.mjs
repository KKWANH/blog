/**
 * Reads how much of Claude, Gemini and the local models has been used on this computer, for /admin/ai.
 *   npm run ai:usage               read and save; also send it to the site when this computer is connected
 *   npm run ai:usage -- --connect  make a key for sending; only its fingerprint goes to Vercel
 *   npm run ai:usage -- --claude=25@2027-01-01T02:40:00Z,23@2027-01-04T05:00:00Z
 *                                  Claude's 5-hour and weekly limit by hand, when the command line is not signed in
 * Only counts and percentages are kept. Nothing here asks a model anything, so it costs no usage.
 */
import { execFile } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'
import { promisify } from 'node:util'

const run = promisify(execFile), home = os.homedir(), DAYS = 14
const folder = process.env.AI_USAGE_DIR ?? path.join(home, '.kwanho-portfolio'), file = path.join(folder, 'ai-usage.json'), keyFile = path.join(folder, 'ai-usage-key')
const site = process.env.AI_USAGE_SITE ?? 'https://www.kwanho.dev'
const option = (name) => process.argv.find((one) => one === `--${name}` || one.startsWith(`--${name}=`))
const dayOf = (value) => { const at = new Date(value); return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}` }
const dates = Array.from({ length: DAYS }, (_, index) => { const day = new Date(); day.setHours(12, 0, 0, 0); day.setDate(day.getDate() - DAYS + 1 + index); return dayOf(day) })
const since = Date.now() - (DAYS + 1) * 86_400_000
/** Command-line tools get a plain environment, so they answer for the account signed in here and not for a session that started this script. */
const plain = { HOME: home, USER: os.userInfo().username, LANG: 'en_US.UTF-8', PATH: [path.join(home, '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin'].join(':') }
const call = async (command, args) => (await run(command, args, { env: plain, cwd: os.tmpdir(), timeout: 40_000, maxBuffer: 4e6 })).stdout

if (option('connect')) {
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 })
  if (!fs.existsSync(keyFile)) fs.writeFileSync(keyFile, randomBytes(32).toString('base64url'), { flag: 'wx', mode: 0o600 })
  console.log(`The key stays in ${keyFile}.\nAdd this fingerprint in Vercel as AI_USAGE_KEY_HASH (Production), then redeploy:\n\n${createHash('sha256').update(fs.readFileSync(keyFile, 'utf8').trim()).digest('hex')}`)
  process.exit()
}

/* Claude: tokens from the transcripts Claude Code keeps. A message is written several times while it streams, so the largest figure counts. */
const empty = () => ({ requests: 0, output: 0, input: 0, cached: 0 })
async function claudeWork() {
  const root = path.join(home, '.claude/projects'), messages = new Map()
  const files = fs.existsSync(root) ? fs.readdirSync(root, { recursive: true }).map((name) => path.join(root, String(name))).filter((name) => name.endsWith('.jsonl') && fs.statSync(name).mtimeMs > since) : []
  await Promise.all(files.map(async (name) => {
    const inside = name.includes(`${path.sep}subagents${path.sep}`)
    for await (const line of readline.createInterface({ input: fs.createReadStream(name) })) {
      if (!line.includes('"usage"') || !line.includes('"assistant"')) continue
      let entry
      try { entry = JSON.parse(line) } catch { continue }
      const { message } = entry, usage = message?.usage
      if (entry.type !== 'assistant' || !usage || !message.id || message.model === '<synthetic>') continue
      const date = dayOf(entry.timestamp)
      if (date < dates[0]) continue
      const most = (key) => Math.max(usage[key] ?? 0, (usage.iterations ?? []).reduce((sum, one) => sum + (one[key] ?? 0), 0))
      const next = { output: most('output_tokens'), input: most('input_tokens') + most('cache_creation_input_tokens'), cached: most('cache_read_input_tokens') }
      const known = messages.get(message.id) ?? { date, model: message.model, agents: inside || Boolean(entry.isSidechain), output: 0, input: 0, cached: 0 }
      for (const key of ['output', 'input', 'cached']) known[key] = Math.max(known[key], next[key])
      messages.set(message.id, known)
    }
  }))
  const days = new Map(dates.map((date) => [date, { date, main: empty(), agents: empty() }])), models = new Map(), week = dates[DAYS - 7]
  for (const one of messages.values()) {
    const add = (row) => { const part = row[one.agents ? 'agents' : 'main']; part.requests++; for (const key of ['output', 'input', 'cached']) part[key] += one[key] }
    if (days.has(one.date)) add(days.get(one.date))
    if (one.date < week) continue
    if (!models.has(one.model)) models.set(one.model, { name: one.model, main: empty(), agents: empty() })
    add(models.get(one.model))
  }
  return { days: [...days.values()], models: [...models.values()].sort((a, b) => b.main.output + b.agents.output - a.main.output - a.agents.output) }
}

/** "Jan 4, 2027 at 5am (Asia/Seoul)", "Jan 4, 5am" or "2:40am (Asia/Seoul)" as a moment, in this computer's own time. */
export function resetTime(text, now = new Date()) {
  const found = /(?:([A-Z][a-z]{2}) (\d{1,2})(?:, (\d{4}))?(?:,| at)? )?(\d{1,2})(?::(\d{2}))?\s?(am|pm)/i.exec(text ?? '')
  if (!found) return null
  const [, month, day, year, hour, minute = '0', half] = found, at = new Date(now)
  at.setHours(Number(hour) % 12 + (half.toLowerCase() === 'pm' ? 12 : 0), Number(minute), 0, 0)
  if (month) { if (year) at.setFullYear(Number(year), 0, 1); at.setMonth(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(month.toLowerCase()), Number(day)); if (!year && at < now) at.setFullYear(at.getFullYear() + 1) }
  else if (at < now) at.setDate(at.getDate() + 1)
  return at.toISOString()
}
export function claudeWindows(text, now) {
  return [...text.matchAll(/^\W*(Current (session|week)([^:\n]*)):\s*(\d+(?:\.\d+)?)% used(?:[^\n]*?resets ([^\n]+))?/gim)].map(([, , kind, detail, used, reset]) => ({
    label: kind.toLowerCase() === 'session' ? '5-hour limit' : `Weekly limit${/all models/i.test(detail) ? '' : detail}`.slice(0, 80), used: Math.min(100, Number(used)), resetsAt: resetTime(reset, now), hours: kind.toLowerCase() === 'session' ? 5 : 168,
  }))
}
/** Newest first: the copy inside the desktop app is usually ahead of the one in the terminal. */
function claudeCommands() {
  const root = path.join(home, 'Library/Application Support/Claude/claude-code'), found = []
  const look = (at, depth) => { for (const one of fs.readdirSync(at, { withFileTypes: true })) { const next = path.join(at, one.name); if (one.isDirectory() && depth < 6) look(next, depth + 1); else if (one.name === 'claude' && one.isFile()) found.push(next) } }
  try { look(root, 0) } catch {}
  return [...found.sort((a, b) => b.localeCompare(a, 'en', { numeric: true })), 'claude']
}
async function claudeLimits(before) {
  const by = option('claude')?.split('=')[1]
  if (by) {
    const windows = by.split(',').map((one, index) => { const [used, reset] = one.split('@'); return { label: index ? 'Weekly limit' : '5-hour limit', used: Number(used), resetsAt: new Date(reset).toISOString(), hours: index ? 168 : 5 } })
    return { signedIn: before?.signedIn ?? false, limits: { at: new Date().toISOString(), from: 'app', windows } }
  }
  for (const command of claudeCommands()) {
    try {
      const status = JSON.parse(await call(command, ['auth', 'status']).catch((error) => error.stdout || '{}'))
      if (!status.loggedIn) continue
      const windows = claudeWindows(await call(command, ['-p', '/usage', '--no-session-persistence']), new Date())
      return { signedIn: true, limits: windows.length ? { at: new Date().toISOString(), from: 'cli', windows } : before?.limits ?? null }
    } catch {}
  }
  return { signedIn: false, limits: before?.limits ?? null }
}

/* Gemini: Antigravity's own command line tells what is left. */
async function gemini(before) {
  const days = new Map(dates.map((date) => [date, { date, runs: 0 }]))
  const store = path.join(home, '.gemini/antigravity-cli/conversation_summaries.db')
  if (fs.existsSync(store)) {
    const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-usage-'))
    try {
      for (const end of ['', '-wal']) if (fs.existsSync(store + end)) fs.copyFileSync(store + end, path.join(copy, 'summaries.db' + end))
      const rows = JSON.parse(await call('sqlite3', ['-json', path.join(copy, 'summaries.db'), 'select last_modified_time as at from conversation_summaries']) || '[]')
      for (const { at } of rows) { const day = days.get(dayOf(at)); if (day) day.runs++ }
    } catch {} finally { fs.rmSync(copy, { recursive: true, force: true }) }
  }
  let limits = before?.limits ?? null
  try {
    const groups = JSON.parse(await call('agy', ['-p', '/usage', '--output-format', 'json', '--print-timeout', '30s'])).command?.data?.groups ?? []
    const windows = groups.flatMap((group) => group.buckets.map((one) => ({ label: `${one.window === 'weekly' ? 'Weekly' : one.window === 'daily' ? 'Daily' : '5-hour'} limit${groups.length > 1 ? `, ${group.name}` : ''}`.slice(0, 80), used: Math.round((1 - one.remaining_fraction) * 1000) / 10, resetsAt: one.reset_time ? new Date(one.reset_time).toISOString() : null, hours: one.window === 'weekly' ? 168 : one.window === 'daily' ? 24 : 5 })))
    if (windows.length) limits = { at: new Date().toISOString(), from: 'cli', windows }
  } catch {}
  return { limits, days: [...days.values()] }
}

/* Local models: Ollama lists them, and its log has one line for each request. */
async function local() {
  const ask = async (route) => (await fetch(`http://127.0.0.1:11434/api/${route}`, { signal: AbortSignal.timeout(4000) })).json()
  const days = new Map(dates.map((date) => [date, { date, requests: 0, seconds: 0 }])), logs = path.join(home, '.ollama/logs')
  for (const name of fs.existsSync(logs) ? fs.readdirSync(logs).filter((one) => /^server.*\.log$/.test(one)) : []) {
    for (const [, year, month, date, , time] of fs.readFileSync(path.join(logs, name), 'utf8').matchAll(/^\[GIN\] (\d{4})\/(\d\d)\/(\d\d) - \S+ \|\s*(200) \|\s*(\S+) \|.*POST\s+"\/(?:api\/(?:chat|generate)|v1\/(?:chat\/completions|messages|responses))"/gm)) {
      const day = days.get(`${year}-${month}-${date}`)
      if (!day) continue
      day.requests++
      for (const [, amount, unit] of time.matchAll(/([\d.]+)(ms|µs|h|m|s)/g)) day.seconds += Number(amount) * { h: 3600, m: 60, s: 1, ms: .001, µs: 0 }[unit]
    }
  }
  const list = [...days.values()].map((day) => ({ ...day, seconds: Math.round(day.seconds) }))
  try {
    const [{ models }, { models: loaded }] = await Promise.all([ask('tags'), ask('ps')]), up = new Set(loaded.map((one) => one.name))
    return { running: true, memory: os.totalmem(), days: list, models: models.filter((one) => one.capabilities?.includes('completion') ?? true).map(({ name, size }) => ({ name: name.slice(0, 80), size, loaded: up.has(name) })) }
  } catch { return { running: false, memory: os.totalmem(), days: list, models: [] } }
}

async function main() {
  let before = null
  try { before = JSON.parse(fs.readFileSync(file, 'utf8')) } catch {}
  const [work, limits, geminiPart, localPart] = await Promise.all([claudeWork(), claudeLimits(before?.claude), gemini(before?.gemini), local()])
  const value = { version: 1, at: new Date().toISOString(), claude: { ...limits, ...work }, gemini: geminiPart, local: localPart }
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 })
  fs.writeFileSync(`${file}.new`, JSON.stringify(value), { mode: 0o600 })
  fs.renameSync(`${file}.new`, file)
  const show = (part) => part.limits?.windows.map((one) => `${one.label} ${one.used}% used`).join(', ') ?? 'limits unknown'
  console.log(`Claude: ${show(value.claude)}${value.claude.signedIn ? '' : ' (command line not signed in)'}\nGemini: ${show(value.gemini)}\nLocal: ${value.local.running ? `${value.local.models.length} models` : 'Ollama is not running'}`)
  if (!fs.existsSync(keyFile)) return
  const response = await fetch(`${site}/api/admin/ai`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${fs.readFileSync(keyFile, 'utf8').trim()}` }, body: JSON.stringify(value), signal: AbortSignal.timeout(15_000) })
  console.log(response.ok ? `Sent to ${site}/admin/ai` : `The site did not take it (${response.status}).`)
  if (!response.ok) process.exitCode = 1
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url).pathname)) await main()
