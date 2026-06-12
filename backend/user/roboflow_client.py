"""
RoboflowDetector — détection d'équipements sportifs via l'API Roboflow.

Stratégie de fiabilité :
  1. Seuil de confiance relevé à 0.55 (réduit les faux-positifs).
  2. Vote inter-modèles : un label n'est retenu que s'IL EST DÉTECTÉ
     par AU MOINS UN modèle avec confiance ≥ CONFIDENCE_THRESHOLD.
     Si plusieurs modèles le confirment, c'est encore mieux (score cumulé).
  3. Validation finale contre la DB via label_yolo_connus (liste passée
     depuis la vue) : on ne retourne QUE les labels présents dans la table
     `equipement`, jamais des classes inconnues.
  4. Logs détaillés pour chaque étape (debug facile).
"""

import requests
import base64
import logging
from django.conf import settings

logger = logging.getLogger(__name__)

# Seuil de confiance minimum par prédiction individuelle
CONFIDENCE_THRESHOLD = 0.55

# Si tu veux un vote strict (label accepté seulement si ≥ N modèles le détectent)
# Mets REQUIRED_MODEL_VOTES = 1 pour le mode "au moins un modèle suffit"
REQUIRED_MODEL_VOTES = 1


class RoboflowDetector:

    def __init__(self):
        self.api_key = settings.ROBOFLOW_API_KEY
        self.models = settings.ROBOFLOW_MODELS

    # ──────────────────────────────────────────────
    # Encode l'image en base64 pour l'API Roboflow
    # ──────────────────────────────────────────────
    def _encode_image(self, image_path: str) -> str:
        with open(image_path, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")

    # ──────────────────────────────────────────────
    # Appelle UN modèle Roboflow, retourne les labels
    # détectés avec leur confiance max par label.
    # ──────────────────────────────────────────────
    def _call_model(self, image_path: str, model_name: str, config: dict) -> dict:
        """
        Retourne un dict  { label_yolo: confiance_max }
        pour tous les labels détectés au-dessus du seuil.
        """
        project = config["project"]
        version = config["version"]
        url = f"https://detect.roboflow.com/{project}/{version}"
        image_data = self._encode_image(image_path)

        try:
            response = requests.post(
                url,
                params={"api_key": self.api_key},
                data=image_data,
                headers={"Content-Type": "application/x-www-form-urlencoded"},
                timeout=30,
            )
            response.raise_for_status()
            predictions = response.json().get("predictions", [])

            label_scores: dict[str, float] = {}
            labels_autorises = config.get("labels_autorises", [])
            for pred in predictions:
                label = pred.get("class", "").strip().lower()
                confidence = pred.get("confidence", 0.0)

                if labels_autorises and label not in labels_autorises:
                    logger.warning(
                        "[%s] Label '%s' rejeté — hors périmètre de ce modèle",
                        model_name, label
                    )
                    continue

                if confidence >= CONFIDENCE_THRESHOLD:
                    # On garde la confiance maximale si le label apparaît
                    # plusieurs fois dans la même image
                    label_scores[label] = max(label_scores.get(label, 0.0), confidence)

            logger.info(
                "[%s] Labels retenus (conf≥%.2f) : %s",
                model_name, CONFIDENCE_THRESHOLD, label_scores,
            )
            return label_scores

        except Exception as e:
            logger.error("[%s] Erreur appel modèle : %s", model_name, e)
            return {}

    # ──────────────────────────────────────────────
    # Analyse UNE image avec TOUS les modèles configurés.
    # Retourne les labels validés par vote inter-modèles.
    # ──────────────────────────────────────────────
    def detect_from_image(self, image_path: str) -> list[str]:
        """
        Retourne une liste de label_yolo détectés sur l'image,
        validés par au moins REQUIRED_MODEL_VOTES modèles.
        """
        logger.info("=== Analyse image : %s ===", image_path)

        # votes[label] = nombre de modèles qui l'ont détecté
        votes: dict[str, int] = {}
        # best_conf[label] = confiance max observée tous modèles confondus
        best_conf: dict[str, float] = {}

        for model_name, config in self.models.items():
            model_labels = self._call_model(image_path, model_name, config)
            for label, conf in model_labels.items():
                votes[label] = votes.get(label, 0) + 1
                best_conf[label] = max(best_conf.get(label, 0.0), conf)

        # Filtre par vote
        validated = [
            label for label, count in votes.items()
            if count >= REQUIRED_MODEL_VOTES
        ]

        logger.info(
            "Votes : %s → Labels validés (%d vote(s) requis) : %s",
            votes, REQUIRED_MODEL_VOTES, validated,
        )
        return validated

    # ──────────────────────────────────────────────
    # Point d'entrée principal : analyse TOUTES les
    # images, puis valide les labels contre la DB.
    # ──────────────────────────────────────────────
    def detect_all(
        self,
        image_paths: list[str],
        labels_db: list[str],
    ) -> dict:
        """
        Paramètres :
          image_paths — liste des chemins temporaires vers les images
          labels_db   — liste des label_yolo connus dans la table `equipement`

        Retourne un dict :
          {
            "detectes":    [...],   # labels trouvés ET présents en DB
            "non_reconnus": [...],  # labels trouvés mais absents de la DB
            "absents_db":  [...],   # labels DB demandés mais non détectés (info)
          }
        """
        raw_labels: set[str] = set()

        for path in image_paths:
            found = self.detect_from_image(path)
            raw_labels.update(found)

        # Normalise en minuscules pour la comparaison
        labels_db_lower = {lbl.strip().lower() for lbl in labels_db}
        raw_lower = {lbl.strip().lower() for lbl in raw_labels}

        detectes    = sorted(raw_lower & labels_db_lower)   # intersection
        non_reconnus = sorted(raw_lower - labels_db_lower)  # détectés mais inconnus DB

        logger.info(
            "Résultat final → détectés(DB) : %s | non reconnus : %s",
            detectes, non_reconnus,
        )
        return {
            "detectes": detectes,
            "non_reconnus": non_reconnus,
        }
