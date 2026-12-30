# Layers — Product & Animation Context

Standing context for anyone (human or agent) building Layers. Read before design,
animation or content work. Ayush's direction, consolidated 29 Dec 2026.

## What Layers is
- Animated, narrated visual-course app. Free forever: no sign-up, no paywall,
  no ads, no Pro tier. Progress lives in the browser.
- 4 tracks, 152 lessons: Advanced AI: Engineering, Agents & Security (70),
  AI Agents & LLMs (24), AIOps & MLOps (20), System Design (38).
- 28 hand-authored core lessons ("Start here") are the most important content:
  plain language, anyone can understand. Remaining lessons use generated scenes
  with Explain simply + glossary support. Never claim all 152 are hand-authored.
- Original branding, logo, artwork, copy and examples. Reference sites are for
  experience/layout/animation quality only — never copy their text, assets,
  logo or lesson wording (including paraphrase-to-disguise).

## Quality bar (Ayush's words)
- "Production grade", "free all the time", "most important content built
  properly so anyone can understand easily", "best designs, use the repos
  which can help", "soo fine touch" = dashboard greeting/stat cards, streak,
  continue learning, catalog chips + module cards, soft-blue hover.
- He judges from his own wide-desktop screenshots. Verify at ~1920 AND mobile
  with real screenshots before claiming fixed. Past failures: giant identical
  speech-bubble glyphs, tiny 6-node stage, core-card title/meta overlap,
  catalog grid overflow, thin dashed connector, stale cache. Root cause was
  usually appended CSS patch layers with specificity conflicts — audit every
  selector touched; single source of truth; delete stale rules.

## Animation type (from Ayush's video + reference lesson study)
"Living diagram", not character animation, not 3D, not video files.
- One persistent isometric diagram per lesson morphs scene to scene; same node
  objects tween position/scale (700-900ms easeInOutCubic), no hard cuts.
- Ghost-then-fill (signature): upcoming nodes pre-drawn as faint ghost
  outlines (12-18% opacity); active node fills to full color, label appears,
  connector draws in. Focus node scales 1.3-1.5x, siblings desaturate.
- Packet system: pill label travels connector, spawn every ~2s, traverse ~4s
  near-constant with smoothstep ends, two packets half-period apart, fade/scale
  in at source, shrink out at target, stays horizontal, loops while scene
  active, freezes on pause. Label morphs crossing nodes (text -> token IDs);
  internal hops degrade to colored dots. Legend bottom-left updates per scene.
- Processing ellipsis bubble pulses above target while packet is inside.
- Detail cards float near node with dashed leader; entrance fade+rise+scale
  600-800ms at +150ms; monospace rows, probability bars, token tables.
- Metric cards top-right persist across scenes, values tween 700-900ms in sync
  with diagram (stack layers physically grow, bars grow, gauges fill).
- Caption pill: dark navy, one sentence, crossfade ~200ms, synced to
  narration cues; Paused pill replaces it. Guided mode default: narration end
  auto-advances (timed fallback); speed scales narration + animation; CC works
  standalone. Packet loop is independent of narration position.
- Block entrance: opacity + translateY 8px + scale .96->1, 500-700ms
  easeOutCubic/spring no overshoot, stagger 80-120ms left-to-right.
  Transition stagger: layout -> connectors -> detail (+150-300ms) -> badges
  pop (+300-450ms) -> packets (~+600ms). Explain panel swaps instantly.
- Calm professional motion: ease-out dominated, no bounce/spin/shake.
  Hover: node lift -4px + label fade 150-200ms. Respect prefers-reduced-motion
  (cut to final states, packet static).
- Stage camera: drag pan, Ctrl/Cmd+wheel zoom (plain wheel/touch scroll
  the page — never trap scroll), double-click reset, Reset chip when
  moved; labels stay horizontal/constant size (counter-scaled).
- Perf budget: transform/opacity-only animation; every loop pauses when
  offscreen (IntersectionObserver) or tab hidden; one shared rAF drives
  both packets (Anime timeline when loaded); header backdrop blur ≤8px;
  will-change only during camera moves; content-visibility:auto below
  the fold. Packet system: two pills half-period apart, ~4s traverse,
  spawn ~2.2s, label morphs mid-path, freezes on pause.

## Visual system
- Light pastel default (dark only via toggle): bg #f3f6fc, white cards,
  hairline borders #d5deef/#e3eaf6, ink #16203c, muted #46536f, primary
  #2563eb, indigo->violet #4f46e5->#7c3aed, packet orange #ea580c.
  Track accents: Advanced AI violet, Agents & LLMs blue, AIOps/MLOps teal
  #0f766e, System Design amber #b45309. Body text contrast >= 4.5:1.
- Nodes: distinct isometric platform illustrations per node type (69 names ->
  68 kinds; source/target never share a glyph), pastel slab, dark outline
  ~2.5px, moderate size (~150-170px stage), name 20px + sublabel 14px.
- Logo: dark ink tile, three overlapping translucent glass layers, orange dot
  (original, ktnr-style spirit; Ayush approved 29 Dec 2026).
- Layout: outline ~262-280px, stage flexible, explain ~322-386px; dashboard
  greeting + stat cards + constellation + last-7-days + continue learning;
  catalog milestone banner, centered search pill, topic chips with counts,
  module cards (distinct pastel tile glyph, eyebrow, 0/4 pill, 2-line desc,
  max 4 lesson rows + View all pill, scenes count, soft-blue hover).
- Typography: Inter-like sans; lesson title ~28px, scene title ~20px,
  explain title ~24px, body 15-16px/1.55, chips 10-11px uppercase tracked,
  monospace only in detail cards, tabular numerals in metrics.

## Libraries (roles, all MIT, pinned CDN, graceful fallback)
- Motion: UI transitions, node/card entrance, number ticker, progress ring.
- Anime.js: connector draw-on, packet travel along path.
- Two.js contours and Lume WebGL hero: DROPPED 2026-12-29g for perf
  (lag reports). SVG hero diagram only; no canvas/WebGL layers.
- design-words: design spec vocabulary. affectUI: component patterns adapted
  in vanilla JS. Lucide-style glyphs drawn original, not vendored.
