from .coach_engine import SquatCoach, JumpingJackCoach, CurlBicepsCoach, ShoulderPressCoach,BasicJumpRopeCoach

class CoachFactory:
    @staticmethod
    def create(exercise_name, config):
        name = exercise_name.strip().lower()

        if "squat" in name:
            return SquatCoach(config)

        if any(k in name for k in ("jumping jack", "écart")):
            return JumpingJackCoach(config)

        if any(k in name for k in ("curl biceps", "bicep curl", "resistance band curl", "élastique biceps","resistance band row")):
            return CurlBicepsCoach(config)

        if any(k in name for k in ("shoulder press", "développé épaules", "presse épaules")):
            return ShoulderPressCoach(config)
        if any(k in name for k in ("jump rope", "corde à sauter","corde")):
              return BasicJumpRopeCoach(config)

        print(f"⚠️ Exercice '{exercise_name}' non supporté par le coach IA")
        return None