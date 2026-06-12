import React, { useEffect, useRef, useState } from "react";

// 🔊 Son de motivation via Web Audio API (pas de fichier externe nécessaire)
const motivations = [
  "Keep going!",
  "Yeeees!",
  "Nice!",
  "Good job!",
  "Excellent!",
  "Let's go!",
  "Amazing!",
  "Push!",
  "Strong!",
];

export function playMotivationVoice() {
  try {
    // éviter que plusieurs voix parlent en même temps
    window.speechSynthesis.cancel();

    const randomText =
      motivations[Math.floor(Math.random() * motivations.length)];

    const utterance = new SpeechSynthesisUtterance(randomText);

    utterance.lang = "en-US";
    utterance.pitch = 1.2;
    utterance.rate = 1;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.log("Speech error:", e);
  }
}
// Messages de motivation aléatoires
const MOTIVATION_MESSAGES = [
  "🔥 Parfait !",
  "💪 Continue !",
  "⚡ Au top !",
  "🏆 Excellent !",
  "🚀 Allez !",
  "✅ Bien joué !",
];

export default function FeedbackBar({
  exerciceActuel,
  currentIndex,
  totalExercices,
  reps,
  feedback,
}) {
  const progression =
    totalExercices > 0 ? (currentIndex / totalExercices) * 100 : 0;

  // État pour l'animation pop de rep
  const [popText, setPopText] = useState("");
  const [popVisible, setPopVisible] = useState(false);
  const prevRepsRef = useRef(reps);
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Déclencher l'animation uniquement quand reps augmente
    if (reps > prevRepsRef.current) {
      const msg =
        MOTIVATION_MESSAGES[
          Math.floor(Math.random() * MOTIVATION_MESSAGES.length)
        ];

      // Son
      playMotivationVoice();

      // Animation pop
      setPopText(msg);
      setPopVisible(false);

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      // Force re-render pour relancer l'animation CSS
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPopVisible(true);
          timeoutRef.current = setTimeout(() => setPopVisible(false), 1400);
        });
      });
    }
    prevRepsRef.current = reps;
  }, [reps]);

  return (
    <div style={styles.container}>
      {/* Ligne haut : nom exercice + progression */}
      <div style={styles.topRow}>
        <div style={styles.exerciceNom}>
          {exerciceActuel?.nom || "—"}
        </div>
        <div style={styles.progressionLabel}>
          {currentIndex + 1} / {totalExercices}
        </div>
      </div>

      {/* Barre de progression */}
      <div style={styles.progressBarBg}>
        <div
          style={{
            ...styles.progressBarFill,
            width: `${progression}%`,
          }}
        />
      </div>

      {/* Reps + Feedback + Pop animation */}
      <div style={styles.bottomRow}>
        {/* Bloc reps */}
        <div style={styles.repsBlock}>
          <span style={styles.repsNumber}>{reps}</span>
          <span style={styles.repsLabel}>reps</span>
        </div>

        {/* Zone feedback + pop */}
        <div style={styles.feedbackZone}>
          {/* Animation pop — apparaît au centre, monte et se place */}
          {popVisible && (
            <span style={styles.popMessage} key={reps}>
              {popText}
            </span>
          )}

          {/* Feedback texte normal */}
          <div style={styles.feedbackBlock}>
            {feedback ? (
              <span style={styles.feedbackText}>{feedback}</span>
            ) : (
              <span style={styles.feedbackPlaceholder}>En attente…</span>
            )}
          </div>
        </div>
      </div>

      {/* Style de l'animation injecté en JSX */}
      <style>{`
        @keyframes repPop {
          0%   { opacity: 0; transform: translateY(18px) scale(1.5); }
          20%  { opacity: 1; transform: translateY(0px) scale(1); }
          70%  { opacity: 1; transform: translateY(0px) scale(1); }
          100% { opacity: 0; transform: translateY(-24px) scale(0.85); }
        }
        .rep-pop-anim {
          animation: repPop 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    backgroundColor: "#111111",
    padding: "12px 18px",
    boxSizing: "border-box",
    position: "relative",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  exerciceNom: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 15,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  progressionLabel: {
    color: "#F5C400",
    fontSize: 13,
    fontWeight: "700",
  },
  progressBarBg: {
    width: "100%",
    height: 5,
    backgroundColor: "#2a2a2a",
    borderRadius: 3,
    marginBottom: 10,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#F5C400",
    borderRadius: 3,
    transition: "width 0.5s ease",
  },
  bottomRow: {
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  repsBlock: {
    display: "flex",
    alignItems: "baseline",
    gap: 5,
    backgroundColor: "#F5C400",
    borderRadius: 10,
    padding: "6px 16px",
    flexShrink: 0,
  },
  repsNumber: {
    color: "#111111",
    fontSize: 26,
    fontWeight: "900",
    lineHeight: 1,
  },
  repsLabel: {
    color: "#111111",
    fontSize: 11,
    fontWeight: "700",
    opacity: 0.7,
  },
  feedbackZone: {
    flex: 1,
    position: "relative",
    minHeight: 36,
    display: "flex",
    alignItems: "center",
  },
  popMessage: {
    position: "absolute",
    left: "50%",
    transform: "translateX(-50%)",
    fontSize: 20,
    fontWeight: "900",
    color: "#F5C400",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    zIndex: 10,
    className: "rep-pop-anim", // ne fonctionne pas en inline — voir <style> injecté
    // On applique l'animation via un style inline avec animationName
    animationName: "repPop",
    animationDuration: "1.4s",
    animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
    animationFillMode: "forwards",
  },
  feedbackBlock: {
    flex: 1,
  },
  feedbackText: {
    color: "#F5C400",
    fontSize: 14,
    fontWeight: "700",
  },
  feedbackPlaceholder: {
    color: "#444",
    fontSize: 13,
    fontStyle: "italic",
  },
};
