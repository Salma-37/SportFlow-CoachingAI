import { getAngleExtractor } from "./exerciceRegistry";

export function extractAngles(landmarks, exerciceActuel) {
  console.log("🔍 exerciceActuel reçu:", JSON.stringify(exerciceActuel));

  const nom =
    exerciceActuel?.nom          ||
    exerciceActuel?.exercice_nom ||
    null;

  if (!nom) {
    console.warn("❌ Champ nom introuvable dans:", exerciceActuel);
    return null;
  }

  const fn = getAngleExtractor(nom);
  if (!fn) return null;

  return fn(landmarks);
}