# Layers × Motion Canvas

Render any Layers lesson as an explanatory video with
[Motion Canvas](https://motioncanvas.io) (MIT) — generator-based animation
with a visual editor and timeline scrubbing.

## Input

The exact JSON the Layers player downloads via **"Download video script
(JSON)"**: `{title, track, module, level, minutes, nodes[], scenes[],
nextLesson}`. A sample lives at `src/sample-lesson.json`; replace it with a
downloaded lesson (same filename) or change the import in
`src/scenes/lesson.tsx`.

## Run

```bash
cd motion-canvas
npm install
npm start        # opens the Motion Canvas editor (Vite dev server)
```

In the editor: scrub the timeline, tweak timing in `src/scenes/lesson.tsx`,
then use the editor's **Render** panel to export frames/video
(1920×1080 by default; change in project settings).

## Motion Canvas vs Remotion (both in this repo)

| | Motion Canvas (`motion-canvas/`) | Remotion (`remotion/`) |
|---|---|---|
| Style | Generator functions, editor-first | React components, code-first |
| Best for | Hand-tuned, one-off lesson videos where you scrub and polish timing visually | Batch-rendering many lessons from JSON props with one CLI command, incl. vertical Shorts |
| Output | Editor render panel | `npx remotion render … --props=lesson.json` |

Rule of thumb: polish a flagship lesson in Motion Canvas; render the whole
catalog with Remotion.

## Notes

- Pinned: `@motion-canvas/core` / `2d` / `ui` / `vite-plugin` 3.17.2.
- This package is excluded from the Vercel static deploy (`.vercelignore`).
- Not compile-verified in the authoring environment (no `npm install` run
  there) — first `npm install && npm start` is the real check.
