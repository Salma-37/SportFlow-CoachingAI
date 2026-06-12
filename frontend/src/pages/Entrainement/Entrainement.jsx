import { useRef, useEffect } from "react";
import CameraView from "../../Camera/CameraView";
import { initPose } from "../../mediapipe/PoseDetector";
import { extractAngles } from "../../mediapipe/angleCalculator";
import { sendToBackend, resetAngles } from "../../services/api"
export default function Entrainement({ exerciceActuel,  historiqueId, onRepDetectee, onFeedbackUpdate }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Refs — Mediapipe lit toujours la dernière valeur sans redémarrer
  const exerciceRef   = useRef(exerciceActuel);
  const onRepRef      = useRef(onRepDetectee);
  const onFeedbackRef = useRef(onFeedbackUpdate);

useEffect(() => {
  exerciceRef.current = exerciceActuel;
  resetAngles();
}, [exerciceActuel]);
  useEffect(() => { onRepRef.current      = onRepDetectee;    }, [onRepDetectee]);
  useEffect(() => { onFeedbackRef.current = onFeedbackUpdate; }, [onFeedbackUpdate]);
const historiqueRef = useRef(historiqueId);
useEffect(() => { historiqueRef.current = historiqueId; }, [historiqueId]);
  // Mediapipe démarre UNE seule fois
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let stopPose = null;

    const handleLoadedData = async () => {
      stopPose = await initPose(video, (results) => {
        if (!results.poseLandmarks) return;

        const exercice = exerciceRef.current;
        if (!exercice) return; // attend que le fetch soit terminé

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        canvas.width  = video.videoWidth  || 1280;
        canvas.height = video.videoHeight || 720;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        results.poseLandmarks.forEach((lm) => {
          ctx.beginPath();
          ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 6, 0, 2 * Math.PI);
          ctx.fillStyle = "#F5C400";
          ctx.fill();
        });

        const angles = extractAngles(results.poseLandmarks, exercice);
        if (!angles) return;

        

        sendToBackend({
          exercice_id: exercice.id ?? exercice.exercice_id,
          historique_id: historiqueRef.current,
          angles,
        }).then((result) => {
          if (!result) return;
          console.log("✅ Backend:", JSON.stringify(result));  // ← JSON.stringify pour tout voir
          console.log("📐 Angles:", JSON.stringify(angles));   // ← voir armsUp true/false
                  console.log("🏋️ Coach:", result);
          if (result.feedback) onFeedbackRef.current?.(result.feedback);
          if (result.new_rep)  onRepRef.current?.(result.feedback);
        });
      });
    };

    if (video.readyState >= 2) {
      handleLoadedData();
    } else {
      video.addEventListener("loadeddata", handleLoadedData);
    }

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      if (stopPose) stopPose();
    };
  }, []); // [] — les refs gèrent les changements d'exercice

  return (
    <div style={styles.wrapper}>
      <CameraView videoRef={videoRef} />
      <canvas ref={canvasRef} style={styles.canvas} />
    </div>
  );
}

const styles = {
  wrapper: {
    position: "relative",
    width: "100%",
    height: "100%",
    backgroundColor: "#111",
    overflow: "hidden",
  },
  canvas: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none",
  },
};
