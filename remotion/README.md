# Layers — Remotion video package

Render any Layers lesson to MP4 with [Remotion](https://www.remotion.dev).
This is a sibling package: it is excluded from the static Vercel deploy via
`../.vercelignore` and adds no build step to the website.

## Compositions

| Composition | Size | Use |
|---|---|---|
| `LessonVideo` | 1920×1080, 30fps | YouTube / embeds |
| `LessonShort` | 1080×1920, 30fps | Shorts / Reels (bigger captions) |

Each video is: title card (3s) → one `<Sequence>` per scene (5s each,
animated diagram nodes, packet travel, burned-in caption pill with word
highlight) → end card with the Layers wordmark and next lesson (3s).
Duration is derived from the scene count in `calculateMetadata`.
All animation is deterministic (`useCurrentFrame` + `interpolate`/`spring`).

## Setup

```bash
cd remotion
npm install
```

## Preview

```bash
npx remotion studio src/index.ts
```

## Render

With the bundled sample lesson:

```bash
npx remotion render src/index.ts LessonVideo out/lesson.mp4
npx remotion render src/index.ts LessonShort out/lesson-short.mp4
```

With any real lesson: open it in the Layers web player, click
**Download video script (JSON)**, then render with those props:

```bash
npx remotion render src/index.ts LessonVideo out.mp4 --props=design-a-url-shortener.lesson.json
npx remotion render src/index.ts LessonShort out-short.mp4 --props=design-a-url-shortener.lesson.json
```

## Props schema

The downloaded JSON (see `src/sample-lesson.json`) is:

```jsonc
{
  "lessonId": "design-a-url-shortener",
  "title": "Design a URL Shortener",
  "track": "System Design",
  "module": "Design Case Studies",
  "level": "Advanced",
  "minutes": 13,
  "nodes": [{ "label": "Clients", "sub": "users at scale" }],
  "scenes": [
    { "index": 1, "title": "Why this matters",
      "narration": "Caption text for this scene…", "activeNode": 0 }
  ],
  "nextLesson": "Design a Real-Time Chat System"
}
```

Narration text is burned in as captions. To add voiceover, generate TTS
audio per scene and mount it with `<Audio>` inside each scene `<Sequence>`,
then set `SCENE_FRAMES` from the measured clip durations.

## License note

Remotion is free for individuals and small teams; larger companies need a
Remotion company license. See https://www.remotion.dev/license before
commercial use at scale.
