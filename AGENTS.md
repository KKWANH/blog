# Portfolio & Career Platform Guide (`blog`)

## Overview
This repository powers Kwanho Kim's personal engineering portfolio and career platform (`https://www.kwanho.dev`). Built with Next.js 16.4.6 (Turbopack, React 19, TypeScript, Tailwind CSS v4).

## Architecture & Workspaces
- **Blog Repo:** `C:\Projects\blog` (Next.js app)
- **Embedded Career Refresh & Studio:** `C:\Projects\blog\career-refresh-2026-10` (Python tools, CV generators, design studio boards, test harnesses, reviews, captures)
- **Mounted Design Studio URL:** Accessible locally at `http://localhost:3100/studio/` (serves `career-refresh-2026-10/design`)
- **Node Binary:** `C:\Projects\career-refresh-2026-10\tools\node-v22.23.4-win-x64\node.exe`
- **Python Binary:** `C:\Program Files\Python313\python.exe` (with `PYTHONPATH=career-refresh-2026-10/tools/python`)
- **Local Dev Server:** Runs on `http://localhost:3100` via `scripts/dev-editor.mjs`

## Recent Refinements & Key Features

### 1. Business Card Craftsmanship
- **Typography:** Bespoke cursive signature using `Bastliga One` (`public/font/Bastliga-One.woff`) with genuine two-stop letterpress deboss (`text-shadow: 0 1px 0.8px #ffffff, 0 -1px 0.8px rgba(18, 42, 28, 0.45), -1px 0 0.8px rgba(18, 42, 28, 0.35)`).
- **Layout (Classical Centered + Ginza Asymmetric Footer):**
  - Top: Uppercase tracked `SOFTWARE ENGINEER`
  - Center: Flowing Bastliga One signature `Kwanho Kim`
  - Subtitle: `C++ device software & integration`
  - Location: `Leuven, Belgium`
  - Recessed hairline separator
  - Bottom row: Left has `contact@kwanho.dev`; Right has `kwanho.dev ↗` and vector QR code (`public/kwanho-qr.svg`).
- **Stock:** warm ivory unbleached cotton paper (`linear-gradient(112deg, #f7f3e6, #eae4d3)`) with paper fibres and grain overlay. `public/signature/kwanho-card-emerald-v1.png` remains as a Gmail signature only.
- **Standalone Card:** `/card` (`app/card/page.tsx`) renders the same `components/business-card.tsx` face as About, so the two cannot drift; it adds an 85×55 mm print layout. `/business-card.html` permanently redirects there.
- **Dark-mode generators:** `<meta name="darkreader-lock">` in `app/layout.tsx`, and `.paper-business-card` declares `color-scheme: only light`, `forced-color-adjust: none` and `print-color-adjust: exact`, so extensions, browser force-dark and printing cannot repaint the card stock.
- **White only:** the site has one white theme (tokens in `app/globals.css`, frame and home desktop in `styles/site.css`). The CV sheet and the card keep their own colours.

