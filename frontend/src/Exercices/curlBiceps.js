import { calculateAngle } from "../utils/math";

function isVisible(landmark) {
  return landmark && (landmark.visibility ?? 1) > 0.5;
}

export function getCurlBicepsAngles(landmarks) {
  const lShoulder = landmarks[11];
  const lElbow    = landmarks[13];
  const lWrist    = landmarks[15];
  const rShoulder = landmarks[12];
  const rElbow    = landmarks[14];
  const rWrist    = landmarks[16];

  // Calcule uniquement si les 3 points sont bien visibles
  const left = isVisible(lShoulder) && isVisible(lElbow) && isVisible(lWrist)
    ? calculateAngle(lShoulder, lElbow, lWrist)
    : null;

  const right = isVisible(rShoulder) && isVisible(rElbow) && isVisible(rWrist)
    ? calculateAngle(rShoulder, rElbow, rWrist)
    : null;

  if (left === null && right === null) return null;

  // Prend le bras le plus fléchi parmi les bras visibles uniquement
  const elbow = Math.min(left ?? 180, right ?? 180);

  return { elbow };
}