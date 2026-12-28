# Layers

**See how AI systems really work, layer by layer.**

Layers is a free visual learning app: animated diagrams show requests, tool
calls and tokens moving between components while each step is explained (and
optionally narrated aloud). It covers LLMs, prompt & context engineering, AI
agents, MCP & tools, memory & RAG, agentic patterns, advanced AI engineering,
Azure AI services, Azure cloud core, AIOps, MLOps, AI security & governance,
DevOps & delivery, system design for AI, and data engineering.

## Features

- 15 tracks / 183 lessons organised as track → modules → lessons
- Animated SVG lesson player: packet travels the active step's path, active
  components highlight, play/pause auto-advance, speed control, step dots and
  a clickable transcript
- Narration via the browser's built-in `speechSynthesis` (graceful fallback
  to the transcript where unavailable)
- 3-question quiz per lesson with instant feedback and scoring
- Full-text search with track/level filters and sorting
- Progress, bookmarks, theme and last lesson persisted in `localStorage`
- Dark/light themes, responsive layout, keyboard shortcuts
  (`/` search, `Space` play/pause, `←`/`→` steps), reduced-motion support

## Tech

Dependency-free static SPA — no build step, no CDNs, no external fonts or
images. Hash routing, so it works from `file://` and any static host.

| File         | Purpose                                              |
|--------------|------------------------------------------------------|
| `index.html` | App shell, header, footer                            |
| `styles.css` | Design system (dark-first, light theme)              |
| `data.js`    | Curriculum: tracks → modules → lessons               |
| `app.js`     | Router, views, diagram archetypes, player, quizzes   |
| `vercel.json`| Static hosting config (clean URLs, cache headers)    |

Lesson steps, takeaways and quizzes are generated in `app.js` from each
lesson's metadata plus one of 12 diagram archetypes (agent loop, RAG, MCP,
Azure request path, training pipeline, security guardrails, and more), so
adding a lesson is a one-line entry in `data.js`.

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