### 2. Palette, Type & Home
- White ground, ink `#17191c`, one accent `#c8321b` (token `--warm-accent`); primary buttons are ink. Rules and exceptions are in DESIGN.md.
- Pretendard for everything; page titles are bold with slight negative tracking (`--font-play` is only swapped by Retro for its pixel face). Figtree only on the card and the CV sheet.
- **Every page is a window:** `components/desktop/page-window.tsx` holds the taskbar, the title bar with full size and close (back to Home), and the scrolling body. The page itself never scrolls (`.desk-page` is 100dvh): use `.window-body` instead of `window` for scroll positions, and `top: 0` for sticky parts. `use-kept-scroll.ts` restores the position after Back. There is no footer; contact links, Owner tools and the last update are in the start menu, motion and statistics consent in the display settings.
- **Big screens:** `--ui` at the top of `styles/site.css` enlarges windows, text, icons and the taskbar together from 1500px up. It is set with `zoom` on the contents, never on the windows (dragging and the pet measure those) or on the maps. Inside a window write `calc(var(--window-height) / var(--ui))`.
- **Side list:** Notes and About share the list on the left (`styles/side-list.css`). About's is `components/about-window.tsx`: a new section needs an entry there. The CV opens in its own window with the sheet on grey; `/cv/submission` stays a bare page for printing.
- **Taskbar (`components/site-header.tsx`):** one bar at the bottom in every look: start menu, page buttons, language, display settings, the visitor's clock. Panels are `components/desktop/bar-menu.tsx`. Leave room for it with `--taskbar`.
- **Display settings** (monitor button): look (Light, Retro), wallpaper, pet and full-size windows, kept in localStorage and applied by `lib/display.ts` before the first paint. The first wallpaper in that file is the default (Time of day): Day, Sunset and Night by the visitor's clock, fading into each other around 6–8 and 17–21 h; the hours are `sky` in `lib/display.ts`. The three are one landscape, so change them together. Retro lives in `styles/retro.css`; its first lines say how to remove it. None of this touches `/card` or `/cv`.
- **Stickers:** `components/desktop/sticker.tsx` draws them, `loose-stickers.tsx` makes three movable on Home, `styles/stickers.css` holds placement and the Retro cut. The rules are in DESIGN.md. The display setting is `kwanho-sticker-sheet`, the places are `kwanho-sticker-places`.
- **Pet (Home only):** `desk-pet.tsx` loads `pet.tsx` unless the setting is None. It picks its own actions, stands on window tops and the taskbar, rides along with a dragged window, and can be petted, carried and thrown. The drawings are CC0 sprites by other artists in `assets/pets` (sources and licences in its README); `node scripts/build-pets.mjs` turns them into `public/pets/*.png` and `pets.json`. A new pet needs an entry there and in `lib/display.ts`, and a licence that allows it. It computes frames only while moving and just sits when motion is off.
- **Food bowl (Home):** `pet-bowl.tsx` sits on the Profile window. Filling it calls the pet, which runs or leaps over and eats it in four bites; the robot only says "?" and the food stays until another pet is chosen. The robot is drawn in `scripts/build-pets.mjs`.
- **Hint at the display settings:** shown on the first two visits, 5 seconds after arrival, never again once the settings were opened (`useHint` in `display-settings.tsx`, `kwanho-display-hint`).
- **New Year box (Home):** from 28 December to 7 January by the visitor's clock `new-year.tsx` puts a box of fireworks beside the pet. A press loads `fireworks.ts` (one canvas, pixel dots, ends by itself after about 9 seconds) and the last shell spells the year; it goes off by itself at midnight. The year is calculated. Without motion only the year is shown.
- **Pixel portrait:** Home and its link preview show the train photo as pixel art, made by `node scripts/build-pixel-portrait.mjs` from `public/train-portrait.webp`. About shows the photograph itself.
- **Photos page:** switched off with `"enabled": false` in `contents/photography/photos.json`; set it to `true` to bring back the page, its taskbar button and Home icon.
- **Generated art:** `node scripts/build-desktop-art.mjs` draws the pixel wallpapers, `favicon.ico`, `apple-icon.png` and the link-preview backgrounds. The logo source is `app/icon.svg`.
- **Link previews:** `app/og/[...path]/route.tsx` draws one picture per published page at build time; pages point to it with `shareImage()`.
- **Home (`app/page.tsx`) is a light desktop:** windows (`components/desktop/desk-window.tsx`) roll up; every window, page windows included, moves by its bars from 701px up (`use-window-drag.ts`); icons are real links; folder icons come from `getNoteTree()` with `titleEn` from `folder.json`. The Travel map wallpaper (`app/wallpaper.svg/route.ts`) is drawn from `contents/travel` at build time.
- Icons are original drawings. Do not copy Apple, Microsoft or ryOS artwork.

### 3. About Page Hierarchy & Content
- Section Order: Business Card → Experience (`#work`) → Projects (`#selected-work`) → Education (`#education`) → Skills (`#skills`).
- Tenure beside the Experience heading is calculated from `lib/profile.ts` (`components/tenure.tsx`).
- **Projects** with real pictures are cards (`components/selected-work.tsx`, picture first, details open below both); a project without one is the plain row under them. Jobs and Skills show tools as chips with their marks (`SkillChips`); the ids come from `skill-definitions.json`.
- **Education** is two lists, degrees (sorted by end date) and training programs.
- Skills shows a short summary by self-assessed familiarity. The button below it loads `components/skill-workbench.tsx` (icon list, mind map, repositories); `?view=map` or `?view=repositories` opens it directly. Within each group the icon list is sorted
  `◆ Strong` → `▲ Comfortable` → `◈ Used before` → `○ Learning` → unrated.
