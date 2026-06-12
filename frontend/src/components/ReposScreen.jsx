import React from "react";

export default function ReposScreen({ countdown, exerciceSuivant, maxCountdown = 5}) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = countdown / maxCountdown;
  const strokeDashoffset = circumference * (1 - progress);

  // Couleur de l'anneau : jaune → orange → rouge selon le temps restant
  const ringColor =
    countdown > maxCountdown * 0.6
      ? "#F5C400"
      : countdown > maxCountdown * 0.3
      ? "#FF9800"
      : "#FF4444";

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        {/* Titre */}
        <div style={styles.title}>Repos</div>

        {/* Cercle countdown */}
        <svg width="140" height="140" style={{ display: "block" }}>
          {/* Track */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#222"
            strokeWidth="8"
          />
          {/* Anneau animé */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 70 70)"
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
          />
          {/* Chiffre */}
          <text
            x="70"
            y="70"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize="32"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            {countdown}
          </text>
        </svg>

        <div style={styles.subtitle}>secondes</div>

        {/* Prochain exercice */}
        {exerciceSuivant && (
          <div style={styles.nextBlock}>
            <div style={styles.nextLabel}>Prochain exercice</div>
            <div style={styles.nextNom}>
              {exerciceSuivant.exercice_nom || exerciceSuivant.nom || "—"}
            </div>
          </div>
        )}

        {/* Message motivant */}
        <div style={styles.motivMsg}>
          {countdown > 15
            ? "😮‍💨 Récupère bien…"
            : countdown > 5
            ? "🔥 Prépare-toi !"
            : "⚡ C'est parti !"}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.93)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 14,
    padding: "36px 52px",
    backgroundColor: "#111111",
    borderRadius: 18,
    border: "1px solid #2a2a2a",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  subtitle: {
    color: "#666",
    fontSize: 12,
    marginTop: -8,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
  },
  nextBlock: {
    marginTop: 4,
    textAlign: "center",
    padding: "12px 28px",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    border: "1px solid #2a2a2a",
  },
  nextLabel: {
    color: "#F5C400",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.12em",
    marginBottom: 4,
  },
  nextNom: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  motivMsg: {
    color: "#F5C400",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 4,
  },
};