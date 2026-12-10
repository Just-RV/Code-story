import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { StickMan } from "./StickMan";

const WalkSegment: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 29], [180, 540], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return <StickMan pose="walk" x={x} y={960} scale={1} />;
};

export const StickManTest: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0f0f14" }}>
      <Sequence durationInFrames={30}>
        <StickMan pose="idle" x={180} y={960} scale={1} />
      </Sequence>
      <Sequence from={30} durationInFrames={30}>
        <WalkSegment />
      </Sequence>
      <Sequence from={60} durationInFrames={30}>
        <StickMan pose="point" x={540} y={960} scale={1} />
      </Sequence>
      <Sequence from={90} durationInFrames={30}>
        <StickMan pose="shocked" x={540} y={960} scale={1} />
      </Sequence>
      <Sequence from={120} durationInFrames={30}>
        <StickMan pose="idle" x={540} y={960} scale={1} />
      </Sequence>
    </AbsoluteFill>
  );
};
