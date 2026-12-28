import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* Props schema — matches the "Download video script (JSON)" export in the
   Layers web player, so any of the 152 lessons can be rendered. */
export type LessonNode = {label: string; sub: string};
export type LessonScene = {
  index: number;
  title: string;
  narration: string;
  activeNode: number;
};
export type LessonProps = {
  lessonId: string;
  title: string;
  track: string;
  module: string;
  level: string;
  minutes: number;
  nodes: LessonNode[];
  scenes: LessonScene[];
  nextLesson: string | null;
};

export const FPS = 30;
export const TITLE_FRAMES = 90;
export const SCENE_FRAMES = 150;
export const END_FRAMES = 90;

export const lessonDurationInFrames = (props: LessonProps): number =>
  TITLE_FRAMES + props.scenes.length * SCENE_FRAMES + END_FRAMES;

const INK = "#17203a";
const MUTED = "#55607e";
const BG = "#eef1f8";
const CARD = "#ffffff";
const BORDER = "#d5dcee";
const GRAD = "linear-gradient(135deg,#8b5cf6,#4f46e5 52%,#2563eb)";
const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Arial, sans-serif";

/* Original Layers mark: dark ink tile, three overlapping glass layers. */
const LogoTile: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{flexShrink: 0, filter: "drop-shadow(0 10px 24px rgba(11,16,38,.35))"}}>
    <defs>
      <linearGradient id="layersInk" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#232c52" /><stop offset=".55" stopColor="#131a36" /><stop offset="1" stopColor="#0b1026" />
      </linearGradient>
      <linearGradient id="layersGlassV" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c4b5fd" stopOpacity=".85" /><stop offset="1" stopColor="#7c3aed" stopOpacity=".45" />
      </linearGradient>
      <linearGradient id="layersGlassB" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#bae6fd" stopOpacity=".85" /><stop offset="1" stopColor="#2563eb" stopOpacity=".5" />
      </linearGradient>
      <linearGradient id="layersGlassO" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff7e8" stopOpacity=".95" /><stop offset="1" stopColor="#fb923c" stopOpacity=".65" />
      </linearGradient>
      <clipPath id="layersClip"><rect x="2" y="2" width="60" height="60" rx="16" /></clipPath>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#layersInk)" />
    <g clipPath="url(#layersClip)">
      <ellipse cx="18" cy="8" rx="30" ry="16" fill="#7c3aed" opacity=".28" />
      <ellipse cx="54" cy="58" rx="28" ry="16" fill="#2563eb" opacity=".22" />
    </g>
    <rect x="11" y="10" width="29" height="29" rx="9" fill="url(#layersGlassV)" stroke="#e9e4ff" strokeOpacity=".95" strokeWidth="3" transform="rotate(-7 25.5 24.5)" />
    <rect x="19" y="18" width="29" height="29" rx="9" fill="url(#layersGlassB)" stroke="#e0f2fe" strokeOpacity=".95" strokeWidth="3" transform="rotate(5 33.5 32.5)" />
    <rect x="27" y="26" width="27" height="27" rx="9" fill="url(#layersGlassO)" stroke="#fff7e8" strokeWidth="3" transform="rotate(-3 40.5 39.5)" />
    <path d="M32 31.5h13" stroke="#fff" strokeOpacity=".75" strokeWidth="3" strokeLinecap="round" />
    <circle cx="52.5" cy="11.5" r="3.6" fill="#fb923c" stroke="#fff7e8" strokeWidth="1.6" />
    <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
  </svg>
);

const Header: React.FC<{props: LessonProps; vertical: boolean}> = ({
  props,
  vertical,
}) => (
  <div style={{display: "flex", alignItems: "center", gap: 22}}>
    <LogoTile size={vertical ? 84 : 72} />
    <div>
      <div style={{fontSize: vertical ? 44 : 38, fontWeight: 800, color: INK}}>
        Layers
      </div>
      <div
        style={{
          fontSize: vertical ? 26 : 23,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: MUTED,
        }}
      >
        {props.track} · {props.module}
      </div>
    </div>
  </div>
);

