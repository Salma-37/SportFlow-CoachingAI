class SquatCoach:
    def __init__(self, config):
        self.state = "up"
        self.count = 0

        # Seuils extrêmes (donnés par le config)
        self.min_angle = config["knee"]["min"]   # 80  (position basse réelle)
        self.max_angle = config["knee"]["max"]   # 145 (position haute réelle)
        self.ideal = config["knee"]["ideal"]     # 90

        # --- NOUVEAUX SEUILS POUR LA DÉTECTION D'ÉTAT ---
        # On descend en "down" quand l'angle devient inférieur à down_trigger
        # On remonte en "up" quand l'angle dépasse up_trigger
        self.down_trigger = self.min_angle + 20   # 100°
        self.up_trigger   = self.max_angle - 20   # 125°

        # Compteurs de confirmation (pour robustesse)
        self.down_confirm = 0
        self.up_confirm = 0

        # Flag pour éviter de recompter plusieurs fois la même répétition
        self.rep_completed = False

    def update(self, angles):
        knee = angles.get("knee", 0)

        feedback = "good"
        new_rep = False

        # --- Zones actives selon les nouveaux seuils ---
        # Zone "down" : on est suffisamment bas pour commencer ou rester en bas
        is_down_zone = knee <= self.down_trigger
        # Zone "up" : on est suffisamment haut pour remonter
        is_up_zone = knee >= self.up_trigger

        # --- Incrémentation/décrémentation des compteurs de confirmation ---
        if is_down_zone:
            self.down_confirm += 1
            self.up_confirm = 0
        elif is_up_zone:
            self.up_confirm += 1
            self.down_confirm = 0
        else:
            # Zone neutre : on réduit progressivement les compteurs
            self.down_confirm = max(0, self.down_confirm - 1)
            self.up_confirm = max(0, self.up_confirm - 1)

        # --- Changements d'état ---
        # Passage de UP → DOWN (après 2 confirmations)
        if self.state == "up" and self.down_confirm >= 1:
            self.state = "down"

        # Passage de DOWN → UP (après 2 confirmations) → on valide une répétition
        if self.state == "down" and self.up_confirm >= 1:
            self.state = "up"
            self.count += 1
            new_rep = True

        # --- Feedback utilisateur (basé sur l'angle idéal et l'état) ---
        if self.state == "up":
            # Si l'utilisateur est en phase "up" mais ne monte pas assez haut
            if not is_up_zone:
                feedback = "go lower"
            else:
                feedback = "good"
        else:  # state == "down"
            # En phase "down", s'il ne descend pas assez bas
            if not is_down_zone:
                feedback = "go up"
            else:
                feedback = "good"

        # Score : proximité par rapport à l'angle idéal (90°)
        score = round(max(0, 100 - abs(knee - self.ideal)))

        return {
            "state": self.state,
            "count": self.count,
            "feedback": feedback,
            "score": score,
            "new_rep": new_rep,
            "knee": knee,
        }
class JumpingJackCoach:
    def __init__(self, config):
        self.state = "closed"
        self.count = 0

        # Compteurs de confirmation
        self.open_confirm  = 0
        self.close_confirm = 0

    def update(self, angles):
        arms_up = angles.get("armsUp", False)

        feedback = "good"
        new_rep  = False

        is_open   = arms_up is True
        is_closed = arms_up is False

        if is_open:
            self.open_confirm  += 1
            self.close_confirm  = 0
        elif is_closed:
            self.close_confirm += 1
            self.open_confirm   = 0

        # closed → open (1 confirmation suffit car React envoie seulement au changement)
        if self.state == "closed" and self.open_confirm >= 1:
            self.state = "open"

        # open → closed → rep validée
        if self.state == "open" and self.close_confirm >= 1:
            self.state = "closed"
            self.count += 1
            new_rep = True

        # Feedback
        if self.state == "closed":
            feedback = "lève les bras !" if not is_open else "good"
        else:
            feedback = "baisse les bras !" if not is_closed else "good"

        score = 100 if is_open or is_closed else 60

        return {
            "state":    self.state,
            "count":    self.count,
            "feedback": feedback,
            "score":    score,
            "new_rep":  new_rep,
        }
