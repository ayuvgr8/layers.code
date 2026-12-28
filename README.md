# Layers

**See how AI systems really work, layer by layer.**

Layers is a free visual learning app: animated diagrams show requests, tool
calls and tokens moving between components while each scene is explained and
narrated aloud. Light pastel design by default, with a dark theme toggle.

## Curriculum — 4 tracks · 152 lessons · ~26.5 hours

| Track | Modules | Lessons | Focus |
|---|---|---|---|
| **Advanced AI: Engineering, Agents & Security** (NEW) | 10 | 70 | Advanced LLM engineering (8), multimodal AI (8), advanced AI application engineering (7), advanced agentic systems (8), enterprise AI security & governance (7), AI-native software engineering (5), AI quality assurance & testing (8), inside the transformer (8, NEW), reasoning models & RL (5, NEW), advanced retrieval & context engineering (6, NEW) |
| **AI Agents & LLMs** | 8 | 24 | LLM foundations (4), AI agents (3), Model Context Protocol (3), agent memory (2), agentic patterns (3), Azure AI services (3), Azure platform (5), putting it together capstone (1) |
| **AIOps & MLOps** | 6 | 20 | Telemetry foundations, detect & diagnose, predict/heal/learn; build & track models, ship & run models, models driving decisions |
| **System Design** | 9 | 38 | Thinking at scale (4), getting requests in (4), storing data at scale (4), caching (2), asynchronous & event-driven systems (8), reliability & resilience (3), distributed systems core (4), storage/search/security (3), design case studies (6) |

Each lesson runs 8–10 narrated scenes (intro, animated flow, failure modes,
guardrails, production notes, recap) with a 3-question quiz.

## Features

- Dashboard home: progress ring, completed / in-progress / bookmarked /
  study-minute chips, Continue button, search (`/` or Cmd/Ctrl+K), bento
  track grid (Advanced AI featured) with pastel icon tiles and progress
  bars, segmented track switcher over module cards
- Lesson player: course outline sidebar (all tracks → modules → lessons),
  animated diagram stage with captions, segmented scene stepper, transport
  controls (restart, prev/play-pause/next, scene x of y, speed, captions
  toggle, fullscreen), Explain / Scenes / Explain simply rail tabs (simple words, analogy,
  glossary, self-checks — free, local, no API)
- Guided narration via the browser's `speechSynthesis`, scenes marked seen,
  per-lesson progress persisted
- Catalog: combobox search with live suggestions (arrow keys + Enter),
  clickable filter chips for track/level (filled when selected), sorting
- Quiz per lesson, bookmarks, progress and theme in `localStorage`
- Responsive layout (sidebars collapse on mobile), keyboard shortcuts
  (`/` or Cmd/Ctrl+K search, `Space` play/pause, `←`/`→` scenes),
  reduced-motion support
- Calm agent-UI patterns: tool-call scene rows with status dots, live
  elapsed timer and copy buttons, thinking/narration pill, decision-inbox
  quiz cards that fold away when answered, toasts, theme switch, tooltips
- App-icon style tiles (rounded square, soft gradient, inner highlight,
  bold glyph) for tracks, modules and hero features — original artwork
- "Download video script (JSON)" in the player exports any lesson for the
  video packages: `remotion/` (batch render, 16:9 + 9:16 Shorts),
  `motion-canvas/` (editor-polished explainers) and `manim/`
  (math-heavy lessons) — all read the same JSON
- "Five Layers" guided path on the home page (Prompt → Context → Harness →
  Loop → Graph) linking into existing lessons; original copy
- Illustrated lesson stage: isometric-style SVG nodes (person, cube,
  database cylinder, shield, gear, chart…), ghost-then-fill pipeline
  skeleton, two looping packet pills that morph orange→violet mid-path,
  processing bubble, per-scene metric mini-cards with tweened values,
  one-sentence caption cues with Paused pill, semantic colour legend,
  drag-pan / Ctrl-scroll-zoom stage camera, 36px glyph scene stepper,
  Explain panel with KEY IDEA callout, deep-linkable scenes
  (`#/lesson/<id>/<scene>`)

