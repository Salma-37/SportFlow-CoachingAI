import { useNavigate, useParams } from 'react-router-dom';
import React from "react";
import { useSeance } from "../../hooks/useSeance";
import ExerciceSession from "../../components/ExerciceSession";
import Entrainement from "./Entrainement";
/**
 * SeancePage
 *
 * Utilisation dans votre router :
 *   <SeancePage seanceId={1} />
 * ou via useParams si vous avez React Router :
 *   const { seanceId } = useParams();
 */
export default function SeancePage() {
  const { seanceId } = useParams();
  const {
    exercices,
    exerciceActuel,
     historiqueId,   
    currentIndex,
    phase,
    reps,
    feedback,
    reposCountdown,
    error,
    onRepDetectee,
    onFeedbackUpdate,
    passerAuSuivant,
    PHASES,
  } = useSeance(seanceId);

  // Exercice suivant (pour l'écran de repos)
  const exerciceSuivant = exercices[currentIndex + 1] || null;

  if (phase === PHASES.LOADING) {
    return (
      <div style={loadingStyle}>
        <div style={{ color: "#6c63ff", fontSize: 20, fontWeight: "700" }}>
          Chargement de la séance…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={loadingStyle}>
        <div style={{ color: "#ff6b6b", fontSize: 16 }}>Erreur : {error}</div>
      </div>
    );
  }

  return (
    <ExerciceSession
      exerciceActuel={exerciceActuel}
      currentIndex={currentIndex}
      totalExercices={exercices.length}
      reps={reps}
      feedback={feedback}
      phase={phase}
      reposCountdown={reposCountdown}
      exerciceSuivant={exerciceSuivant}
      onPasserSuivant={passerAuSuivant}
      CameraComponent={Entrainement}
            historiqueId={historiqueId}  
      onRepDetectee={onRepDetectee}
      onFeedbackUpdate={onFeedbackUpdate}
    />
  );
}

const loadingStyle = {
  width: "100vw",
  height: "100vh",
  backgroundColor: "#0a0a16",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
