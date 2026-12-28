# Layers × Manim

Render a Layers lesson as a [Manim Community](https://www.manim.community)
(MIT) explanatory video — the 3Blue1Brown-style engine.

**Best for:** math-heavy lessons — transformer internals, attention,
embeddings, quantization, reasoning/RL — where precise, equation-friendly
animation matters. For batch-rendering many lessons use `../remotion`; for
hand-polished timing in a visual editor use `../motion-canvas`.

## Input

The exact JSON the Layers player downloads via **"Download video script
(JSON)"**. A sample is at `sample-lesson.json`.

## Setup

Manim needs Python 3.10+, plus system deps (ffmpeg, a LaTeX distribution for
math text, cairo/pango). Follow the
[Manim installation guide](https://docs.manim.community/en/stable/installation.html),
then:

```bash
cd manim
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt   # manim==0.22.1
```

## Render

```bash
# sample lesson, medium quality
manim render -qm lesson_scene.py LayersLesson

# any downloaded lesson, high quality
LAYERS_LESSON_JSON=/path/to/lesson.json manim render -qh lesson_scene.py LayersLesson
```

Output lands in `media/videos/lesson_scene/…/LayersLesson.mp4`.

## Notes

- Palette matches the Layers site (see `../README.md` "Colour palette").
- Excluded from the Vercel static deploy (`.vercelignore`).
- Syntax-verified with `python3 -m py_compile`; not rendered in the
  authoring environment (no Manim install there).