class CurlBicepsCoach:
    def __init__(self, config):
        self.state = "up"      # ← départ bras tendu
        self.count = 0

        self.down_trigger = 70    # en dessous de 70° = bras bien fléchi
        self.up_trigger   = 130   # au dessus de 130° = bras bien tendu

        self.down_confirm = 0
        self.up_confirm   = 0

    def update(self, angles):
        elbow = angles.get("elbow", 0)
        is_down_zone = elbow <= self.down_trigger   # <= 70°
        is_up_zone   = elbow >= self.up_trigger     # >= 130°

        if is_down_zone:
            self.down_confirm += 1
            self.up_confirm = 0
        elif is_up_zone:
            self.up_confirm += 1
            self.down_confirm = 0
        else:
            self.down_confirm = max(0, self.down_confirm - 1)
            self.up_confirm   = max(0, self.up_confirm - 1)

        new_rep = False

        if self.state == "up" and self.down_confirm >= 1:
            self.state = "down"

        if self.state == "down" and self.up_confirm >= 1:
            self.state = "up"
            self.count += 1
            new_rep = True

        if self.state == "up":
            feedback = "good" if is_up_zone else "tends le bras !"
        else:
            feedback = "good" if is_down_zone else "fléchis plus !"

        if self.state == "down":
            score = round(max(0, min(100, (self.down_trigger - elbow) / self.down_trigger * 100)))
        else:
            score = round(max(0, min(100, (elbow - self.up_trigger) / (185 - self.up_trigger) * 100)))

        return {
            "state":    self.state,
            "count":    self.count,
            "feedback": feedback,
            "score":    score,
            "new_rep":  new_rep,
            "elbow":    elbow,
        }

class ShoulderPressCoach:
    def __init__(self, config):
        self.state = "down"
        self.count = 0

        self.min_angle = config.get("elbow", {}).get("min", 70)   # coudes fléchis (position basse)
        self.max_angle = config.get("elbow", {}).get("max", 170)  # bras tendus en haut
        self.ideal     = config.get("elbow", {}).get("ideal", 165)

        self.down_trigger = self.min_angle + 20   # ~90° : position basse confirmée
        self.up_trigger   = self.max_angle - 20   # ~150° : position haute confirmée

        self.down_confirm = 0
        self.up_confirm   = 0

    def update(self, angles):
        elbow = angles.get("elbow", 0)

        is_down_zone = elbow <= self.down_trigger
        is_up_zone   = elbow >= self.up_trigger

        if is_down_zone:
            self.down_confirm += 1
            self.up_confirm = 0
        elif is_up_zone:
            self.up_confirm += 1
            self.down_confirm = 0
        else:
            self.down_confirm = max(0, self.down_confirm - 1)
            self.up_confirm   = max(0, self.up_confirm - 1)

        new_rep = False

        if self.state == "down" and self.up_confirm >= 1:
            self.state = "up"
            self.count += 1   # ← compter ici
            new_rep = True

        if self.state == "up" and self.down_confirm >= 1:
            self.state = "down"
            # new_rep = True  ← retirer d'ici

        if self.state == "down":
            feedback = "good" if is_down_zone else "descends les coudes"
        else:
            feedback = "good" if is_up_zone else "pousse jusqu'en haut !"

        score = round(max(0, 100 - abs(elbow - self.ideal)))

        return {
            "state":    self.state,
            "count":    self.count,
            "feedback": feedback,
            "score":    score,
            "new_rep":  new_rep,
            "elbow":    elbow,
        }
    
class BasicJumpRopeCoach:
    def __init__(self, config):
        self.state = "ground"
        self.count = 0
        self.baseline_y = None
        
        # Calibration : on attend N frames stables avant de fixer le baseline
        self.calibration_frames = []
        self.calibration_needed = 15        # frames pour calibrer
        self.calibrated = False
        
        # Seuils avec hystérésis (en unités MediaPipe normalisées)
        self.threshold_enter_air = 0.10   # pour déclencher "en l'air"
        self.threshold_exit_air  = 0.08   # pour revenir "au sol"
        
        # EMA très lent — suit la dérive posturale, pas les sauts
        self.ema_alpha = 0.01               # était 0.05 → trop rapide

    def update(self, angles):
        hip_y = angles.get("hipY", None)
        if hip_y is None:
            return self._result(0, False, "position non détectée")

        # --- Phase de calibration ---
        if not self.calibrated:
            self.calibration_frames.append(hip_y)
            if len(self.calibration_frames) >= self.calibration_needed:
                self.baseline_y = sum(self.calibration_frames) / len(self.calibration_frames)
                self.calibrated = True
            return self._result(hip_y, False, "calibration...")

        # --- Mise à jour baseline très lente (dérive posturale uniquement) ---
        if self.state == "ground":
            self.baseline_y = self.baseline_y * (1 - self.ema_alpha) + hip_y * self.ema_alpha

        # --- Détection avec hystérésis ---
        # Y diminue quand on monte (MediaPipe)
        delta = self.baseline_y - hip_y  # positif si on est en l'air

        new_rep = False

        if self.state == "ground" and delta > self.threshold_enter_air:
            self.state = "air"

        elif self.state == "air" and delta < self.threshold_exit_air:
            self.state = "ground"
            self.count += 1
            new_rep = True

        feedback = "✅ bon saut !" if self.state == "air" else "saute !"

        return self._result(hip_y, new_rep, feedback)

    def _result(self, hip_y, new_rep, feedback):
        return {
            "state":    self.state,
            "count":    self.count,
            "feedback": feedback,
            "score":    100 if self.state == "air" else 0,
            "new_rep":  new_rep,
            "hipY":     hip_y,
        }