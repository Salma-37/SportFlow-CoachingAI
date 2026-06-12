let workoutMusic = null;
let restMusic = null;

export function initMusic() {
  workoutMusic = new Audio("./music.mp3");
  restMusic = new Audio("./reps.mp3");

  workoutMusic.loop = true;
  restMusic.loop = true;

  workoutMusic.volume = 0.2;
  restMusic.volume = 0.15;
}

export function playWorkoutMusic() {
  if (!workoutMusic) return;

  restMusic.pause();
  restMusic.currentTime = 0;

  workoutMusic.play();
}

export function playRestMusic() {
  if (!restMusic) return;

  workoutMusic.pause();
  workoutMusic.currentTime = 0;

  restMusic.play();
}

export function stopMusic() {
  workoutMusic?.pause();
  restMusic?.pause();

  workoutMusic.currentTime = 0;
  restMusic.currentTime = 0;
}