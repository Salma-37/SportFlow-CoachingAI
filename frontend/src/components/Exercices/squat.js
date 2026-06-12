import { calculateAngle } from "../../utils/math";

export function getSquatAngles(landmarks) {
  const rHip = landmarks[24];
  const rKnee = landmarks[26];
  const rAnkle = landmarks[28];
  const lHip = landmarks[23];
  const lKnee = landmarks[25];
  const lAnkle = landmarks[27];

  const rightKnee = calculateAngle(rHip, rKnee, rAnkle);
  const leftKnee = calculateAngle(lHip, lKnee, lAnkle);

  let knee = null;
  if (rightKnee !== null && leftKnee !== null) {
    knee = Math.round((rightKnee + leftKnee) / 2);
  } else {
    knee = rightKnee ?? leftKnee;
  }

  if (knee === null) return null;

  return { knee }; // ✅ Fix Bug 1 : retourner l'objet !
}