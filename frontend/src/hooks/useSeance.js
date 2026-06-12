import { useState, useEffect, useCallback } from "react";
import axios from "axios";

import {
  initMusic,
  playWorkoutMusic,
  playRestMusic,
  stopMusic,
} from "../../music";

const PHASES = {
  LOADING:  "loading",
  EXERCICE: "exercice",
  REPOS:    "repos",
  TERMINE:  "termine",
};

/* ── Récupère id_user depuis localStorage ── */
function getUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return user?.id_user || null;
  } catch {
    return null;
  }
}

export function useSeance(seanceId) {
  const [exercices,         setExercices]         = useState([]);
  const [currentIndex,      setCurrentIndex]      = useState(0);
  const [exerciceDetail,    setExerciceDetail]     = useState(null);
  const [phase,             setPhase]             = useState(PHASES.LOADING);
  const [reps,              setReps]              = useState(0);
  const [feedback,          setFeedback]          = useState("");
  const [historiqueId,      setHistoriqueId]      = useState(null);
  const [reposCountdown,    setReposCountdown]    = useState(0);
  const [exerciseCountdown, setExerciseCountdown] = useState(5);
  const [error,             setError]             = useState(null);

  useEffect(() => { initMusic(); }, []);

  const fetchExerciceDetail = useCallback(async (id) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/exercice/${id}/`);
      setExerciceDetail(res.data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const user_id = getUserId();       

        if (!user_id) {
          setError("Utilisateur non connecté");
          return;
        }

           if (!seanceId) {
        console.warn("⚠️ seanceId manquant, attente...");
        return; // ← ne pas lancer le fetch si undefined
      }
        const historiqueRes = await axios.post(
          "http://127.0.0.1:8000/start-seance/",
          { seance_id: seanceId, user_id }   // 👈 AJOUT 2 : envoyer user_id
        );
           console.log("🎯 seanceId:", seanceId); // ← ajouter ici

        setHistoriqueId(historiqueRes.data.historique_id);

        const res = await axios.get(
          `http://127.0.0.1:8000/seance/${seanceId}/exercices/`
        );

        const sorted = [...res.data].sort((a, b) => a.ordre - b.ordre);
        setExercices(sorted);
        setPhase(PHASES.EXERCICE);

        if (sorted.length > 0) {
          setCurrentIndex(0);
          fetchExerciceDetail(sorted[0].exercice_id);
        }

      } catch (err) {
        setError(err.message);
      }
    }

    fetchData();
  }, [seanceId, fetchExerciceDetail]);

  const exerciceActuel = exerciceDetail;

  const onRepDetectee = useCallback((newFeedback = "") => {
    setReps((prev) => prev + 1);
    setFeedback(newFeedback);
  }, []);

  const onFeedbackUpdate = useCallback((newFeedback) => {
    setFeedback(newFeedback);
  }, []);

  const passerAuSuivant = useCallback(() => {
    if (!exerciceActuel) return;

    const dureeRepos = exerciceActuel.repos || 5;

    setPhase(PHASES.REPOS);
    playRestMusic();
    setReposCountdown(dureeRepos);

    const interval = setInterval(() => {
      setReposCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);

          const nextIndex = currentIndex + 1;

          if (nextIndex >= exercices.length) {
            axios.post("http://127.0.0.1:8000/finish-seance/", {
              historique_id: historiqueId,
              duree: 30 * exercices.length,
            });
            setPhase(PHASES.TERMINE);
            stopMusic();
            return 0;
          }

          setCurrentIndex(nextIndex);
          setReps(0);
          setFeedback("");
          fetchExerciceDetail(exercices[nextIndex].exercice_id);
          setPhase(PHASES.EXERCICE);
          playWorkoutMusic();
          return 0;
        }

        return prev - 1;
      });
    }, 1000);
  }, [exerciceActuel, currentIndex, exercices, historiqueId, fetchExerciceDetail]);

  useEffect(() => {
    if (phase !== PHASES.EXERCICE) return;

    playWorkoutMusic();
    setExerciseCountdown(30);

    const interval = setInterval(() => {
      setExerciseCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          passerAuSuivant();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, currentIndex, passerAuSuivant]);

  return {
    exercices,
    exerciceActuel,
    currentIndex,
    phase,
    historiqueId,
    reps,
    feedback,
    reposCountdown,
    exerciseCountdown,
    error,
    onRepDetectee,
    onFeedbackUpdate,
    passerAuSuivant,
    PHASES,
  };
}