- Sibling packages (excluded from deploy): remotion/, motion-canvas/, manim/
  render lessons to video from downloaded JSON. Not yet render-verified.

## Engineering rules
- Dependency-free static SPA, hash routing, no build step. Scene deep-links
  #/lesson/<id>/<scene>. Asset version query bumped every frontend push
  (v=YYYYMMDDx); index/JS/CSS max-age=0 must-revalidate; SW network-first,
  never serve stale HTML online (fetch by URL with no-store; navigateRequest
  with cache option throws).
- Push to ayuvgr8/layers.code main via snapshot-push manifest; record commit
  in ~/workspace/layers.muse-github-snapshot-sync.json. Vercel project
  "layers" production https://layers-jade.vercel.app tracks main.
- Verify: node --check, data assertions (4 tracks, exact module counts,
  152 unique IDs, flagship 8 scenes/3 quiz), DOM smoke, then REAL browser
  screenshot at wide + mobile. DOM-stub is not visual proof.
- Content: original plain sentences, jargon defined on first use, concrete
  numbers in examples, key idea + tip, 3 quiz questions, simple-words line,
  analogy, glossary. No template filler, no transcript text wall.

## De-vibe pass (2026-12-29i)
Ayush: "looks soo vibe coded". Strict system now in final CSS layer:
one type scale, two radii (8/12), hairlines over shadows, one primary
accent (#1d4ed8), gradients only constellation + logo, flat pastel tiles
(no gradient app-icon tiles), plain header/text nav, left-aligned catalog,
quiet border-darken hovers (no lift), plain product copy (no "layer by
layer" / badge / gamification cliches). Keep future work inside this system.

## Lesson-player alignment pass (2026-12-29j)
Ayush screenshot: outline modules out of order, giant mascot figures,
bubble/detail overlap, caption selection highlight, two rows of control
pills. Fixed: outline always track/module order + auto-scrolls in place;
focus art 112-144px, subtler faces, no SOURCE/NEXT badges; bubble/detail
share a fixed-height row under the ghost strip; caption text-only dark bar
(no Ready chip, no selection styling); ONE transport bar (restart/prev/
play/next/count/speed + Guided/CC switches + fullscreen; Listen/Pause/Stop
removed, Play drives narration); flat metric grid; hairline key-idea;
quiet lesson actions with download as text link. Agent Loop copy rewritten
plainer. Assets v=20261229j, not yet pushed at time of writing.

## Final polish + reference alignment (2026-12-29k)
Ayush reference screenshot targets applied (original Layers): outline module
cards (number tile/title/x-y complete/chevron), current track first then
others in order, current module expanded, soft current-row highlight, track
eyebrow+count; breadcrumb row MODULE chip + Learn > Track > Module with
level/duration chips right; spacious stage, diagram centered, legend
bottom-left, camera hint bottom-right; transport Previous | Scene x of y ·
name | pause circle, Guided mode, CC, speed, restart, fullscreen, Next
primary; right rail scene chip + Scene x/y, numbered objective chips,
completed strip, keyboard hints. Fixes: detail-card text never clips
(width/box-sizing/wrap), module titles never break mid-word, labelled packet
pill always visible at rest (phase 0.22 during start delay), ghost labels
legible (art ghosted, label contrast raised), hero right column spacing.
Assets v=20261229k.

## Reference video (Ayush, 29 Dec 2026)
Drive: https://drive.google.com/file/d/1D2VHrDgr_xZbkpN-kcYE0r2z-9_lmjmJ/view?usp=sharing
3:02 screen recording of reference lesson app (3 lessons). Studied end to end
29 Dec 2026; spec in "Animation type" above: living diagram, ghost-then-fill,
looping transforming packet, metric tweens, caption pill, calm ease-out.
Re-watch before major player/animation changes. Do not copy its content/assets.

## Production-grade stepper + landing (2026-12-29l)
Ayush: stepper repeated loop glyph + "Flow" x5 = bad; "usi tarah banao,
kyun AI slop ki tarah lag raha hai". Fixed: distinct original 1.8px stroke
glyph per scene kind (flag/bulb/route/hash/alert/shield/rocket/trophy/
sparkle/help/check/scale), short scene names derived from titles (max 2
words/~12 chars, unique per lesson, arrow titles name destination), number +
name two-line labels, progress-fill connecting line, hover tooltip = full
title. Generated lessons vary kinds (CONCEPT/FLOW/EXAMPLE/FLOW/SOLUTION).
Landing: #/ = landing for new visitors (hero + live diagram demo, stats,
4 tracks, 28 core, how-it-works, Five Layers, FAQ, CTA), dashboard once any
progress exists; #/welcome always landing, #/dashboard always dashboard.
Reference metrics: outline 280 / stage ~61% / explain 386, 16px gutters,
small source + larger target, V connector, legend/hint corners, ONE-row
transport (wrap only <1100px), white pause glyph on primary disc. Outline:
current track first in DOM, module title full-width with count below,
eyebrow single line. De-slop: quiz = compact A-D decision cards with
selected/correct/wrong + inline explanation + score header (no fold-away);
neutral tiles everywhere (no rainbow), key-idea hairline only, plain text
nav + quiet count pill (high-specificity), compact prev/next, single clean
footer. Assets v=20261229l, not pushed at time of writing.

## Full-pipeline stage (2026-12-29m)
Ayush: "Build exactly same like this" (reference MCP lesson). Stage is now
ONE row: all 6 pipeline nodes as isometric primitives (cube/slab/cylinder/
small person, three-tone faces, thin ink outline, pastel semantic fills,
small top-face glyph) on shallow zigzag connectors (solid done/active,
dashed upcoming), bold name + sublabel under each, packet pills on the
active segment, done nodes muted with "done" badge, upcoming grey ghosts,
"queued" badge on next hop, processing dots above target. Focus-pair giant
figures + ghost strip removed. Speech bubble floats above source, detail
card top-right. Hero diagram uses same primitives. Also: stepper seen =
distinct icon kept + small green check badge corner/ring (no uniform green
checks), quiz empty feedback bars hidden, landing hero columns balanced
with diagram foot row, progress chip labelled "Seen x/y". Assets v=20261229m.

## Final polish + side-by-side gaps (2026-12-29n)
White stage (hairline only, no grey panel/min-height), blocks ~1.3x with
richer saturated three-tone pastels (violet/peach/blue/green/pink/teal),
cylinders for data/API/memory nodes, pipeline raised (viewBox 348) so
stepper fits 1080p. Packet pills: cap 116px, staggered ±17px lanes,
fade/scale windows, min-separation guard fades younger pill (simulated
min pos gap 0.359 of path). Bubble sized to content with tail. Caption =
slim pill below diagram. Title compact (28px, one-line blurb). Metrics
plain, bars removed. Outline soft pastel number tiles + tighter rows.
Header subtle pill nav container. Right rail final scene: up-next card +
green-check takeaways; objectives only scenes 1-2. Ghost sublabels
contrast raised; done/queued badges white-backed, queued above the line.
Assets v=20261229n, not pushed at time of writing.
Sticky layout (29n): header opaque z-100; outline + right rail sticky
top:76px (header 60 + 16), own overflow-y auto, max-height
calc(100dvh - 92px); center column scrolls the page. Rail static
<=1100px, outline static <=760px.

## Navigation overhaul + Agent Loop proof (2026-12-29o)
Ayush: "navigation should be much better, this is bad" + Agent Loop first to
reference quality. Header: brand left, pill nav centered (Home/Tracks/
Lessons/Progress, active filled, aria-current), search+theme right, mobile
hamburger with full menu (Esc/resize/route close), sticky opaque. Breadcrumbs
clickable every level (Home>Tracks>Track>Module>Lesson) + back-to-track.
Outline: tracks collapsible <details> (current auto-open), modules collapsible
with progress bar + x/y, live search filters lessons/modules/tracks with count
and restores open state, ArrowUp/Down/Home/End keyboard nav, sticky kept.
Lesson nav: scene prev/next labelled as scenes, lesson prev/next separated
with track/module/minutes, up-next card, "?" shortcuts dialog, stepper +
deep links kept. Catalog/tracks: sticky filter bar (search/chips/level/count),
continue-learning prominent, track title links, track page continue/start CTA
+ other-tracks chips. Footer Learn/Tracks/Continue columns, helpful 404,
focus-visible + skip link kept.
Agent Loop = quality proof: 9 scenes Chatbot/Agent/Think/Act/Observe/Finish/
Runaway/Guards/Recap (original copy), per-lesson diagram spec in content.js
(nodes + per-scene visible/active/packet/bubble/detail/metrics/objectives),
progressive node reveal (2,3,3,4,5,6...), scene 1 ONLY small User + big green
LLM cube, deep V (dip 150), 'question' packet (morph at 0.62), metrics
Iteration/Tokens/Elapsed/Cost top-right, stepper names as above, right rail
SETUP/key idea/objectives with scene-number chips. Assets v=20261229o.

## Core rollout + stepper/transport (2026-12-29p)
Ayush approved rolling Agent Loop proof pattern to remaining 27 core lessons.
All 28 core now have per-lesson diagram spec (nodes 6, progressive reveal
scene1=2, per-scene active/packet/bubble/detail/metrics, objectives with
scene chips, stepper real names); specs appended in content.js via
Object.assign blocks. Stepper glyphs by scene NAME first (Chatbot=message,
Agent=sparkle, Think=bulb, Act=bolt, Observe=eye, Finish=check,
Runaway=alert, Guards=shield, Recap=trophy + keyword map), seen = subtle
8px dot + neutral ring (no big green badge). Transport ghost icon buttons,
? button removed (keyboard ? still opens), compact speed, Previous/Next
labels. Caption merges short sentences (>=55 chars). Outline tiles neutral.
Stage tighter (spec viewBox 318, nodes raised), packet endpoints clear of
blocks. End-to-end: scroll-padding-top 76px (no header clip), objectives
single chip (counter ::before removed), quiz compact max-width 860,
lesson-nav compact, current track/module forced expanded. Assets v=20261229p.

## Urgent fixes (2026-12-29q)
1) #/lessons full-page crash root cause: topicChips() sorted tracks by
   `current.trackId`, but `current` only exists as outlineHTML's parameter —
   ReferenceError in catalog scope, caught by route error boundary. Fixed to
   sort by activeTrackId. (Also broke #/tracks, same chips.)
2) Play/pause invisible: v=p ghost transport layer
   (.controls.transport .ctrl-btn{background:none}) had equal specificity to
   .pause-circle and came later, wiping the primary disc; white glyph on
   transparent. Fixed with higher-specificity .ctrl-btn.pause-circle rule.
