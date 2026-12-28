import {makeScene2D, Txt, Rect, Circle, Line, Layout} from '@motion-canvas/2d';
import {all, createRef, createSignal, easeInOutCubic, waitFor} from '@motion-canvas/core';
import lessonData from '../sample-lesson.json';

/**
 * Renders one Layers lesson as an explanatory video.
 *
 * Input: the exact JSON the Layers player downloads via
 * "Download video script (JSON)" — {title, track, module, nodes[], scenes[]}.
 * Swap sample-lesson.json for any downloaded lesson, or import your own.
 *
 * Palette matches the Layers site (see ../README.md "Colour palette").
 */
const PALETTE = {
  bg: '#f3f6fc',
  ink: '#16203c',
  muted: '#46536f',
  primary: '#2563eb',
  violet: '#7c3aed',
  packet: '#ea580c',
  pastels: ['#d9f2e3', '#fdeeda', '#e7e2fb', '#dbeafe', '#fce4f1', '#d9f2e3'],
};

interface LessonNode {
  label: string;
  sub: string;
}
interface LessonScene {
  index: number;
  title: string;
  narration: string;
  activeNode: number;
}
interface Lesson {
  title: string;
  track: string;
  module: string;
  nodes: LessonNode[];
  scenes: LessonScene[];
}

const lesson = lessonData as Lesson;

export default makeScene2D(function* (view) {
  view.fill(PALETTE.bg);

  const title = createRef<Txt>();
  const caption = createRef<Txt>();
  const sceneLabel = createRef<Txt>();
  const packet = createRef<Circle>();
  const nodeRefs = lesson.nodes.map(() => createRef<Layout>());

  const xs = lesson.nodes.map((_, i) => -750 + i * 300);
  const ys = lesson.nodes.map((_, i) => (i % 2 === 0 ? 90 : -70));

  view.add(
    <>
      <Txt
        ref={title}
        text={lesson.title}
        fontSize={54}
        fontWeight={800}
        fill={PALETTE.ink}
        y={-420}
        opacity={0}
      />
      <Txt
        ref={sceneLabel}
        text={`${lesson.track} · ${lesson.module}`}
        fontSize={28}
        fill={PALETTE.muted}
        y={-355}
        opacity={0}
      />
      {lesson.nodes.slice(0, -1).map((_, i) => (
        <Line
          points={[
            [xs[i], ys[i]],
            [(xs[i] + xs[i + 1]) / 2, Math.min(ys[i], ys[i + 1]) - 70],
            [xs[i + 1], ys[i + 1]],
          ]}
          stroke="#b9c6e2"
          lineWidth={5}
          radius={60}
        />
      ))}
      {lesson.nodes.map((node, i) => (
        <Layout ref={nodeRefs[i]} x={xs[i]} y={ys[i]} opacity={0.55}>
          <Rect
            width={230}
            height={120}
            radius={26}
            fill={PALETTE.pastels[i % PALETTE.pastels.length]}
            stroke="#26304d"
            lineWidth={3}
          />
          <Txt text={node.label} fontSize={30} fontWeight={800} fill={PALETTE.ink} y={-14} />
          <Txt text={node.sub} fontSize={22} fill={PALETTE.muted} y={24} />
        </Layout>
      ))}
      <Circle ref={packet} size={34} fill={PALETTE.packet} opacity={0} />
      <Rect width={1500} height={110} radius={55} fill="#12182e" y={430} />
      <Txt
        ref={caption}
        text=""
        fontSize={30}
        fill="#f2f5ff"
        y={430}
        width={1400}
        textAlign="center"
        textWrap
      />
    </>,
  );

  yield* all(title().opacity(1, 0.6), sceneLabel().opacity(1, 0.6));

  for (const scene of lesson.scenes) {
    const active = Math.max(0, Math.min(scene.activeNode, lesson.nodes.length - 2));
    caption().text(scene.narration);
    sceneLabel().text(
      `Scene ${scene.index} of ${lesson.scenes.length} — ${scene.title}`,
    );

    yield* all(
      ...nodeRefs.map((ref, i) =>
        ref().opacity(i === active || i === active + 1 ? 1 : 0.45, 0.4),
      ),
      ...nodeRefs.map((ref, i) =>
        ref().scale(i === active || i === active + 1 ? 1.08 : 0.96, 0.4),
      ),
    );

    packet().position([xs[active], ys[active]]);
    yield* packet().opacity(1, 0.2);
    yield* packet().position([xs[active + 1], ys[active + 1]], 1.4, easeInOutCubic);
    yield* packet().opacity(0, 0.25);
    yield* waitFor(1.6);
  }

  caption().text('Layers — see how AI systems really work, layer by layer.');
  yield* waitFor(2);
});
