# Design: a light desktop

The site is a small, light desktop. One taskbar sits at the bottom in every look, note folders are real folders, and the home page has windows and icons. Light aims for a tidy workspace: hairlines, small controls, compact text, one quiet grey for bars. White paper and near-black ink carry the content; one red marks where you are and what is selected; folder colours are the playful part.

The desktop idea is an entrance, not an operating system. Windows roll up, move and fill the screen above the taskbar; the page never scrolls, only the inside of a window does, so its bar and close button stay put. A pet lives on top of the windows, and nothing else is simulated. Every icon is an ordinary link, and every fact on the home page is readable without touching a window. Icons and title bars are drawn for this site; never copy Apple's, Microsoft's or another project's artwork.

## Identity and type

The logo is a 16×16 pixel drawing of a beige tube monitor with a white K on a blue screen (`app/icon.svg`); it opens the start menu. Show it at multiples of 16px where possible. The browser icons come from the same file.

Pretendard is the typeface for Korean and English, titles included. Galmuri14 appears only in the Retro look, at 15, 30 or 45px. Figtree stays on the business card and the CV sheet. Bastliga One is reserved for the business-card signature. OFL notices accompany the font files.

Name/type hierarchy is responsive. Headings carry their own weight: no tracked label sits above a heading, except the printed role line on the business card. Facts that used to live in such labels sit below the heading.

Display type stops at 6rem and tracking at -0.04em. Interface text stays at 12px or above; admin chart ticks and study-diagram labels may use 11px. Reading text stays left aligned. Metadata uses opaque secondary colour.

## Colour

One theme, white. Tokens live in `app/globals.css`; take colours from them by role.

