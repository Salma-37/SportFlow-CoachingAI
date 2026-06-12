import React from "react";
import FeedbackBar from "./FeedbackBar";
import CoachVideo from "./CoachVideo";
import ReposScreen from "./ReposScreen";


export default function ExerciceSession({
  exerciceActuel,
  currentIndex,
  totalExercices,
  reps,
  feedback,
  phase,
  reposCountdown,
  exerciceSuivant,
  onPasserSuivant,
  CameraComponent,
   historiqueId,
  onRepDetectee,
  onFeedbackUpdate,
}) {
  if (phase === "termine") {
    return (
      <div style={styles.termineContainer}>
        <div style={styles.termineIcon}>🏆</div>
        <div style={styles.termineTitle}>Séance terminée !</div>
        <div style={styles.termineSub}>Excellent travail, continue comme ça !</div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      <FeedbackBar
        exerciceActuel={exerciceActuel}
        currentIndex={currentIndex}
        totalExercices={totalExercices}
        reps={reps}
        feedback={feedback}
      />

      <div style={styles.mainZone}>
        <div style={styles.cameraCol}>
          <div style={styles.colLabel}>Toi</div>
          {CameraComponent && (
      <CameraComponent
        exerciceActuel={exerciceActuel}
        historiqueId={historiqueId}        // 👈 ajouter
        onRepDetectee={onRepDetectee}
        onFeedbackUpdate={onFeedbackUpdate}
      />
    )}
        </div>

        <div style={styles.divider} />

        <div style={styles.coachCol}>
          <CoachVideo exerciceActuel={exerciceActuel} />
        </div>
      </div>

      <div style={styles.bottomBar}>
        <button style={styles.passBtn} onClick={onPasserSuivant}>
          {currentIndex + 1 >= totalExercices
            ? "Terminer la séance"
            : "Exercice suivant →"}
        </button>
      </div>

      {phase === "repos" && (
        <ReposScreen
          countdown={reposCountdown}
          exerciceSuivant={exerciceSuivant}
        />
      )}
    </div>
  );
}

const styles = {
  root: {
    width: "100%",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#0a0a16",
    overflow: "hidden",
    position: "relative",
  },
  mainZone: {
    flex: 1,
    display: "flex",
    flexDirection: "row",
    minHeight: 0,
  },
  cameraCol: {
    flex: 1,
    position: "relative",
    backgroundColor: "#0d0d1a",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  coachCol: {
    flex: 1,
    position: "relative",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  colLabel: {
    position: "absolute",
    top: 10,
    left: 12,
    backgroundColor: "rgba(30, 180, 100, 0.85)",
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    padding: "3px 10px",
    borderRadius: 4,
    zIndex: 2,
  },
  divider: {
    width: 2,
    backgroundColor: "#2d2d50",
  },
  bottomBar: {
    padding: "10px 20px",
    backgroundColor: "#0a0a16",
    borderTop: "1px solid #1e1e38",
    display: "flex",
    justifyContent: "flex-end",
  },
  passBtn: {
    backgroundColor: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px 24px",
    fontSize: 14,
    fontWeight: "700",
    cursor: "pointer",
    letterSpacing: "0.04em",
  },
  termineContainer: {
    width: "100%",
    height: "100vh",
    backgroundColor: "#0a0a16",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  termineIcon: { fontSize: 64 },
  termineTitle: { color: "#fff", fontSize: 28, fontWeight: "800" },
  termineSub: { color: "#a0a0c0", fontSize: 16 },
};
