import React, { useRef, useEffect } from "react";

export default function CoachVideo({ exerciceActuel }) {
  const videoRef = useRef(null);
  const videoUrl = exerciceActuel?.video;

  // Recharge la vidéo à chaque changement
  useEffect(() => {
    if (videoRef.current && videoUrl) {
      videoRef.current.load();
    }
  }, [videoUrl]);

  console.log(videoUrl);

  if (!exerciceActuel) return null;

  const hasVideo = !!videoUrl;

  return (
    <div style={styles.container}>
      <div style={styles.label}>Coach</div>

      {hasVideo ? (
        <video
          ref={videoRef}
          style={styles.video}
          autoPlay
          loop
          muted
          playsInline
        >
          <source src={videoUrl} type="video/mp4" />
          Votre navigateur ne supporte pas la vidéo.
        </video>
      ) : (
        <div style={styles.placeholder}>
          <div style={styles.placeholderIcon}>🏋️</div>
          <div style={styles.placeholderText}>
            {exerciceActuel.nom}
          </div>
          <div style={styles.placeholderSub}>
            Aucune vidéo disponible
          </div>
        </div>
      )}
    </div>
  );
}
const styles = {
  container: {
    flex: 1,
    position: "relative",
    backgroundColor: "#0d0d1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    minHeight: 0,
  },
  label: {
    position: "absolute",
    top: 10,
    left: 12,
    backgroundColor: "rgba(108, 99, 255, 0.85)",
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    padding: "3px 10px",
    borderRadius: 4,
    zIndex: 2,
  },
  video: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  placeholder: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  placeholderIcon: {
    fontSize: 40,
  },
  placeholderText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  placeholderSub: {
    color: "#555577",
    fontSize: 13,
  },
};