- Breadcrumbs: Removed redundant `Home / About` from top of About page.

### 4. Admin Telemetry & Multi-Device Deployment
- **Frame:** `app/admin/layout.tsx` is a window with the side list of Notes and About; `components/admin-frame.tsx` holds the one sign-in for all pages (`useOwner()`), the list and the notice that a newer version is live. A new page needs an entry there. Styles: `styles/admin.css`, measured on the page itself (`@container owner`).
- **Class names:** never `ad`, `ad-…`, `banner` or `sponsor`: ad blockers hide them and the page looks empty (it happened here). `check-content.mjs` stops it.
- **Stricter headers:** only `/admin` has the nonce policy from `proxy.ts`; the display script is allowed there by its hash. Headers stay until a page is loaded anew, so links from `/admin` to the rest of the site load the page instead of switching softly.
- **Daily totals (`/admin/totals`, `components/admin-insights.tsx`):** sums by day, older than the single visits; a press on a day filters the panels.
- **Overview (`/admin`, `components/admin-overview.tsx`):** today and this week, who is here now, the latest visits, drafts and published notes, AI limits and the state of the site. Its bars open Visits already filtered (`?source=`, `?from=&to=`, `?open=`).
- **Visits (`/admin/visits`):** every visit with its place, source, pages in order, time and depth on each, and what was pressed. `components/visit-log.tsx` sends it (the visit's number lives in memory only, nothing is stored in the browser), `app/api/analytics/visit` checks and writes it, `lib/visit-log.ts` puts the events together, `components/admin-visits.tsx` and `admin-visit-charts.tsx` show it. Every panel filters all others. Kept 90 days, at most 20,000 events a day. No IP address, no name. Whoever declines, sends DNT or GPC, is the owner or a robot is not written down. If you collect more, change the text in `components/visit-statistics.tsx` too: it says exactly what is noted.
- **Place of a visitor:** the site is behind Cloudflare, so Vercel's own location headers describe Cloudflare's server. `lib/visit-request.ts` reads Cloudflare's; towns need the Managed Transform "Add visitor location headers" there.
- **Named links:** `kwanho.dev/?via=<name>` shows up as its own source. Name places (a post, a CV), not people.
- **AI usage (`/admin/ai`):** how much more Claude, Gemini and the local models can be used. `npm run ai:usage` (`scripts/ai-usage.mjs`) reads the Mac: limits from `claude -p /usage` (needs `claude auth login` once; by hand with `--claude=`) and `agy -p /usage`, Claude tokens with subagents apart from `~/.claude/projects`, Ollama's models and log. It stores only counts and percentages in `~/.kwanho-portfolio/ai-usage.json` and asks no model anything. The advice (go ahead, ease off, almost out, used up) is `lib/ai-usage.ts`. For the public site run it once with `--connect`, put the printed fingerprint in Vercel as `AI_USAGE_KEY_HASH`; from then on each run also sends the figures.
- **Owner Exclusion:** Auto-sets `kwanho-admin-device=1` cookie and `localStorage` on authenticated admin sessions so owner devices (phones, home PC, work PC) are permanently excluded from viewer counts.
- **Vercel Setup:**
  - Helper scripts: `setup-admin.cmd` and `setup-admin.ps1`
  - Vercel Env Vars:
    `ADMIN_PASSWORD_HASH`
    `ADMIN_SESSION_SECRET`
    `ADMIN_ORIGIN=https://www.kwanho.dev`
    `ANALYTICS_ENABLED=1`
  - Free Vercel KV / Upstash Redis database provides `KV_REST_API_URL` and `KV_REST_API_TOKEN` which are natively recognized.

### 5. CV (`/cv` & `/CV.pdf`)
- `/cv` (`components/html-cv.tsx`, styles at the end of `styles/notebook.css`, text in `contents/cv-content.json`): one A4 sheet in Figtree. Section names stand in a narrow left column in red, everything else on one edge beside them. Each entry keeps its date in the same line of the source, so text taken from the PDF reads in order.
- **`public/CV.pdf` is printed from that page.** After any change to the CV run `npm run cv:pdf` (dev server running; `CV_ORIGIN=http://localhost:<port>` if not 3100), check that it is one page, and commit the file. The local copy with grades: `npm run cv:submission`.
- Hackathon award wording: `1st place` for Color Saves Life at BCX 2024.
- Language line: `Korean: Native, English: Fluent (IELTS 7.5, 2025), Japanese: Learner`.
- Full URLs for LinkedIn (`linkedin.com/in/kwanhokim`) and GitHub (`github.com/KKWANH`).
- Degrees clearly split into discrete rows.

### 6. Travel Globe (`/travel`) & Travel Photo Folders
- **Public `/travel` ("Map" in the menu):** a MapLibre globe beside a list (`components/travel/travel-atlas.tsx` + `travel-globe.tsx`, `styles/atlas.css`). The list goes overview → country → place, with a search box and west/east steps; on phones the globe stays on top and the list scrolls below. `?place=<id>` deep-links. Colours: `globePalette` and the `colors` constant in `travel-globe.tsx`. Slow auto-spin only when motion is enabled (`useMotion`), never under reduced motion.
- **Owner editing:** `/travel/manage` keeps the list-and-map `TravelExplorer`; unchanged.
- **Folder convention (one folder per place/trip):**
  ```
  contents/photography/travel/<place-id>/      # originals, git-ignored (may carry GPS)
    01-whatever.jpg  02-another.heic …         # sorted by name
    gallery.json                               # optional, committed
  ```
  `<place-id>` is the `id` in `contents/travel/places.json` (e.g. `leuven-belgium`); for a second trip to the same place use any slug folder and set `"place"` in `gallery.json`. See `contents/photography/travel/_example/gallery.json` for every field (`place`, `title`, `date` YYYY[-MM[-DD]], `summary`, `cover`, per-file `alt`/`title`). Folders starting with `_` or `.` are skipped.
- **Publish:** run `npm run photos:travel` (also runs when the local dev launcher starts). It writes metadata-free WebP derivatives (2400px + 900px thumb) to `public/photography/travel/<folder>/` and the manifest `contents/photography/travel-galleries.json`; commit those plus `gallery.json`. A clone without the originals keeps already-published galleries. To remove a gallery, delete both its `contents/…` and `public/…` folders and rerun.
- A place with no folder has no gallery. Any gallery publishes `/photography` when `enabled` is true in `photos.json` (portraits from `photos.json` still optional).

### 7. Notes workspace (`/notes`)
- Folder-based workspace: `app/notes/`, `components/notes-app/`, `lib/notes.ts`, `styles/notes.css` (everything scoped to `.notes-app`).
- **Folders are the menu and the addresses.** Each directory under `contents/notes` may hold `folder.json` (`title`, `titleEn` for English pages, `order`, `color`: yellow, blue, green, red or pink; `page: true` for a planned page, `summary` for the line under the title, `stage` for a process step). Folders whose pages have a `stage` are shown as a sticker album; the sticker has the folder's name. Names starting with `_` or `.` are skipped.
- A page is `index.md` (Markdown, HTML blocks, ` ```chart ` JSON bar charts and ` ```drawing ` with a name from `components/notes-app/drawings.tsx`) or a registered `index.tsx`. New pages start from `contents/notes/_template/index.md`.
- **Dates:** `updated: YYYY-MM-DD` (or `date`) is shown under the title and in the lists; change it with the text. Published semiconductor notes must have it.
- **Semiconductor articles:** order, working steps and status are in `contents/notes/semiconductor/_writing-guide.md`. Unknown facts stay `[확인 필요: …]` and Kwanho's own explanations `[직접 쓰기: …]`; `scripts/check-notes.mjs` stops the build if a published note still has one, or has no linked source list.
- **Drafts:** `draft: true` pages, planned pages and empty folders appear in development only, never on the public site.
- **Translation:** the language button in the taskbar works on every public page, the CV included (`components/language-provider.tsx`; languages in `lib/languages.ts`); owner pages are left alone (`isTranslatable`). It covers text, diagram labels, the page title, dates and what is only met as a tooltip, screen-reader name, empty field or picture text (`aria-label`, `title`, `placeholder`, `alt`).
  - **Files:** `public/translations/<language>/site.json` holds what several pages share, `<page>.json` the rest. A text that is not found is tried with other numbers ("6 mos" uses "5 mos"), then part by part, then in English if it is Korean, then with the translator built into desktop Chrome and Edge. `lib/translate.ts` decides what one text is; the script and the site share it, so changing it means translating again.
  - **Where the texts come from:** `npm run translate` opens every built page with its menus, details, searches, map and lists; `scripts/source-texts.mjs` reads the words written in the components, so a rare error message is not forgotten; `contents/translation-extras.json` lists the few that come from data or the server.
  - **After changing texts:** `npm run build`, then `npm run translate` (only new or changed texts are sent, to Gemini through the signed-in `agy`; it stops at the weekly limit and continues next time; `--with=ollama` uses the local model; `--check --list` only shows what is missing and must end with 0 for `--lang=ko`), then commit the JSON files. A line corrected by hand is kept; `--import=file.json` takes corrections. Drafts are never sent. Notes written on the site itself: `--from=https://www.kwanho.dev`.
  - **In new code:** mark names of tools, files and repositories with `translate="no"`, and words typed by the visitor with `<span data-value>`. Do not build sentences around a name in an `aria-label`: every combination would need its own translation.
- **Writing on the site (`/notes/write`):** after signing in Kwanho writes there from any device. The editor (`components/notes-app/live-editor.tsx`, Milkdown Crepe) shows the finished page and keeps Markdown; `writer.tsx` saves by itself, keeps a copy in the browser until the server has it, and asks which text to keep if another window changed it. Drafts and published versions live in private storage (`lib/live-notes.ts`), not in git; `publishedNotes()` feeds the pages, the menu, Home and the sitemap, and publishing refreshes them at once. `lib/live-markdown.ts` shows HTML as text except a few harmless tags. Texts under `contents/notes` are still edited as files. Only Kwanho publishes: never do it for them.
- The "새로 만들기" form posts to `/api/notes`, which answers only on localhost in development.
- Old addresses (`/notes/kla`, `/notes/ai`, `/notes/device-readback`) redirect in `next.config.mjs`.

## Verification Suites
Run all tests before committing:
```powershell
# 1. Typecheck
& 'C:\Projects\career-refresh-2026-10\tools\node-v22.23.4-win-x64\node.exe' node_modules/typescript/bin/tsc --noEmit

# 2. Content & Security
& 'C:\Projects\career-refresh-2026-10\tools\node-v22.23.4-win-x64\node.exe' scripts/check-content.mjs
& 'C:\Projects\career-refresh-2026-10\tools\node-v22.23.4-win-x64\node.exe' scripts/check-security.mjs

# 3. Browser & Stationery Regressions
& 'C:\Program Files\Python313\python.exe' -X utf8 'C:\Projects\career-refresh-2026-10\tools\check-stationery.py'
& 'C:\Program Files\Python313\python.exe' -X utf8 'C:\Projects\career-refresh-2026-10\tools\check-skill-preferences-ui.py'
& 'C:\Program Files\Python313\python.exe' -X utf8 'C:\Projects\career-refresh-2026-10\tools\verify-results-cv.py'

# 4. Production Build
$taskNode = 'C:\Projects\career-refresh-2026-10\tools\node-v22.23.4-win-x64'
$env:Path = "$taskNode;" + $env:Path
& "$taskNode\node.exe" "$taskNode\node_modules\npm\bin\npm-cli.js" run build
```

## Git Publication Rule
Per owner instructions, **do not run `git push` autonomously**. All changes must be verified and cleanly committed locally using `KKWANH <kwanho0096@gmail.com>`. The user pushes manually from their terminal.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
