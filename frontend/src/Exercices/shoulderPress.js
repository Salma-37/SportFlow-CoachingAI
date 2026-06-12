import { calculateAngle } from "../utils/math";

export function getShoulderPressAngles(landmarks) {
  const lShoulder = landmarks[11];
  const lElbow    = landmarks[13];
  const lWrist    = landmarks[15];
  const rShoulder = landmarks[12];
  const rElbow    = landmarks[14];
  const rWrist    = landmarks[16];

  const left  = calculateAngle(lShoulder, lElbow, lWrist);
  const right = calculateAngle(rShoulder, rElbow, rWrist);

  if (left === null && right === null) return null;

const elbow = ((left ?? 0) + (right ?? 0)) / 2;
  return { elbow };
}