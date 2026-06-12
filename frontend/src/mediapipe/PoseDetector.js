let poseInstance = null;
let isInitializing = false;

function waitForPose(timeout = 10000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      if (window.Pose) {
        resolve(window.Pose);
      } else if (Date.now() - start > timeout) {
        reject(new Error("❌ window.Pose pas chargé après " + timeout + "ms"));
      } else {
        setTimeout(check, 100);
      }
    };
    check();
  });
}

export async function initPose(videoElement, onResults) {
  if (isInitializing || poseInstance) {
    console.warn("⚠️ Pose déjà en cours / initialisé, skip");
    return null;
  }

  isInitializing = true;

  let Pose;
  try {
    Pose = await waitForPose();
  } catch (err) {
    console.error(err.message);
    isInitializing = false;
    return null;
  }

  poseInstance = new Pose({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`,
  });

  poseInstance.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  poseInstance.onResults(onResults);

  try {
    await poseInstance.initialize();
    console.log("✅ Pose WASM initialisé");
  } catch (err) {
    console.error("❌ Erreur init WASM:", err);
    poseInstance = null;
    isInitializing = false;
    return null;
  }

  isInitializing = false;

  const interval = setInterval(async () => {
    if (
      poseInstance &&
      videoElement.readyState >= 2 &&
      videoElement.videoWidth > 0
    ) {
      try {
        await poseInstance.send({ image: videoElement });
      } catch (e) {
        console.warn("Frame skip:", e.message);
      }
    }
  }, 500);

  return () => {
    clearInterval(interval);
    poseInstance = null;
    isInitializing = false;
  };
}