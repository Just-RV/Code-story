import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type StickManPose = "idle" | "walk" | "point" | "shocked";

export type StickManProps = {
  pose?: StickManPose;
  x?: number;
  y?: number;
  scale?: number;
};

type PoseAngles = {
  bodyOffsetY: number;
  headOffsetY: number;
  headShakeX: number;
  leftShoulder: number;
  leftElbow: number;
  rightShoulder: number;
  rightElbow: number;
  leftHip: number;
  leftKnee: number;
  rightHip: number;
  rightKnee: number;
};

const BASE_STROKE_WIDTH = 8;
const STROKE_COLOR = "#e0ddddff";
const HEAD_RADIUS = 72;
const UPPER_ARM_LENGTH = 90;
const FOREARM_LENGTH = 85;
const THIGH_LENGTH = 125;
const SHIN_LENGTH = 120;

const NEUTRAL_POSE: PoseAngles = {
  bodyOffsetY: 0,
  headOffsetY: 0,
  headShakeX: 0,
  leftShoulder: -0.3,
  leftElbow: 0.15,
  rightShoulder: 0.3,
  rightElbow: 0.15,
  leftHip: -0.22,
  leftKnee: 0.05,
  rightHip: 0.22,
  rightKnee: 0.05,
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const computeLimbPoints = (
  originX: number,
  originY: number,
  upperAngle: number,
  upperLength: number,
  lowerAngle: number,
  lowerLength: number,
): string => {
  const midX = originX + Math.sin(upperAngle) * upperLength;
  const midY = originY + Math.cos(upperAngle) * upperLength;
  const endX = midX + Math.sin(lowerAngle) * lowerLength;
  const endY = midY + Math.cos(lowerAngle) * lowerLength;
  return `${originX},${originY} ${midX},${midY} ${endX},${endY}`;
};

export const StickMan: React.FC<StickManProps> = ({
  pose = "idle",
  x = 0,
  y = 0,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const strokeWidth = BASE_STROKE_WIDTH / Math.max(scale, 0.01);

  const enter = interpolate(frame, [0, 6], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const target: PoseAngles = { ...NEUTRAL_POSE };

  if (pose === "idle") {
    const breath = Math.sin(frame * 0.14);
    const breathLag = Math.sin(frame * 0.14 - 0.6);
    target.bodyOffsetY = breath * 4;
    target.headOffsetY = breath * 6;
    target.leftShoulder = -0.3 + breath * 0.04;
    target.leftElbow = 0.18 + breathLag * 0.05;
    target.rightShoulder = 0.3 - breath * 0.04;
    target.rightElbow = 0.18 + breathLag * 0.05;
  } else if (pose === "walk") {
    const walkPhase = frame * 0.36;
    const armLagPhase = walkPhase - 0.5;
    const legLagPhase = walkPhase - 0.55;
    const stride = Math.sin(walkPhase);

    target.bodyOffsetY = -Math.abs(stride) * 12;
    target.headOffsetY = -Math.abs(Math.sin(walkPhase - 0.35)) * 4;

    target.leftHip = stride * 0.55;
    target.rightHip = -stride * 0.55;
    target.leftKnee = 0.12 + Math.max(0, Math.sin(legLagPhase)) * 0.72;
    target.rightKnee = 0.12 + Math.max(0, Math.sin(legLagPhase + Math.PI)) * 0.72;

    target.leftShoulder = -stride * 0.48;
    target.rightShoulder = stride * 0.48;
    target.leftElbow = 0.45 + Math.sin(armLagPhase + Math.PI) * 0.25;
    target.rightElbow = 0.45 + Math.sin(armLagPhase) * 0.25;
  } else if (pose === "point") {
    const pointSpring = spring({
      frame,
      fps,
      config: { damping: 12, stiffness: 240, mass: 0.7 },
    });
    const steadyPulse = Math.sin(frame * 0.15) * 0.02;

    target.rightShoulder = lerp(NEUTRAL_POSE.rightShoulder, Math.PI / 2, pointSpring) + steadyPulse;
    target.rightElbow = 0;
    target.leftShoulder = -0.32;
    target.leftElbow = 0.2;
  } else if (pose === "shocked") {
    const shockSpring = spring({
      frame,
      fps,
      config: { damping: 10, stiffness: 240, mass: 0.7 },
    });
    const armTremble = Math.sin(frame * 0.8) * 0.04;

    target.headShakeX = Math.sin(frame * 1.4) * 6;
    target.bodyOffsetY = -6;
    target.leftShoulder = lerp(NEUTRAL_POSE.leftShoulder, -Math.PI * 0.78, shockSpring) + armTremble;
    target.rightShoulder = lerp(NEUTRAL_POSE.rightShoulder, Math.PI * 0.78, shockSpring) - armTremble;
    target.leftElbow = lerp(NEUTRAL_POSE.leftElbow, -0.35, shockSpring);
    target.rightElbow = lerp(NEUTRAL_POSE.rightElbow, 0.35, shockSpring);
    target.leftHip = -0.3;
    target.rightHip = 0.3;
    target.leftKnee = 0.12;
    target.rightKnee = 0.12;
  }

  // Blend from relaxed neutral stance over the first ~6 frames; point/shocked arms use spring directly
  const angles: PoseAngles = {
    bodyOffsetY: lerp(NEUTRAL_POSE.bodyOffsetY, target.bodyOffsetY, enter),
    headOffsetY: lerp(NEUTRAL_POSE.headOffsetY, target.headOffsetY, enter),
    headShakeX: lerp(NEUTRAL_POSE.headShakeX, target.headShakeX, enter),
    leftShoulder:
      pose === "shocked"
        ? target.leftShoulder
        : lerp(NEUTRAL_POSE.leftShoulder, target.leftShoulder, enter),
    leftElbow:
      pose === "shocked"
        ? target.leftElbow
        : lerp(NEUTRAL_POSE.leftElbow, target.leftElbow, enter),
    rightShoulder:
      pose === "point" || pose === "shocked"
        ? target.rightShoulder
        : lerp(NEUTRAL_POSE.rightShoulder, target.rightShoulder, enter),
    rightElbow:
      pose === "shocked"
        ? target.rightElbow
        : lerp(NEUTRAL_POSE.rightElbow, target.rightElbow, enter),
    leftHip: lerp(NEUTRAL_POSE.leftHip, target.leftHip, enter),
    leftKnee: lerp(NEUTRAL_POSE.leftKnee, target.leftKnee, enter),
    rightHip: lerp(NEUTRAL_POSE.rightHip, target.rightHip, enter),
    rightKnee: lerp(NEUTRAL_POSE.rightKnee, target.rightKnee, enter),
  };

  const headX = angles.headShakeX;
  const headY = -235 + angles.bodyOffsetY + angles.headOffsetY;
  const shoulderY = -115 + angles.bodyOffsetY;
  const hipY = 85 + angles.bodyOffsetY;

  const leftArmPoints = computeLimbPoints(
    0,
    shoulderY,
    angles.leftShoulder,
    UPPER_ARM_LENGTH,
    angles.leftShoulder + angles.leftElbow,
    FOREARM_LENGTH,
  );
  const rightArmPoints = computeLimbPoints(
    0,
    shoulderY,
    angles.rightShoulder,
    UPPER_ARM_LENGTH,
    angles.rightShoulder + angles.rightElbow,
    FOREARM_LENGTH,
  );
  const leftLegPoints = computeLimbPoints(
    0,
    hipY,
    angles.leftHip,
    THIGH_LENGTH,
    angles.leftHip - angles.leftKnee,
    SHIN_LENGTH,
  );
  const rightLegPoints = computeLimbPoints(
    0,
    hipY,
    angles.rightHip,
    THIGH_LENGTH,
    angles.rightHip - angles.rightKnee,
    SHIN_LENGTH,
  );

  return (
    <svg
      width="100%"
      height="100%"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        {/* Head */}
        <circle
          cx={headX}
          cy={headY}
          r={HEAD_RADIUS}
          fill="none"
          stroke={STROKE_COLOR}
          strokeWidth={strokeWidth}
        />

        {/* Eyes */}
        <circle cx={headX - 24} cy={headY - 12} r={6} fill={STROKE_COLOR} />
        <circle cx={headX + 24} cy={headY - 12} r={6} fill={STROKE_COLOR} />

        {/* Mouth */}
        {pose === "shocked" ? (
          <circle
            cx={headX}
            cy={headY + 28}
            r={lerp(5, 15, enter)}
            fill="none"
            stroke={STROKE_COLOR}
            strokeWidth={strokeWidth}
          />
        ) : (
          <line
            x1={headX - 18}
            y1={headY + 26}
            x2={headX + 18}
            y2={headY + 26}
            stroke={STROKE_COLOR}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}

        {/* Body */}
        <line
          x1={headX * 0.3}
          y1={headY + HEAD_RADIUS}
          x2={0}
          y2={hipY}
          stroke={STROKE_COLOR}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Arms */}
        <polyline
          points={leftArmPoints}
          fill="none"
          stroke={STROKE_COLOR}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={rightArmPoints}
          fill="none"
          stroke={STROKE_COLOR}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Legs */}
        <polyline
          points={leftLegPoints}
          fill="none"
          stroke={STROKE_COLOR}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={rightLegPoints}
          fill="none"
          stroke={STROKE_COLOR}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};
