import React from "react";
import {Composition} from "remotion";
import {
  FPS,
  LessonProps,
  LessonShort,
  LessonVideo,
  lessonDurationInFrames,
} from "./LessonVideo";
import sampleLesson from "./sample-lesson.json";

const defaultProps = sampleLesson as LessonProps;

export const Root: React.FC = () => (
  <>
    <Composition
      id="LessonVideo"
      component={LessonVideo}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={lessonDurationInFrames(defaultProps)}
      defaultProps={defaultProps}
      calculateMetadata={({props}) => ({
        durationInFrames: lessonDurationInFrames(props),
        fps: FPS,
      })}
    />
    <Composition
      id="LessonShort"
      component={LessonShort}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={lessonDurationInFrames(defaultProps)}
      defaultProps={defaultProps}
      calculateMetadata={({props}) => ({
        durationInFrames: lessonDurationInFrames(props),
        fps: FPS,
      })}
    />
  </>
);
