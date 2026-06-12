export function getBasicJumpRopeAngles(landmarks) {
  const lHip = landmarks[23];
  const rHip = landmarks[24];

  if (!lHip || !rHip) return null;
const hipY = ((lHip.y ?? 0) + (rHip.y ?? 0)) / 2;  // ✅
  console.log("🦵 hipY:", hipY.toFixed(4));  // ← ajoute ça

  return { hipY };
}