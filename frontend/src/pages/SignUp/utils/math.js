export function calculateAngle(A, B, C) {
  // Guard : landmarks manquants
  if (!A || !B || !C) return null;

  const AB = { x: A.x - B.x, y: A.y - B.y };
  const CB = { x: C.x - B.x, y: C.y - B.y };

  const dot = AB.x * CB.x + AB.y * CB.y;
  const magAB = Math.sqrt(AB.x ** 2 + AB.y ** 2);
  const magCB = Math.sqrt(CB.x ** 2 + CB.y ** 2);

  // Guard : division par zéro
  if (magAB === 0 || magCB === 0) return null;

  // Guard : clamp pour éviter NaN avec Math.acos
  const cosine = Math.max(-1, Math.min(1, dot / (magAB * magCB)));

  const angle = Math.acos(cosine);
  return Math.round((angle * 180) / Math.PI);
}