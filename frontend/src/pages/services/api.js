
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/",
});

export const loginUser = async (data) => {
  try {
    const res = await API.post("login/", data);
    return res.data;
  } catch (err) {
    return { error: err.response?.data?.error || "Erreur serveur" };
  }
};

export const signupUser = async (data) => {
  try {
    const res = await API.post("register/", data);
    return res.data;
  } catch (err) {
    return { error: err.response?.data?.error || "Erreur serveur" };
  }
};

let lastSend      = 0;
let lastAngles    = null;
let lastExerciceId = null; // ← track l'exercice courant
const LIMIT       = 500;

function anglesChanged(newAngles, threshold = 5) {
  if (!lastAngles) return true;

  return Object.keys(newAngles).some((key) => {
    const newVal  = newAngles[key];
    const lastVal = lastAngles[key];

    // Booléen ou string → comparaison directe
    if (typeof newVal !== "number" || typeof lastVal !== "number") {
      return newVal !== lastVal;
    }

    // Nombre → comparaison avec seuil
    return Math.abs(newVal - lastVal) > threshold;
  });
}

export async function sendToBackend(data) {
  const now = Date.now();
  if (now - lastSend < LIMIT) return null;

  // ✅ Reset si on change d'exercice — évite de mélanger squat et jumping jacks
  if (data.exercice_id !== lastExerciceId) {
    lastAngles     = null;
    lastExerciceId = data.exercice_id;
    console.log(" Nouvel exercice détecté, reset angles");
  }

  if (!anglesChanged(data.angles)) return null;

  lastSend   = now;
  lastAngles = { ...data.angles };

  try {
    console.log(" Envoi backend:", data.angles);
    const res = await API.post("coach/update/", data);
    console.log(" Backend:", res.data);
    return res.data;
  } catch (err) {
    console.error(" API ERROR:", err.response?.data || err.message);
    return null;
  }
}

export async function getSeanceExercices(data) {}
