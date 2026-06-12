import { calculateAngle } from "../../utils/math";

export function getJumpingJacksAngles(landmarks) {
  const lHip      = landmarks[23];
  const lShoulder = landmarks[11];
  const lElbow    = landmarks[13];
  const rHip      = landmarks[24];
  const rShoulder = landmarks[12];
  const rElbow    = landmarks[14];

  const epaule_gauche = calculateAngle(lHip, lShoulder, lElbow);
  const epaule_droite = calculateAngle(rHip, rShoulder, rElbow);

  if (epaule_gauche === null && epaule_droite === null) return null;

  const avg = ((epaule_gauche ?? 0) + (epaule_droite ?? 0)) / 2;

  const armsUp = avg >= 150;

  return { armsUp };
}