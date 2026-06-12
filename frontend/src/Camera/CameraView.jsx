import { useRef, useEffect } from "react";

export default function CameraView({ videoRef }) {
  const internalRef = useRef(null);
  const ref = videoRef || internalRef;

  useEffect(() => {
    async function startCamera() {
      try {

        await navigator.mediaDevices.getUserMedia({ video: true });

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === "videoinput");

        console.log("📷 Cameras détectées:", videoInputs.map((d) => d.label));

        const integrated = videoInputs.find((d) => {
          const label = d.label.toLowerCase();
          return (
            label.includes("integrated") ||
            label.includes("built-in") ||
            label.includes("facetime") ||
            label.includes("internal") ||
            label.includes("webcam")
          );
        });

        const selectedCam = integrated || videoInputs[0];

        if (!selectedCam) {
          console.error("❌ Aucune caméra trouvée");
          return;
        }

        console.log("✅ Caméra sélectionnée:", selectedCam.label);

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            deviceId: { exact: selectedCam.deviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (ref.current) {
          ref.current.srcObject = stream;
        }
      } catch (err) {
        console.error("❌ CAMERA ERROR:", err);
      }
    }

    startCamera();

    return () => {
      if (ref.current?.srcObject) {
        ref.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
        borderRadius: "0",
      }}
    />
  );
}