| Role | Token | Value |
| --- | --- | --- |
| Ground | `--background` | `#FFFFFF` (the globe uses `#F4F5F7`; the desktop shows a wallpaper, Day, Sunset or Night by the visitor's clock by default) |
| Ink, primary buttons, pressed controls | `--foreground` | `#17191C` |
| Secondary ink | `--muted-foreground` | `#5D636B` |
| Rule | `--border` | `#DCDFE3` |
| Strong boundary | `--border-strong` | `#868D96` |
| Raised surface | `--muted` | `#F3F4F6` |
| Accent | `--warm-accent` | `#C8321B` |

The accent marks the current page, the selected item and focus. It is never a large fill, and buttons are ink. Folder colours (yellow, blue, green, red, pink) belong to note folders and desktop icons. Semantic hues stay outside the rule: skill levels, study-guide categories, stay levels on the map.

The map's stay levels are one ramp, `globePalette` in `components/travel/travel-types.ts`: pale yellow for a short visit to dark red for places lived in. Ocean, land and borders are the `colors` constant in `travel-globe.tsx`.

`/admin` is a white window like every other page; there blue (`--board-blue`) is a count and the accent marks what was chosen. Two things keep their own look: the business card (ivory cotton stock) and the CV sheet (white paper, ink, red section names). The photo viewer stays dark so the picture is the brightest thing on screen.

## Composition

Seven habits, checked on every page in both looks:

- **Hierarchy:** one thing is seen first. On Home that is the Profile window, in an article the title, on the map the globe.
- **Balance:** a heavy shape on the left (portrait, list) is answered by lighter ones on the right. Check it by squinting at a screenshot.
- **Contrast:** size and weight first, colour last. Text keeps 4.5:1 on whatever is behind it.
- **Alignment:** everything in a window starts on one left edge. Only stickers may sit askew, by 4 to 8 degrees.
- **Rhythm:** less space inside a group than between groups; repeated rows share one height.
- **Proportion:** big things are clearly bigger. Avoid two neighbours of nearly the same size.
- **Colour:** the page is white, ink and one red. Pictures, folders and stickers carry the rest.

## Stickers

Die-cut stickers (`components/desktop/sticker.tsx`, `styles/stickers.css`) are how the site is not too serious. They have a white border and a hard shadow, flat shapes and no gradients.

- Each one stands for something true: a job, a place, a prize, a process step. If it says nothing, leave it out.
- Few at a time: at most four on Home, one on any other screen. The album is the exception, because there the stickers are the content.
- They sit on empty ground or on a window's edge, never over text or a control. They are decoration for screen readers, so the same fact is always in the text too.
- None on the card, the CV or `/admin`, and none in print.
- Three on Home can be moved; the place is kept in localStorage and "Tidy up" resets it. They are hidden where there is no room, and the display settings can peel off the decorative ones.
- Diagrams in articles (`components/notes-app/drawings.tsx`) use the same flat shapes and colours, with short labels beside the parts.

## Retro inside pages

Retro reaches every detail, not only the frame: square corners, bevels for buttons and tabs, sunken boxes for diagrams, black outlines and no tilt for stickers, no blurred shadows. Round dots that mean something (map levels, status) stay round. A new component gets its Retro lines in `styles/retro.css` together with its Light ones.

## Motion architecture

- `motion-provider.tsx`: system reduced-motion preference, pause persistence, page visibility and shared availability.
- `tilt-surface.tsx`: stable hit area; frame-scheduled CSS-variable updates; touch direction threshold; offscreen reset.
- `desktop/page-window.tsx`: the window every page opens in. `desktop/icons.tsx`: pages are the note folder in their own colour with one white emblem and one thing peeking out; the card and the mail are objects. Flat, two tones, no outlines.
- `desktop/use-window-drag.ts`: every window moves by its bars from 701px up, clamped so the bar stays reachable. It uses left/top rather than a transform, so sticky parts inside keep working.
- Translating blurs the page under a small progress window; without motion it only dims.
- `lib/physics.ts`: springs (damping ratio + response), momentum projection, rubber-banding and release velocity, shared by the gestures below.
- `use-photo-swipe.ts`: the photo viewer pages sideways and dismisses downwards; buttons and keys hint the same direction.

The About introduction uses a landscape 85:55 paper calling card, with a signature, dark green ink, static grain and a fine edge. Three supplied portraits appear as separate prints. Skill icons still highlight supported role/project relationships; there are no proficiency scores or invented metrics.

Projects with a real picture are cards led by it, two beside each other, and open below. Projects without real media are plain rows, not cards: name and summary on the left, ways in on the right. They carry no generated illustration and no sequence numbers; a screenshot is added when one exists. Button lift eases over 170ms; every control answers on press, faster than on release. Work sections translate slightly on entry where scroll timelines are supported; text is never faded away.

## Reading and input

The card's printed face contains identity and native email/website links, each with an adequate hit area. A decorative C++ impression, fibre grain and a fine inset rule add print detail. CV, email, vCard, LinkedIn and copy-summary controls also remain outside the paper.

About runs card, experience, projects, education, skills. Roles are plain rows. Skills opens as a short summary by familiarity; the button below it loads the full view, which offers an icon list, a real interactive map and the complete repository catalogue. The map has a camera with pan/zoom/pinch, draggable nodes and branches, folding, search, an overview navigator and an expanded dialog. A skill connects to actual work or source-linked repositories; repository stacks carry their own contribution context.

The center represents Kwanho with a neutral identity icon. Clicking empty background steps out to the overview; double-click/tap zooms at the pointer and Shift-double-click zooms out. Familiarity badges are owner-entered labels shared with the icon list. Hidden skills leave those views while historical repository facts remain in their records.

Normal wheel scrolling passes through the embedded map. Modifier-wheel/pinch and explicit controls zoom it. Offscreen nodes leave the tab order; search, keyboard camera controls and the normal list provide access. Optional camera transitions follow the shared motion preference.

Normal mobile cards retain the landscape ratio. At enlarged type, the card can grow vertically, the name/email have meaningful break points and contact buttons stack. Paper movement is limited to 3° pitch, 4° yaw and 3px lift, governed by the shared motion controls.

Public project artifacts have useful alternative text, intrinsic image proportions and visible full-size links.

The taskbar is 46px on desktop with 38px buttons and 54px on phones with 44px or taller targets. Pause is available in the display settings. Reduced motion or manual pause removes spatial effects; gestures still track the finger and close with a short fade. Reduced transparency and increased contrast replace glass with solid surfaces. Content and native links remain available.

Dialogs retain opaque text/background during entry; only a small scale transition remains. Focus is contained and returned to the opener. Controls target at least 44px.

## Photography and content

The supplied camera portrait leads About's three equally sized prints. The formal and window portraits retain comparable visual weight. On phones, a horizontal strip keeps each picture large rather than reducing three faces to tiny thumbnails. Small derivatives reduce page weight. Normal activation opens a keyboard-operable viewer with focus return; modified clicks and no-JS use retain native image links.

Actual C++, Python, React and ROS SVG marks and employer SVG/PNG artwork are served locally. See `docs/brand-assets.md` for sources. Generic interfaces/recovery concepts keep ordinary UI symbols.

Color Saves Life uses actual team screenshots and a silent demonstration with deliberate playback. The film is not preloaded merely by opening the page. See `docs/project-media.md` for source and attribution.

The future gallery uses a contact sheet, collection filters and a keyboard-operable image viewer. A clearly labelled local preview does not become a public empty gallery. See `docs/photography.md`.

The site's interface is English; `/notes` is Korean. Every public page, tooltips and diagrams included, follows the chosen language; stickers and the business card keep their own words (see AGENTS.md, Translation). Korean study archives keep their AI/public-source provenance. Career descriptions distinguish contribution, current stage and validation limits. Ariadne is an AI-built/configured experiment, not evidence of retrieval-system expertise.

Owner tools have one public entrance, the start menu's Owner tools link to `/admin`, which links on to `/about/manage` and `/travel/manage`. No other public page shows an owner control. Local editing and authenticated repository editing share validation/conflict handling. Published writes require the configured owner's encrypted GitHub session, origin and CSRF checks; see `docs/travel-owner.md`. Public visitors retain read-only access.

## Floor rules

These hold for every new page and component:

- Labels, captions and small headings are the body face in sentence case, untracked. Tracked capitals belong only to the exceptions below.
- Animation moves `transform` and `opacity` only. A dot that travels across a diagram uses container units (`cqw`, `cqh`) on a sized parent, never `left` or `top`. Transitions name their properties; never `transition: all`.
- On phones every text field renders at 16px or more, so iOS does not zoom on focus.
- A control outside running text is at least 44px tall, a disclosure row included. Icons come from lucide, never a text glyph such as ▶.
- Counts that change use tabular figures.

## Deliberate exceptions

These read as generated-UI patterns to a detector and are kept on purpose:

- Business card: role line above the signature, small printed text and stepped edge shadows standing in for paper thickness. Its fibre and grain textures are the stock itself.
- Moving dots in study diagrams, which show electrons and data flowing.
- Line length of the CV summary, set for an A4 page.
- Middle-dot meta lines and arrows beside link text: Experience places, "View this work scope", the card's `kwanho.dev` link and the email-signature line. They are short and read as meta, not decoration.
- Tracked capitals on the card's role line, a print convention.