## Tech

Static SPA — no build step, no external fonts or images. Hash routing, so
it works from `file://` and any static host. Animation libraries load from a
pinned CDN with a full offline/`file://` fallback (see Credits).

| File         | Purpose                                              |
|--------------|------------------------------------------------------|
| `index.html` | App shell, header (with lesson-count pill), footer   |
| `styles.css` | Light pastel design system + dark theme              |
| `data.js`    | Curriculum: 4 tracks → modules → 152 lessons         |
| `content.js` | 28 hand-authored flagship (★ Core) lessons           |
| `sw.js`      | Service worker: offline shell, network-first code    |
| `app.js`     | Router, views, diagram archetypes, player, quizzes   |
| `vercel.json`| Static hosting config (clean URLs, cache headers)    |

The 28 most important lessons are hand-authored flagship ("★ Core") lessons
in `content.js`: 8 plain-language scenes each (setup, analogy, flow, worked
example with numbers, failure modes, guardrails, recap), a key idea and tip,
3 quiz questions with explanations, an "in simple words" line, an everyday
analogy and a glossary. The remaining lessons generate scenes, takeaways and
quizzes in `app.js` from lesson metadata plus one of 13 diagram archetypes,
and still get an Explain-simply panel. All copy is original to Layers.

## Free forever

Layers is free all the time: every lesson, no sign-up, no paywall, no
pricing tiers. Progress lives only in the learner's browser.

## Production checklist

- SEO/social: description, canonical, Open Graph + Twitter meta, theme-color,
  `sitemap.xml` (160 URLs), `robots.txt`
- Installable/offline: `manifest.webmanifest` + `sw.js` service worker
  (network-first for HTML/JS/CSS so deploys are never masked by cache;
  cache-first only for icons; versioned caches cleaned on activate)
- Accessibility: skip-to-content link, aria labels, aria-live scene
  announcements, focus moved to content on route change, captions on by
  default, keyboard shortcuts, reduced-motion support, print stylesheet
- Resilience: friendly unknown-route view, error boundary if a view or the
  course data fails to load, CDN animation libraries lazy-loaded with full
  offline fallback
- Security headers in `vercel.json`: nosniff, referrer policy, permissions
  policy, and a CSP that allows only self + the pinned jsDelivr animation
  libraries (inline styles allowed for the design system; no inline scripts)

## Authoring a flagship lesson

Add an entry to `content.js` keyed by the exact lesson ID from `data.js`,
and add the ID to `coreOrder` in learning order:

```js
"lesson-id": {
  simple: "One plain sentence anyone understands.",
  analogy: "An everyday analogy.",
  glossary: [["term", "plain definition"]],
  keyIdea: "…", tip: "…",
  scenes: [["SETUP", "Title", "Short plain sentences…"], /* exactly 8:
    SETUP, ANALOGY, FLOW, EXAMPLE (numbers), FLOW, FAILURE MODES,
    GUARDRAILS, RECAP */],
  quiz: [["Question?", ["a", "b", "c", "d"], 0, "Why."]] /* exactly 3 */
}
```

Rules: short sentences, define jargon on first use, one worked example with
real numbers, name the common failure and its guardrail, original copy only.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Deploy (Vercel)

Import the repository in Vercel with **no build command** and the project
root as the output directory (framework preset: "Other"). `vercel.json`
already sets clean URLs and sensible cache headers.

## Colour palette

