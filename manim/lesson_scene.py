"""Render a Layers lesson as a Manim explanatory video.

Input: the exact JSON the Layers player downloads via
"Download video script (JSON)" — {title, track, module, nodes[], scenes[]}.

Usage:
    manim render -qm lesson_scene.py LayersLesson
    LAYERS_LESSON_JSON=/path/to/lesson.json manim render -qh lesson_scene.py LayersLesson

Best for math-heavy lessons (transformer internals, attention, embeddings,
quantization) where Manim's precise, equation-friendly animation shines.
For batch-rendering the catalog, use ../remotion instead; for hand-polished
timing with a visual editor, use ../motion-canvas.
"""

import json
import os

from manim import (
    DOWN,
    LEFT,
    RIGHT,
    UP,
    Create,
    Dot,
    FadeIn,
    FadeOut,
    MoveAlongPath,
    RoundedRectangle,
    Scene,
    Text,
    VGroup,
    VMobject,
    config,
)

# Layers palette (see ../README.md "Colour palette")
BG = "#f3f6fc"
INK = "#16203c"
MUTED = "#46536f"
PRIMARY = "#2563eb"
VIOLET = "#7c3aed"
PACKET = "#ea580c"
PASTELS = ["#d9f2e3", "#fdeeda", "#e7e2fb", "#dbeafe", "#fce4f1", "#d9f2e3"]

config.background_color = BG


def load_lesson() -> dict:
    path = os.environ.get(
        "LAYERS_LESSON_JSON",
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "sample-lesson.json"),
    )
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


class LayersLesson(Scene):
    """Title, stacked node diagram, per-scene captions and a traveling packet."""

    def construct(self) -> None:
        lesson = load_lesson()
        nodes = lesson["nodes"]
        scenes = lesson["scenes"]

        title = Text(lesson["title"], color=INK, weight="BOLD").scale(0.62)
        title.to_edge(UP, buff=0.45)
        subtitle = Text(
            f"{lesson['track']}  ·  {lesson['module']}", color=MUTED
        ).scale(0.38)
        subtitle.next_to(title, DOWN, buff=0.18)
        self.play(FadeIn(title, shift=DOWN * 0.2), FadeIn(subtitle))

        # Node row, alternating heights like the web stage.
        node_groups = []
        positions = []
        count = len(nodes)
        for i, node in enumerate(nodes):
            x = -6.1 + i * (12.2 / max(count - 1, 1))
            y = 0.85 if i % 2 == 0 else -0.55
            positions.append((x, y))
            box = RoundedRectangle(
                corner_radius=0.22,
                width=2.15,
                height=1.15,
                fill_color=PASTELS[i % len(PASTELS)],
                fill_opacity=1,
                stroke_color="#26304d",
                stroke_width=2.5,
            )
            label = Text(node["label"], color=INK, weight="BOLD").scale(0.34)
            sub = Text(node["sub"], color=MUTED).scale(0.27)
            label.move_to(box.get_center() + UP * 0.18)
            sub.move_to(box.get_center() + DOWN * 0.24)
            group = VGroup(box, label, sub).move_to([x, y, 0])
            node_groups.append(group)

        connectors = []
        for i in range(count - 1):
            start = node_groups[i].get_center()
            end = node_groups[i + 1].get_center()
            mid = (start + end) / 2 + UP * 0.55
            path = VMobject()
            path.set_points_smoothly([start, mid, end])
            path.set_stroke(color="#b9c6e2", width=4)
            connectors.append(path)

        self.play(
            *[Create(path) for path in connectors],
            *[FadeIn(group, shift=UP * 0.15) for group in node_groups],
            run_time=1.2,
        )

        caption = None
        for scene in scenes:
            active = max(0, min(scene["activeNode"], count - 2))
            heading = Text(
                f"Scene {scene['index']} of {len(scenes)} — {scene['title']}",
                color=VIOLET,
                weight="BOLD",
            ).scale(0.36)
            heading.next_to(subtitle, DOWN, buff=0.22)

            new_caption = Text(scene["narration"], color=INK).scale(0.34)
            if new_caption.width > 12.6:
                new_caption.scale_to_fit_width(12.6)
            new_caption.to_edge(DOWN, buff=0.5)

            dims = [
                group.animate.set_opacity(1.0 if i in (active, active + 1) else 0.45)
                for i, group in enumerate(node_groups)
            ]
            if caption is None:
                self.play(FadeIn(heading), FadeIn(new_caption), *dims)
            else:
                self.play(
                    FadeOut(caption),
                    FadeIn(new_caption),
                    FadeOut(heading_old),
                    FadeIn(heading),
                    *dims,
                )
            heading_old = heading
            caption = new_caption

            packet = Dot(
                point=node_groups[active].get_center(),
                radius=0.13,
                color=PACKET,
            )
            self.play(FadeIn(packet, scale=0.5), run_time=0.25)
            self.play(
                MoveAlongPath(packet, connectors[active].copy()),
                run_time=1.3,
            )
            self.play(FadeOut(packet, scale=0.5), run_time=0.25)
            self.wait(1.4)

        end = Text(
            "Layers — see how AI systems really work, layer by layer.",
            color=PRIMARY,
            weight="BOLD",
        ).scale(0.42)
        end.to_edge(DOWN, buff=0.5)
        if caption is not None:
            self.play(FadeOut(caption), FadeIn(end))
        self.wait(1.6)