3) Packet pills stacking at V dip: separation guard measured path fraction
   (half-period pills never <30%, so it never fired) while 116px labels
   overlap in pixels on short segments. Guard now pixel-based
   (dx<124 && dy<40 fades younger + its trail), lanes widened ±17 -> ±24.
Assets v=20261229q, not pushed at time of writing.

## Symmetry + sticky (2026-12-29r)
Ayush: "build the symmetry in every page" + "sath mai sab scroll hua jaa
raha hai". One shell grid: --shell 1240 / --shell-wide 1860 (lesson),
--pad 24 (16 mobile), --gap 16 all grids, --section 56 rhythm; header
padding-inline aligns brand/actions with content edges at wide widths;
footer inner = shell minus pads; equal card heights; buttons 42/36/48.
Sticky hardening: ancestors (#app/.wrap/.player-shell) overflow visible,
no transform/filter/content-visibility; header sticky z100; outline+rail
sticky top header+16 own scroll (rail >1100, outline >760); catalog
filter-bar sticky under header. Assets v=20261229r.

## Symmetry finish + explain rail (2026-12-29s)
Footer edges match page shell: 1240 normal, wide (1860) on lesson route via
body.route-lesson (header aligns wide there too); footer = brand column +
3 equal nav columns flush to right edge. Sticky outline/rail show from top:
rail scrollTop reset on scene + tab change, outline scroll rect-based (no
mid-row clip), scroll-padding/gutter on panels. Landing hero equal columns,
preview SVG flex-fills its column (no empty below). Explain rail reference
proportions (original copy): segmented tabs container (surface2, active
white pill), SETUP peach chip + Scene x/y right (+ copy icon), 1.32rem title,
prose with bold node names (first use) + code chips for identifiers
(snake_case, tools/list) over glossary tooltips, KEY IDEA soft lavender card
with violet icon chip + left accent (tip = green), objectives light-blue
number chips, Previous ghost / Next scene primary, progress bar +
"m:ss of m:ss studied · x of y scenes seen", keyboard hints centered.
Rail radius 16, pane padding 18/22. Assets v=20261229s, not pushed at writing.

## Grid finish + footer removed (2026-12-29t)
Ayush: footer not needed — removed entirely from DOM on all pages; nav in
header/mobile menu only; #app owns bottom spacing (72px/48px mobile).
Sticky outline/rail now fixed height calc(100dvh - header - 32px) with
internal overflow-y auto (max-height alone clipped panel tops). Route
change scrolls to top instantly; scene-only deep-link/back within same
lesson keeps place. Landing hero preview distributed over column height
(caption pinned via margin-top:auto, no empty below). Assets v=20261229t.

## Exact grid + app shell + quiz panel (2026-12-29u)
Ayush: exact design layout grids; quiz click par open ho; beech wala hi
scroll hona chahiye; lesson nav cards huge/empty, quiz inline bad.
Measured proportions: grid 272 / minmax(0,1fr) / 364 gap20 padding 0 16 16;
header 70; lesson content height calc(100dvh-100px); title block 70;
stage card r18 (flex stage + stepper 94 + transport 62, hairline dividers);
metric cards 86x52 r10 gap8; outline r18 pad14, module cards r14 gap8,
chips 26 r8, lesson rows 32 r10; rail r18 pad16, tabs 48 r14; type title27
rail21 stage16 body14.5/1.55 captions11; colors bg #EDF1F5 cards white
stage #F7F9FB border #DFE6EE ink #16222F muted #68778A primary #2456E6.
Stepper nodes 32 (active 36 filled blue, white glyph, ring), 1px connector,
labels '1 Scenario' 11px, even pitch inset 64. Transport: Previous ghost,
'Scene 1 of 7 · Scenario', right cluster 40px blue pause circle, Guided mode
toggle pill, mute icon (working), CC blue, Voice pill (cycles voices), 1x,
restart, fullscreen, Next primary gradient blue.
App shell lesson desktop (>1100): page no scroll; header/outline/rail fixed
height internal scroll; ONLY center column scrolls. Quiz NOT inline: hidden
until Quiz button (transport left) opens panel in center; Back to lesson /
Lesson toggle returns. Lesson prev/next compact 72px cards inside center
column only. No footer. Responsive collapse 1100/760 (page scroll returns).
Assets v=20261229u, not pushed at writing.

## Catalog modules exact layout (2026-12-29v)
Measured proportions, original content, no footer: container max 1285
centered (24px pad), header 70; hero card r20 pad30 H1 36 buttons 48;
stats 5 equal gap15 r18 pad18 icon36 value28; banner r20; dashboard
11fr/9fr gap18 r18; search 635x56 centered r16; chips 38 pill gap10
active navy #14213D; track header eyebrow + H2 28; module grid 4col
gap16, card min-height360 r18 pad20 icon40 count pill, eyebrow, title20,
desc 2-line, lesson rows 40 pitch status20 title13.5 meta right,
4 rows + show all; topic/track cards min-height216 r18; responsive
module grid 3/2/1 (1100/860/560). Lesson title left-aligned under
breadcrumb with chips right; Previous scene text contrast raised.
Assets v=20261229v, not pushed at writing.

## 14 tracks + core section removed (2026-12-29v)
Ayush: build all tracks, skip Azure Cloud. Curriculum now 14 tracks /
419 lessons: existing Advanced AI 10/70, AI Agents 8/24, AIOps 6/20,
System Design 9/38 + Programming .NET/Java/Python 7/35, DevOps 8/23,
DSA 10/35, Project Management 5/17, SDLC & ADLC 4/15, Networking/APIs/
Architecture 9/38, Cybersecurity 6/23, Data Engineering 13/48,
Marketing 6/26, Story Concepts 7/7. Original module/lesson names and
descriptions; new lessons use generated scenes, 28 core stay
hand-authored with star badges in catalog/outline. Counts dynamic
(LESSONS/TRACKS length) in UI; meta/sitemap updated (439 URLs).
'Start here: 28 core lessons' section removed entirely (confusing);
home = dashboard hero/stats/banner/split, then search, topic cards for
all 14 tracks, modules (short track tabs), Five Layers, popular, how.
Landing likewise hero/stats/topic cards/how/Five Layers/FAQ/CTA.

## Stage fill + colour system (2026-12-29w)
Ayush screenshot: stage huge empty grey, blocks small in middle, wasted
space; design feeka, no colour coding. Root cause: 1000x318 viewBox
(aspect 3.14) letterboxed inside ~1.8-aspect canvas, 2-node scenes at
x300/700 only. Fix: viewBox 1000x540 both renderers, SVG fills canvas
100%x100%, nodes x85..915 (83% span; 2-node 185/815), y stagger
205/268, blocks target 1.62/source 1.54/others 1.34 (2-node 2.18/1.98),
dynamic label Y, deeper V dip, bigger packet pill/bubble/detail.
Caption pill absolute inside stage bottom-center, legend bottom-left +
hint bottom-right inside canvas (footer moved into canvas DOM).
Stage card height 100% of shell so stepper 94 + transport 62 stay
visible without scroll. Colour: 14 tracks each distinct pastel tile
(lavender/green/sky/peach/pink/mint/lilac/tan/blue/teal/amber/rose/
cyan/violet) + accent top border + track-colour progress bar; module
cards track-accent border/eyebrow, module+outline tiles pastel rotating;
NEW violet gradient; level chips green/peach/pink; module chip lavender;
topic chip dots; scene eyebrow tan pill; stepper seen green tint,
active blue gradient, progress line blue->violet; key-idea lavender.
Assets v=20261229w, not pushed at writing.

## Production polish (2026-12-29x)
Lesson H1 32px/800 left (head 88px desktop shell). Catalog lesson rows:
title wraps 2-line clamp, scene meta below title (mod-row-main), no
single-line ellipsis. Module cards min-height auto, grid-auto-rows 1fr
equal rows, view-all pinned bottom. Milestone tight (pad 20/24, ring
72px). Search/filters/chips/showing-line left-aligned on page-title axis
(no longer centered). Theme toggle icon clipped root cause: later
display:block rules re-showed both sun+moon, stacking two svgs in the
22px knob; now exactly one icon per theme, knob overflow hidden.
Per-track pastel tint: track/module cards 5-6% track-colour wash,
module tile uses track tile (not rotating). Assets v=20261229x.

## Landing production startup redesign (2026-12-29y)
Ayush: study reference end to end, landing production-grade modern startup,
NOT AI slop (his "It should Look like AI SLOP" read as NOT slop per history).
Landing (#/welcome + new visitor #/): split hero 585 text / 640x445 visual
card r24 with live lesson preview (heroDiagram in stage panel, preview head
lesson title + scene chip, caption, pastel foot chips), H1 54/1.05 original
copy with one accent word, sub 17, buttons 52 r14, free-forever badge +
check proof row, stats strip (one card r20, hairline dividers), 14 track
cards 4-col, how-it-works 4 cards, Five Layers, FAQ, CTA dark navy band
#101E3C r24 with white button. Container 1285, radii 20/18/14/12, pastel
chips, no gradient overload / fake logos / testimonials. Scoped .landing
CSS final layer; dashboard/catalog untouched. Assets v=20261229y.
Fixes same version: lesson H1 root cause fixed 88px head + justify
flex-end clipped 32px title under player shell (only breadcrumb read
live) — head auto-height min96, H1 block 32px below breadcrumb.
NEW badge inline-flex nowrap. Dash stat label/sub contrast raised.
Skip-link fully off-canvas until keyboard focus; #app focus outline none
(stray blue line top removed).

## Stage picturing fix (2026-12-29z)
Ayush screenshot (generated capstone scene 2): blocks clipped left edge,
huge empty right with ghost V connectors, giant blank orange packet pill,
faint detail card, buttons too big. Root causes: generated renderer drew
all 6 nodes at 1.34-1.62 scale on 85..915 (end blocks clip, upcoming
ghosts + dashed Vs fill the right), packet label faded to opacity 0 on
morph (blank pill), detail card entrance animation + low-contrast rows.
Fix: generated lessons progressive-reveal like core — only introduced
nodes (active+2), count-aware spread (2:[200,800] ... 6:[105..895]) and
scale (1.9 down to 1.06, target +0.12), done/active edges only, no
ghosts/queued badge; spec renderer same spread/scale caps so core end
blocks never clip. Packet pill capped 124x30, label instant-swap always
opacity 1 (no fade). Detail card opaque white, ink rows 13px/650, no
entrance animation. Transport compact 36px throughout (pause/primary/
icon/toggle/voice/speed). Stepper names: fixed map (Why this/Failure/
Guards/Production/Recap), trailing stopwords stripped, labels wrap
2 lines instead of truncating. Assets v=20261229z, not pushed at writing.

## Block balance + Studio/Admin modules 5+7 (2026-12-30a)
Ayush screenshot: 2-node blocks TOO big, detail clipped at stage top, H1 +
stage head missing. Fix: scale map 2:1.35/3:1.24/4:1.14/5:1.04/6:0.96
(target +0.08, spec scales capped base+0.12 so Agent Loop LLM 1.47 not
1.7), nodes y 258 (2-node) / 232-288, processing badge -154 -> -92.
CSS final layer: lesson-head auto height, H1 28px block, stage-head
min-height 64 flex none, stage card height/max-height 100% desktop,
detail/bubble top 18 max-height inside canvas.
Module 5 AI Content Studio (#/studio): topic/track/level/minutes ->
local template engine draft (outline objectives, 8 scenes, narration =
scene text, 3 quiz, key idea/tip/simple/analogy/glossary), player-style
preview (diagramSVG + caption + scene list + quiz), edit title/blurb/
key idea, save draft, export JSON download.
Module 7 Admin CMS (#/admin): list custom lessons, create blank /
edit / preview / validate (clear error list) / publish / unpublish /
delete / export / import JSON; scene + quiz structured editors
add/remove. Records in localStorage layers-custom-lessons-v1;
published merge into track/module at load (mergeCustomLessons before
LESSONS build) AND live on publish (publishRecord), so catalog,
search, track pages, outline and player include them; custom scenes/
quiz/objectives/simple/takeaways via customContent adapters in
lessonSteps/lessonQuiz/simpleFor/lessonTakeaways/rail objectives;
diagram via chosen archetype. Nav Studio/Admin (main + mobile).
Assets v=20261230a, not pushed at writing.

## Studio quality + caption/ghost fixes (2026-12-30b)
Live verify of 30a: Studio generated an agent diagram + "Where is order
8412?" bubble for a vector-search topic, objective read "Why how vector
search ranking works matters", unsaved draft lost on reload; Admin empty
panel tall, editor one long unsectioned form; lesson caption overlapped
node subtitle/flow, stage washed-out ghost fade-in on first paint.
Fix: archetypeForTopic() keyword match beats track (vector/embedding/
retrieval/rerank -> rag, injection/guardrail -> security, MCP, LLM,
prompt, observability, training, pipeline, deploy, agent, sysdesign,
azure, system; fallback track), topicSubject() strips How/What/Why/
Understanding framing + gerund for how-to, matter/matters verb agrees,
topic-aware speech bubble stored on the record (customContent.bubble)
and used by the player, Studio result shows "Diagram: rag (matched
from the topic)". Studio autosave layers-studio-autosave-v1 (form +
draft, on generate/input/edit, restored on reload, Clear autosave
button); Admin editor autosave layers-admin-autosave-v1 (restored for
same lesson or blank draft, cleared on save/publish). Admin sticky
section nav (Basics/Key ideas/Scenes/Quiz/Publish & import) via
buttons + scrollIntoView — never href="#..." (hash = route, would
404); sections scroll-margin-top 140; empty panel compact cms-empty.
Lesson caption: stage-viewport inset bottom 108px reserves a caption
zone below the diagram so the pill never covers node subtitles or
the V flow; caption bottom 42, footer bottom 12. No ghost fade-in:
pipe-node/metric-card/pipe-bubble/scene-title/caption-bar animation
none, full opacity first paint (done/upcoming muting stays; packet
motion is the show). Assets v=20261230b, not pushed at writing.

## Copy finish, no-ai-slop rules (2026-12-30c)
Ayush supplied petergyang/no-ai-slop (MIT) for a perfect finish. Rules applied
in paraphrase, not copied text: lead with the point; active voice; concrete
numbers and named parts; short plain sentences. Remove binary contrasts
("not X, it's Y" / "not just"), throat-clearing, faux-insight ("the real X",
"quality is won or lost"), colon reveals, dramatic fragments, puffery
(pivotal/testament/honest as a virtue word), weasel attribution, synonym
cycling, fake-profound endings, and generic phrases (layer by layer, curious
to confident, unlock, seamless, elevate, delve, landscape). Technical
contrasts with named mechanisms stay. Catalog template blurbs rewritten with
correct title casing; landing/dashboard/catalog/lesson UI, Studio/Admin
templates, archetype narration, track/module descriptions, lesson titles,
FAQ, meta/manifest and a core-lesson sample audited. Free-forever stays as a
product fact, stated once per surface, not repeated as filler.
Assets v=20261230c, not pushed at writing.

## Font/icon system + landing proportions (2026-12-30d)
Ayush lesson screenshot: outline titles wrapped/clipped, stepper bolt
repeated (tool scenes), transport clipped at viewport bottom, rail text
clipped right, metric label wrapped (BAD CALLS), caption oversized,
fonts inconsistent. Fix: one type scale (11/12.5/14.5/17/20/28, lesson
H1 28, landing display 64) and one icon system (16/18/20px, 2px stroke;
restart/fullscreen/copy/chevron/mic are SVG, no text glyphs). Outline
rows are grid 20/minmax(0,1fr)/auto: title 2-line clamp, badges on their
own row, minutes right nowrap. Stepper glyphs de-duplicated per lesson
(sceneGlyphs: semantic name glyph first, later duplicates take next
unused pool glyph; tool-calling=plug, weather=cloud, choosing=sliders,
bad calls=alert, validate=shield, recap=trophy). Stepper proportions:
nodes 44 pastel-filled when seen (+green check dot), active 52 blue with
white glyph, check badge and progress-arc ring (conic mask, --seg-p),
connector blue filled to active / grey after, labels 13px number+name
below, dashed divider. Transport 64 dashed divider: Previous outline
left, Scene x of y · name, Quiz, pause circle 48 center, Guided pill,
divider, volume, CC, Voice pill, 1x, restart, fullscreen, Next primary
right; scene-count/voice label hide <1500, Previous icon-only <1280.
Shell: app padding 10/12, wrap 100dvh-92, stage height/max-height 100%
min-height 0 so transport is always fully visible desktop. Rail padding
16 + pane 16/4, overflow-x hidden, text wraps inside. Metrics min 92px,
labels nowrap ellipsis. Caption 13px max-width 720.
Landing proportions (original copy/branding, no sign-in/Pro): H1 64px
two lines with accent word, sub 17, buttons 52, stat cards row
(108 modules / 419 lessons / animated scenes total / completed by you)
with pastel icon tiles, right diagram card 500px with large isometric
nodes spread (heroDiagram viewBox 680x392, nodes x112/340/568 scale
1.18), generous whitespace (hero pad 72, sections 80), centered search
pill 640x58 below stats (Enter -> catalog search). Assets v=20261230d,
not pushed at writing.
Compact header/title (same v=20261230d): header 56px, nav pill 40px
(links 32), breadcrumb + H1 24px + meta pills in one grid row, lesson
head 64px (<=72), shell heights recomputed for 56px header
(app 100dvh-56, wrap 100dvh-78) so the stage gains the space.
Right rail (same v=20261230d): segmented tabs 48, tan eyebrow pill +
Scene x/y right, heading 24, body 15/1.65 with bold highlighted terms,
KEY IDEA lavender / TIP green card with check icon (two-icon toggle),
what-changed list + objective number chips, dashed divider above
Previous/Next scene buttons (44), progress + studied line, keyboard
hints centered, overflow-x hidden / no right clip.

## Outline compact rows (2026-12-30e)
Ayush screenshot: outline module cards too tall/empty, borders
over-defined ("blocks are soo defining"). Root cause: title 2-line +
count line + progress bar stacked inside bordered r14 cards.
Fix: module row one line 52px — number chip + title (ellipsis) +
count (0/8) + chevron right; progress bar removed from outline;
border subtle (border-soft, r10, margin 6, transparent bg).
Lesson rows 36px one line, badges inline, minutes right.
Chevron is SVG icon (was text glyph). Assets v=20261230e.

## Stepper/transport clipping fix (2026-12-30f)
Live fail: active stepper disc clipped top, transport right controls
clipped, play disc overflowed bar, meta clock icon oversized.
Fix: stepper padding-top 22 (min-height 118, overflow visible),
active disc 48 (ring inset -6, seen discs margin-top 2 to centre),
connector top 44.5; transport flex-wrap + shrink (spacer min 0,
buttons min-width 0), play 44 fits 64 bar, labels hide earlier
(scene-count <1700, voice <1550, Guided/Previous text <1450);
meta chip icons 14px. Assets v=20261230f.

## Stage plane + recap cheat sheet (2026-12-30g)
Reference screenshot proportions, original content: dashed isometric plane
(pale blue fill, dashed blue edge, module label at top vertex) under nodes in
both spec and generated renderers, drawn first so packets/labels stay above.
Final/recap scene: cheat-sheet card top-left replaces detail card, rows
What/Key idea/Check/Remember from lesson blurb + takeaways + simple line,
tan header. Metric cards top-right, caption pill bottom-center, legend
bottom-left + hint bottom-right unchanged. Assets v=20261230g.

Font scale one step down (2026-12-30h): body 14, rail body 14 / heading 20,
lesson H1 22, stage title 15, caption 12.5, nav 13.5, outline 13,
landing H1 54 (42/34 responsive). Assets v=20261230h.

## Cheat-sheet occlusion + minimalist outline (2026-12-30i)
Recap cheat sheet hid User/LLM nodes. Fix: card narrower
(min(272px,30%)), diagram shifted right/down + scaled on recap
(.recap-pipeline svg translate(7.5%,6%) scale(.9); mobile 4%/9%/.86),
speech bubble hidden on recap in both renderers. Outline minimalist:
search pill (42px, surface2, focus ring), track eyebrow + count,
module card pastel number tile + wrapping title + count + chevron
(min-height 56, pad 12/14, r14), lesson rows check circle + full
title wrapping up to 3 lines + minutes right (pad 10/12), active
pale blue #e3ecfd, generous outline padding 18, Core/NEW/track/module
badges removed from outline. Assets v=20261230i.

## Recap shift stronger (2026-12-30j)
Cheat sheet still hid User at 7.5%/.9. Now card 240px
(min(240px,28%)), recap diagram translate(16%,5%) scale(.82) with
transform-origin 18% 50% — leftmost node clears the card, rightmost
stays on stage (geometry-checked at 1165px stage). Mobile
translate(12%,10%) scale(.8), card min(240px,58%). Assets v=20261230j.

## Reference match + compact fonts (2026-12-30k)
Ayush side-by-side vs reference: lesson title centred -> left under
breadcrumb (head two rows, pills right, H1 20); diagram small -> node
base scales x1.2 (2:1.62 ... 6:1.15) with spread pulled inward so end
blocks stay on stage; cheat-sheet rows shortened to first sentence /
~96 chars, card 232px; stepper active 52 -> 44 (seen 40); transport
Next flex-none + margin-left auto, Quiz/mute hide earlier so Next never
clips; caption 12px; outline column 272px, gap 16. Compact fonts:
body/rail 13.5, rail heading 18, title 20, caption 12, outline 12.5,
nav 13, spacing tightened. Assets v=20261230k, not pushed at writing.

## Stepper clip root fix (2026-12-30l)
Active stepper icon clipped top: old .segment overflow:hidden + v=k
padding-top 14. Fix final layer: .segments/.segment overflow visible,
padding-top 28, active disc same 40px as others (blue fill), progress
ring inset 2px inside disc, connector top 47. Mobile 36px all.
Assets v=20261230l, not pushed at writing.

## Landing ChaiCode Labs-style dark (2026-12-30m)
Ayush: build landing like labs.chaicode.com. Style/proportions reference
only, original Layers copy/branding/diagram. Landing only dark via
body.route-landing (route() sets it for #/welcome + new-visitor #/;
dashboard and all other pages unchanged): charcoal #121210, cream text,
container 1310, hero 2-col, badge, H1 84 three lines with italic serif
accent word (Georgia, orange), sub 20, orange pill CTA + cream outline,
right tilted stacked diagram cards (pastel back cards, cream preview
card with live heroDiagram), stats bar 3 cells (modules/lessons/scenes)
with pastel icon tiles, pastel pillar cards (how it works), pastel track
cards (3-col, 6-colour cycle, dark ink), five layers dark panels, FAQ
hairlines, cream CTA panel with orange pill. Header dark on landing.
Free forever / no sign-up copy kept. Assets v=20261230m, not pushed at
writing.

## Dark dashboard + stepper clean glyph (2026-12-30n)
Ayush: build this type of product (ChaiCode Labs dashboard screenshot) —
user comes and learns everything with visuals; stepper active icon
garbled white blob, green dots too big. Dashboard dark like landing
(body.route-dashboard for #/dashboard + returning-visitor #/; landing
unchanged): greeting with editable name in orange, spiral-ring month
calendar (today orange disc, practised-day dots from local activity,
prev/next/Today), Coming up (real next + in-progress lessons), orange
daily-practice card (next unfinished core lesson + core count),
This week card (streak pill, Minutes/Chapters/Checks tabs, 7 bars,
Chapters/Checks/Bookmarks footer — all from local activity/quiz/
bookmarks; quiz completion now logs a 0-minute "check" activity so
Checks bars are real going forward), Continue learning cards
(progress from seen scenes). Below sections (search/tracks pastel/
modules/five/popular/how) restyled dark to match. Original copy.
Stepper: active disc has NO conic ring/arc/check badge (that stack
garbled the glyph) — clean white glyph on blue; seen = 14px green
check badge at corner, glyph kept; transport tidy one row.
Assets v=20261230n, not pushed at writing.

## Light by default, whole site (2026-12-30p)
Ayush screenshot of dark dashboard: "Make this lighter version not dark,
this whole page should be in lighter by default." Landing + dashboard are
now the cream/light version of the Chai style by default (bg #faf3e6,
warm-white panels, ink text, orange accents, pastel cards, CTA = one dark
ink anchor panel); charcoal version applies only when theme toggle = dark.
Mechanism: light layer redefines --chai-* variables under
html:not([data-theme="dark"]) for route-landing/route-dashboard + overrides
hardcoded dark surfaces (header, mobile nav, calendar, week bars).
Theme storage bumped layers-theme-v3 so stored dark from testing is
ignored once; light remains default everywhere. Also fixed: dashboard
search double-outline/icon clip (home-search flex pill, icon static flex
item, input bare) and Coming up / Continue titles wrap (no ellipsis).
Assets v=20261230p, not pushed at writing.

## Cream light system, all tabs (2026-12-30q)
Ayush, with light dashboard screenshot: "Use same for all the tabs —
Tracks, Lessons, Progress, Studio and Admin." The cream/orange system
is now the whole-site light default (lesson included): cream page
#faf3e6, warm-white cards #fffdf8, ink text, orange primary/active nav/
chips/stepper/transport, warm hairlines, pastel track colour coding
kept; dark only via theme toggle (all rules scoped
html:not([data-theme="dark"])). Also fixed the black pills in his
screenshot: the 30p light layer redefines --chai-cream to ink, so the
orange challenge card's badge (cream bg, ink text) and button (ink bg,
cream text) rendered ink-on-ink; both now pin explicit colours
(#fff8ec/#211d16) in both themes, as does the landing NEW badge.
Assets v=20261230q, not pushed at writing.

## Landing modern + optimized (2026-12-30r)
Ayush: build the landing page more optimized and more modern, currently
not good as expected. Cream/light orange Chai proportions kept (dark only
via toggle through --chai-* vars). Hero: H1 clamp to 92px, topic chips
linking real lessons under the proof row. Preview is now a lesson window:
window dots, floating Tokens/Cost metric chips on the live diagram, scene
stepper (Chatbot/Agent/Think/Act/Observe/Finish), transport bar with play
disc + progress. Stats 4 cells (lessons/tracks/scenes/hours). Search pill
centered with popular-tag links. Tracks preview = 6 pastel cards + dashed
"+8 more tracks" tile (all 14 made the page very long). Five Layers as 5
columns on desktop, FAQ two columns with +/x markers, section H2 44px,
eyebrow pills, CTA radius 32 with orange ring, staggered hero entrance
(reduced-motion safe). Mobile: stepper labels hide, stats stack, five
layers single column, CTAs full width. Assets v=20261230r, not pushed at
writing.

## Mobile declutter (2026-12-30s)
Ayush iPhone screenshots: "Looks clutter". Root causes: 30d header layer
re-set .main-nav{display:flex} unconditionally, overriding the <=860px
hide — nav pill wrapped to a second header row, Studio/Admin cut off;
lesson-head grid squeezed title beside meta pills; metrics 2x2 huge;
stage fixed min-height + absolute caption/legend (diagram clipped right,
caption over legend); stepper 36px discs at 48px inset overlapped with
labels hidden; transport wrapped 3 rows; DOM order centre(prev/next
inside) > outline > rail put Explain last. Mobile <=760 now: nav pill
hidden (hamburger only), breadcrumb one truncated line, title full
width with meta pills below, metrics 4 compact in one row, stage
viewport aspect-fit (1000/600) so the whole diagram shows with caption
and legend in flow below it, stepper 29px discs fitting width with
number + tiny name labels, transport exactly 2 rows (prev/play/guided/
CC/Next, then Quiz/scene-count/voice/speed/restart/fullscreen — Quiz
visible again on mobile), order title > stage/stepper/transport >
actions > Explain > outline collapsed behind a "Course outline"
<details> summary (JS wraps it <=760 only) > prev/next once, via
display:contents on .player-center. Landing compact: H1 40/36, lede
15.5, CTAs full-width 50px pills. Assets v=20261230s, not pushed at
writing.

## Mobile diagram fit (2026-12-30t)
Verify fail: scene 1 Model offscreen right + breadcrumb clipped on phone.
Root cause: old @media (max-width:820px) .stage-pipeline{min-width:660px}
never reset by 30s mobile layer (width:100% only) — diagram rendered
660px wide in ~340px viewport, overflow hidden, target node x810/1000
offscreen. Camera initial state was identity; pure CSS min-width bug.
Fix <=760: stage-viewport/#stage-diagram/.stage-pipeline/.pipeline-svg
width+max-width 100%, min-width 0, so viewBox 1000x540 meet fits whole
diagram (scene1 nodes x190/810, block edge ~909 < 1000). Breadcrumb:
crumb-row width/max-width 100%, MODULE chip hidden on phones, breadcrumb
block nowrap overflow hidden text-overflow ellipsis 11px; generic
.breadcrumb same truncation. Assets v=20261230t, not pushed at writing.

## Lesson head tablet fix (2026-12-30u)
At ~840px breadcrumb overlapped Core badge: head grid crumb row was
content-sized (justify-self:start) and overflowed its track into the
pills column. Head stacks <=900 (breadcrumb ellipsis / title / meta
rows, like mobile). Detail/speech callouts compact <=900 (detail
min(196px,38%) max-height 46%, bubble min(176px,42%)) so they stop
covering the Model node top; diagram fit rules extended <=900 (old
min-width:660px clipped 761-820). Assets v=20261230u, not pushed.

## Mobile glow + detail card (2026-12-30v)
Verify at 540px: orange/dark shape behind lesson title left edge +
"ONE JOB" detail covering Model node. Root causes: body glow
radial-gradients have explicit layer sizes but background-repeat
defaulted to repeat, tiling glow blobs down the page behind the
title; .pipe-detail absolute top-right sits over the target node on
narrow stages. Fix: background-repeat:no-repeat on all body glow
layers (light + landing/dashboard), phone glow smaller/fainter and
shifted right/down so title left stays clean; <=760 detail card
(incl. cheat sheet) flows below the diagram full-width (pipeline
flex column, svg aspect-ratio 1000/540, detail static grid strip),
caption/legend follow below. Assets v=20261230v, not pushed.

## Refined palette (2026-12-30w)
Ayush: colour palette not good — cream + harsh orange too yellow.
Final CSS layer redefines the light system everywhere (landing,
dashboard, tracks, lessons, progress, studio, admin, lesson):
warm off-white #f7f6f2, ink #17202a, white cards, warm hairlines
#e0dccf/#eae7dc, deep teal-blue primary #0e5a6d (nav active, CTAs,
chips, stepper, transport, eyebrows, progress), soft amber accent
sparingly (brand dot, packet #d97706, daily-practice card soft amber
gradient, streak/practised dots, CTA ring, proof checks). Pastel
track/pillar/stat colours muted; tiles muted gradients. Chai vars
remapped (--chai-orange -> teal in light) so landing/dashboard
follow. Dark toggle keeps charcoal, orange softened to amber
#e0a458. Contrast computed: ink/bg 15.2, muted 5.9, faint 4.9,
white/primary 7.8, amber-ink/tint 4.8. Theme-color/manifest
#f7f6f2. Assets v=20261230w, not pushed.

## Light background root fix (2026-12-30x)
Live light mode showed black page background behind off-white cards.
Root: html had no background/color-scheme, only body gradient
shorthand, canvas fell to browser default. Final CSS layer forces
html + body + route-landing/dashboard/lesson background-color
#f7f6f2, ink #17202a, color-scheme:light in light mode; dark
toggle html #121210 color-scheme:dark. Assets v=20261230x.
