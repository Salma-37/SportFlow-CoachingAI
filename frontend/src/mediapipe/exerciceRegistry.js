import { getSquatAngles } from "../Exercices/squat";
import { getJumpingJacksAngles } from "../Exercices/jumpingJacks";
import { getCurlBicepsAngles } from "../Exercices/curlBiceps";
import { getShoulderPressAngles } from "../Exercices/shoulderPress";
import { getResistanceBandCurlAngles } from "../Exercices/resistanceBandCurl";
import { getBasicJumpRopeAngles } from "../Exercices/jumprope";

function normaliser(nom = "") {
  return nom.trim().toLowerCase();
}

const EXERCICE_REGISTRY = [
  {
    mots_cles: ["squat"],
    fn: getSquatAngles,
  },
  {
    mots_cles: ["jumping jack", "jumping jacks", "écart"],
    fn: getJumpingJacksAngles,
  },
  {
    mots_cles: ["curl biceps", "bicep curl", "curl bras"],  // ← majuscules retirées
    fn: getCurlBicepsAngles,
  },
  {
    mots_cles: ["shoulder press", "développé épaules", "presse épaules"],  // ← idem
    fn: getShoulderPressAngles,
  },
  {
    mots_cles: ["resistance band curl", "bande élastique curl", "élastique biceps","resistance band row"],
    fn: getResistanceBandCurlAngles,
  },
  {
    mots_cles: ["jump rope", "corde à sauter", "basic jump rope", "corde"],  // ← minuscule
    fn: getBasicJumpRopeAngles,
  },
];

export function getAngleExtractor(nom) {
  if (!nom) {
    console.warn("⚠️ getAngleExtractor : nom manquant");
    return null;
  }

  const nomNorm = normaliser(nom);

  const entree = EXERCICE_REGISTRY.find((item) =>
    item.mots_cles.some((mot) => nomNorm.includes(mot))
  );

  if (!entree) {
    console.warn(`⚠️ Aucun extracteur trouvé pour l'exercice : "${nom}"`);
    return null;
  }

  return entree.fn;
}