Light by default (dark is a toggle, never the default). Near-white
blue-gray background, white cards, hairline borders, blue primary, orange
packet accent, pastel tiles, dark ink text. All body-text pairs are
contrast-checked ≥ 4.5:1 (WCAG AA); ratios computed from the hexes below.

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--bg` | `#f3f6fc` | `#0c1020` | page background |
| `--surface` / `--card` | `#ffffff` | `#161d36` / `#141b31` | cards, header, popovers |
| `--surface2` | `#edf2fb` | `#1c2442` | inset panels, chips, stage tint |
| `--text` | `#16203c` (14.9:1 on bg) | `#eef1ff` (16.8:1) | headings, body |
| `--muted` | `#46536f` (7.7:1 on card) | `#b8c0dc` (9.4:1) | secondary text |
| `--faint` | `#5a6784` (5.7:1 on card) | `#9aa5c6` (7.0:1) | captions, meta |
| `--border` / `--border-soft` | `#d5deef` / `#e3eaf6` | `#2a3358` / `#212a4a` | hairlines |
| `--primary` | `#2563eb` (5.2:1; white text on it 5.2:1) | `#60a5fa` | buttons, active states, links |
| `--indigo` → `--violet` | `#4f46e5` → `#7c3aed` | `#818cf8` → `#a78bfa` | brand gradient, focus ring |
| `--packet` | `#ea580c` (badge bg `#c2410c`, white text 5.2:1) | `#fb923c` | traveling packet, NEW badge, legend |
| `--success` / `--warning` / `--danger` | `#15803d` / `#b45309` / `#c81e1e` | `#4ade80` / `#fbbf24` / `#f87171` | semantic states |
| Track accents | Advanced AI violet `#7c3aed` · Agents blue `#2563eb` · AIOps/MLOps teal `#0f766e` · System Design amber `#b45309` | lightened equivalents | track tiles, card top rule, Five Layers bars |
| Pastels | lavender `#e7e2fb` · sky `#dbeafe` · green `#d9f2e3` · peach `#fdeeda` · pink `#fce4f1` | deep tints | icon tiles, node fills, level chips, KEY IDEA |

Level chips pair pastel fills with darkened text (Beginner `#166534` on
green = 6.0:1, Intermediate `#92400e` on peach = 6.2:1, Advanced `#c81e1e`
on pink = 4.8:1). Caption bar is a dark pill (`#12182e`, text 16.1:1) in
both themes.

## Credits

- UI patterns inspired by affectUI (MIT) — adapted in vanilla CSS/JS.
- Animation: Motion (motiondivision/motion, MIT, `motion@12.40.0`) via
  CDN with offline fallback — card stagger/inView entrances (opacity +
  translateY 8px + scale .96→1, 600ms, 100ms stagger), number ticker,
  progress bars/ring, hover/tap. Scene-stage entrances are CSS-owned so
  they run identically offline, on `file://`, and if the CDN fails.
- Diagram engine: Anime.js (juliangarnier/anime, MIT, `animejs@4.3.6`)
  via CDN with fallback to an identical built-in rAF loop — connector
  draw-on (`svg.createDrawable`, 800ms, rests solid 6px) and the
  two-packet phase loop (~4s traverse, half-period apart, label morph
  mid-path, freeze on pause, static midpoint under reduced motion).
- Node illustrations and small glyphs: original hand-drawn isometric SVG
  (pastel platform slab + distinct glyph per component) in a Lucide-like
  stroke style. No Lucide (ISC) paths or other icon-library artwork are
  copied; the style reference only informed stroke weight and simplicity.
- Video: Remotion sibling package in `remotion/` (see its README for the
  Remotion license note); Motion Canvas (motion-canvas/motion-canvas, MIT)
  sibling in `motion-canvas/`; Manim Community (ManimCommunity/manim, MIT)
  sibling in `manim/`. All three render the player's downloaded lesson JSON.
- Perf budget: no WebGL/canvas hero layers (Two.js contours and Lume
  slabs were dropped 2026-12-29g after lag reports); loops pause when
  offscreen or the tab is hidden; transform/opacity-only animation.
- Icon tiles: original artwork in a dimensional app-icon style
  (rounded square, soft gradient, inner highlight) inspired by ktnr.sex;
  no artwork copied.
- Five Layers path: structure inspired by agentlayers.site; all copy,
  lesson links and visuals are original to Layers.