/* Burned-in caption: line pill with progressive word highlight. */
const Caption: React.FC<{text: string; vertical: boolean}> = ({
  text,
  vertical,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const spoken = Math.floor(
    interpolate(frame, [8, SCENE_FRAMES - 14], [0, words.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  return (
    <div
      style={{
        alignSelf: "center",
        maxWidth: vertical ? 920 : 1500,
        background: "rgba(23,32,58,.92)",
        borderRadius: 22,
        padding: vertical ? "26px 34px" : "20px 32px",
        fontSize: vertical ? 42 : 34,
        lineHeight: 1.35,
        fontWeight: 650,
        textAlign: "center",
        color: "rgba(255,255,255,.45)",
      }}
    >
      {words.map((word, i) => (
        <span key={i} style={{color: i < spoken ? "#ffffff" : undefined}}>
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};

const Diagram: React.FC<{
  props: LessonProps;
  scene: LessonScene;
  vertical: boolean;
}> = ({props, scene, vertical}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 200, stiffness: 160}});
  const active = Math.max(0, Math.min(scene.activeNode, props.nodes.length - 1));
  const travel = interpolate(frame, [12, SCENE_FRAMES - 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetLeft =
    props.nodes.length > 1
      ? ((active + Math.min(1, travel)) / props.nodes.length) * 100
      : 50;
  return (
    <div style={{opacity: enter, transform: `translateY(${(1 - enter) * 26}px)`}}>
      <div
        style={{
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          gap: vertical ? 18 : 16,
          alignItems: "stretch",
        }}
      >
        {props.nodes.map((node, i) => {
          const isActive = i === active || i === active + 1;
          const isDone = i < active;
          const pulse =
            i === active
              ? 1 + 0.03 * Math.sin((frame / fps) * Math.PI * 2)
              : 1;
          return (
            <div
              key={node.label}
              style={{
                flex: 1,
                background: CARD,
                border: `3px solid ${isActive ? "#0ea5c6" : isDone ? "#1d9e6c" : BORDER}`,
                borderRadius: 20,
                padding: vertical ? "22px 26px" : "26px 14px",
                textAlign: "center",
                transform: `scale(${pulse})`,
                boxShadow: isActive
                  ? "0 14px 34px rgba(14,165,198,.22)"
                  : "0 4px 14px rgba(70,90,160,.08)",
              }}
            >
              <div
                style={{
                  fontSize: vertical ? 38 : 30,
                  fontWeight: 800,
                  color: INK,
                }}
              >
                {node.label}
              </div>
              <div style={{fontSize: vertical ? 27 : 22, color: MUTED}}>
                {node.sub}
              </div>
            </div>
          );
        })}
      </div>
      {/* packet travel track */}
      <div
        style={{
          position: "relative",
          height: 8,
          borderRadius: 99,
          background: "#e2e8f5",
          marginTop: 30,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `${packetLeft}%`,
            top: "50%",
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: "#fff",
            border: "6px solid #0ea5c6",
            transform: "translate(-50%,-50%)",
            boxShadow: "0 0 18px rgba(14,165,198,.65)",
          }}
        />
      </div>
    </div>
  );
};

const SceneView: React.FC<{
  props: LessonProps;
  scene: LessonScene;
  vertical: boolean;
}> = ({props, scene, vertical}) => {
  const frame = useCurrentFrame();
  const fade = interpolate(
    frame,
    [0, 12, SCENE_FRAMES - 12, SCENE_FRAMES],
    [0, 1, 1, 0],
    {extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );
  return (
    <AbsoluteFill
      style={{
        padding: vertical ? "72px 64px 84px" : "56px 84px 64px",
        opacity: fade,
        display: "flex",
        flexDirection: "column",
        gap: vertical ? 44 : 34,
      }}
    >
      <Header props={props} vertical={vertical} />
      <div>
        <div
          style={{
            fontSize: vertical ? 28 : 24,
            fontWeight: 800,
            letterSpacing: 2.4,
            textTransform: "uppercase",
            color: "#8b5cf6",
          }}
        >
          Scene {scene.index} of {props.scenes.length}
        </div>
        <div
          style={{
            fontSize: vertical ? 62 : 56,
            fontWeight: 850,
            letterSpacing: -1,
            color: INK,
            lineHeight: 1.12,
            marginTop: 10,
          }}
        >
          {scene.title}
        </div>
      </div>
      <Diagram props={props} scene={scene} vertical={vertical} />
      <div style={{flex: 1}} />
      <Caption text={scene.narration} vertical={vertical} />
    </AbsoluteFill>
  );
};

const TitleCard: React.FC<{props: LessonProps; vertical: boolean}> = ({
  props,
  vertical,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 200, stiffness: 140}});
  return (
    <AbsoluteFill
      style={{
        padding: vertical ? 84 : 96,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 34,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 34}px)`,
      }}
    >
      <Header props={props} vertical={vertical} />
      <div
        style={{
          fontSize: vertical ? 92 : 96,
          fontWeight: 850,
          letterSpacing: -2,
          lineHeight: 1.05,
          color: INK,
        }}
      >
        {props.title}
      </div>
      <div style={{display: "flex", gap: 14, flexWrap: "wrap"}}>
        {[props.level, `${props.minutes} min`, `${props.scenes.length} scenes`].map(
          (chip) => (
            <span
              key={chip}
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                border: `2px solid ${BORDER}`,
                background: CARD,
                fontSize: vertical ? 30 : 27,
                fontWeight: 750,
                color: MUTED,
              }}
            >
              {chip}
            </span>
          ),
        )}
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{props: LessonProps; vertical: boolean}> = ({
  props,
  vertical,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 200, stiffness: 140}});
  return (
    <AbsoluteFill
      style={{
        padding: vertical ? 84 : 96,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
        textAlign: "center",
        opacity: enter,
        transform: `scale(${0.96 + enter * 0.04})`,
      }}
    >
      <LogoTile size={vertical ? 150 : 132} />
      <div style={{fontSize: vertical ? 76 : 72, fontWeight: 850, color: INK}}>
        Layers
      </div>
      <div style={{fontSize: vertical ? 38 : 34, color: MUTED, maxWidth: 1100}}>
        See how AI systems really work, layer by layer.
      </div>
      {props.nextLesson ? (
        <div
          style={{
            marginTop: 12,
            padding: "18px 30px",
            borderRadius: 18,
            background: CARD,
            border: `2px solid ${BORDER}`,
            fontSize: vertical ? 34 : 30,
            fontWeight: 750,
            color: INK,
          }}
        >
          Next: {props.nextLesson}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const LessonComposition: React.FC<LessonProps & {vertical: boolean}> = (
  props,
) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = durationInFrames > 0 ? frame / durationInFrames : 0;
  return (
    <AbsoluteFill style={{background: BG, fontFamily: FONT}}>
      {/* subtle dot grid over a soft mesh wash */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(79,125,249,.16) 2px, transparent 3px), radial-gradient(900px 520px at 88% -10%, rgba(79,125,249,.18), transparent 62%), radial-gradient(760px 460px at -8% 108%, rgba(139,92,246,.14), transparent 62%)",
          backgroundSize: "34px 34px, 100% 100%, 100% 100%",
        }}
      />
      <Sequence durationInFrames={TITLE_FRAMES} premountFor={FPS}>
        <TitleCard props={props} vertical={props.vertical} />
      </Sequence>
      {props.scenes.map((scene, i) => (
        <Sequence
          key={scene.index}
          from={TITLE_FRAMES + i * SCENE_FRAMES}
          durationInFrames={SCENE_FRAMES}
          premountFor={FPS}
        >
          <SceneView props={props} scene={scene} vertical={props.vertical} />
        </Sequence>
      ))}
      <Sequence
        from={TITLE_FRAMES + props.scenes.length * SCENE_FRAMES}
        durationInFrames={END_FRAMES}
        premountFor={FPS}
      >
        <EndCard props={props} vertical={props.vertical} />
      </Sequence>
      {/* progress bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 10,
          background: "rgba(213,220,238,.7)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress * 100}%`,
            background: "linear-gradient(90deg,#4f7df9,#8b5cf6)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const LessonVideo: React.FC<LessonProps> = (props) => (
  <LessonComposition {...props} vertical={false} />
);

export const LessonShort: React.FC<LessonProps> = (props) => (
  <LessonComposition {...props} vertical />
);
