import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/",
});

const API_BASE = "http://127.0.0.1:8000";

// ── Helper : lire user depuis localStorage ─────────────────
const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch { return {}; }
};
const getUserId = () => getUser()?.id_user || null;

// ══════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════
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

// ══════════════════════════════════════════════════
//  COACH IA
// ══════════════════════════════════════════════════
let lastSend  = 0;
let lastAngles = null;
let exerciceChanged = false;  // ← nouveau
const LIMIT   = 500;

export function resetAngles() {
  exerciceChanged = true;  // ← force un envoi au prochain frame
}

function anglesChanged(newAngles, threshold = 5) {
  if (!lastAngles) return true;
  return Object.keys(newAngles).some((key) => {
    const delta = Math.abs((newAngles[key] || 0) - (lastAngles[key] || 0));
    const limit = key === "hipY" ? 0.005 : threshold;  // ← seuil précis pour corde
    return delta > limit;
  });
}

export async function sendToBackend(data) {
  const now = Date.now();
  if (now - lastSend < LIMIT) return null;
  if (!exerciceChanged && !anglesChanged(data.angles)) return null;

  lastSend   = now;
  lastAngles = { ...data.angles };
  exerciceChanged = false;  // ← reset après envoi

  try {
    const res = await API.post("coach/update/", data);
    return res.data;
  } catch (err) {
    console.error("❌ API ERROR:", err.response?.data || err.message);
    return null;
  }
}

export async function getSeanceExercices(seanceId) {
  try {
    const res = await API.get(`seance/${seanceId}/exercices/`);
    return res.data;
  } catch (err) {
    return { error: "Erreur chargement exercices" };
  }
}

// ══════════════════════════════════════════════════
//  DASHBOARD — envoie user_id dans le body/params
//  (pas de JWT, pas de token)
// ══════════════════════════════════════════════════
export const getDashboard = async () => {
  try {
    const user_id = getUserId();
    if (!user_id) return { error: "Non authentifié" };
    const res = await API.get("dashboard/", { params: { user_id } });
    return res.data;
  } catch (err) {
    return { error: "Erreur dashboard" };
  }
};

export const getHistorique = async () => {
  try {
    const user_id = getUserId();
    if (!user_id) return { error: "Non authentifié" };
    const res = await API.get("historique/", { params: { user_id } });
    return res.data;
  } catch (err) {
    return { error: "Erreur historique" };
  }
};

export const getPerformances = async () => {
  try {
    const user_id = getUserId();
    if (!user_id) return { error: "Non authentifié" };
    const res = await API.get("performances/", { params: { user_id } });
    return res.data;
  } catch (err) {
    return { error: "Erreur performances" };
  }
};

export const getCategories = async () => {
  try {
    const res = await API.get("exercices/categories/");
    return res.data;
  } catch (err) {
    return { error: "Erreur catégories" };
  }
};

export const getExercices = async (categorieId = null) => {
  try {
    const params = categorieId ? { categorie: categorieId } : {};
    const res = await API.get("exercices/", { params });
    return res.data;
  } catch (err) {
    return { error: "Erreur exercices" };
  }
};

export const getProfil = async () => {
  try {
    const user_id = getUserId();
    if (!user_id) return { error: "Non authentifié" };
    const res = await API.get("profil/", { params: { user_id } });
    return res.data;
  } catch (err) {
    return { error: "Erreur profil" };
  }
};

export const updateProfil = async (data) => {
  try {
    const user_id = getUserId();
    if (!user_id) return { error: "Non authentifié" };
    const res = await API.put("profil/", { ...data, user_id });
    return res.data;
  } catch (err) {
    return { error: "Erreur mise à jour profil" };
  }
};
export const getSeances = async () => {
  try {
    const user_id = getUserId();
    if (!user_id) return { error: "Non authentifié" };
    const res = await API.get(`exercices/seances/${user_id}/`);
    return res.data;
  } catch (err) {
    return { error: "Erreur séances" };
  }
};