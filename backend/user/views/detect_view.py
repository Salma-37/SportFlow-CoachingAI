"""
detect_view.py — Vue principale : upload images → détection équipements → génération séance.

Règles métier appliquées :
  1. DÉTECTION STRICTE
     • Seuls les label_yolo présents dans la table `equipement` sont retenus.
     • Si Roboflow renvoie un label inconnu, il est ignoré (loggué séparément).

  2. GÉNÉRATION SÉANCE (quand équipement(s) détecté(s))
     • Au moins 2 exercices de base (sans équipement), choisis dynamiquement
       depuis la DB (catégorie 'base' ou sans entrée dans exercice_equipement).
     • 1 exercice par équipement détecté (le mieux adapté au niveau de l'user).
     • Message "équipements détectés" toujours présent dans la réponse.

  3. FALLBACK (aucun équipement reconnu)
     • Message informatif clair.
     • Suggestions : séance sans équipement construite depuis la DB
       (exercices sans entrée dans exercice_equipement), filtrés par niveau.
     • L'user n'est jamais laissé sans réponse exploitable.
"""

import os
import logging
from datetime import datetime

from django.db import connection
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from user.roboflow_client import RoboflowDetector
from user.models import (
    User, Equipement, UserEquipement,
    Seance, SeanceExercice, Exercice, ExerciceEquipement,
)

logger = logging.getLogger(__name__)

# Répertoire temporaire cross-platform
TEMP_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "tmp_uploads")

# Nombre minimal d'exercices de base (sans équipement) dans chaque séance
MIN_BASE_EXERCISES = 2

# Nombre d'exercices par équipement détecté
EXERCISES_PER_EQUIPMENT = 1


class UploadAndDetectView(APIView):

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.detector = RoboflowDetector()
        self.max_images = getattr(settings, "DATA_UPLOAD_MAX_NUMBER_FILES", 5)

    # ──────────────────────────────────────────────────────────────────────
    # POST /detection/upload/
    # ──────────────────────────────────────────────────────────────────────
    def post(self, request):
        try:
            # ── 1. Validation des fichiers entrants ──────────────────────
            images = request.FILES.getlist("images")

            if not images:
                return Response(
                    {"error": "Aucune image fournie. Envoyez 1 à 5 images."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if len(images) > self.max_images:
                return Response(
                    {"error": f"Trop d'images. Maximum {self.max_images} autorisé(es)."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            max_size = getattr(settings, "FILE_UPLOAD_MAX_MEMORY_SIZE", 8 * 1024 * 1024)
            max_mb   = getattr(settings, "MAX_FILE_SIZE_MB", 8)
            for img in images:
                if img.size > max_size:
                    return Response(
                        {"error": f"Image '{img.name}' dépasse {max_mb} Mo."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if not img.content_type.startswith("image/"):
                    return Response(
                        {"error": f"'{img.name}' n'est pas une image valide."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

            # ── 2. Récupérer TOUS les label_yolo connus en DB ─────────────
            #    C'est LA source de vérité : seuls ces labels seront acceptés.
            labels_db = list(Equipement.objects.values_list("label_yolo", flat=True))
            if not labels_db:
                logger.warning("Table equipement vide — aucune détection possible.")

            # ── 3. Sauvegarder images en fichiers temporaires ─────────────
            os.makedirs(TEMP_DIR, exist_ok=True)
            temp_paths = []
            for img in images:
                temp_path = os.path.join(
                    TEMP_DIR, f"{datetime.now().timestamp()}_{img.name}"
                )
                with open(temp_path, "wb+") as dest:
                    for chunk in img.chunks():
                        dest.write(chunk)
                temp_paths.append(temp_path)

            # ── 4. Détection Roboflow + validation croisée DB ─────────────
            detection_result = self.detector.detect_all(temp_paths, labels_db)

            # Nettoyage fichiers temporaires
            for path in temp_paths:
                try:
                    os.remove(path)
                except OSError:
                    pass

            equipements_detectes = detection_result["detectes"]       # confirmés en DB
            labels_non_reconnus  = detection_result["non_reconnus"]   # info debug

            if labels_non_reconnus:
                logger.info(
                    "Labels détectés par Roboflow mais absents de la DB : %s",
                    labels_non_reconnus,
                )

            # ── 5. Récupérer l'utilisateur ────────────────────────────────
            id_user = request.data.get("id_user")
            niveau  = request.data.get("niveau", "Debutant")
            user_obj = None

            if id_user:
                try:
                    user_obj = User.objects.get(id_user=id_user)
                    if niveau:
                        user_obj.niveau = niveau
                        user_obj.save(update_fields=["niveau"])
                except User.DoesNotExist:
                    logger.warning("Utilisateur id=%s introuvable.", id_user)

            # ─────────────────────────────────────────────────────────────
            # CAS A : aucun équipement reconnu → fallback + suggestions
            # ─────────────────────────────────────────────────────────────
            if not equipements_detectes:
                suggestions = self._get_exercices_sans_equipement(niveau, limit=5)
                seance_fallback = None

                if user_obj and suggestions:
                    seance_fallback = self._creer_seance(
                        user_obj,
                        exercices_ids=[ex["id"] for ex in suggestions],
                        avec_equipement=False,
                    )

                return Response(
                    {
                        "success": False,
                        "code": "NO_EQUIPMENT_DETECTED",
                        "message": (
                            "Aucun équipement sportif n'a pu être identifié sur vos images. "
                            "Vérifiez que le matériel est bien visible et bien éclairé."
                        ),
                        # Suggestions : séance sans équipement construite depuis la DB
                        "suggestion_titre": "💡 Voici une séance sans équipement disponible pour vous :",
                        "exercices_suggeres": suggestions,
                        "seance": seance_fallback,
                        "nb_images_analysees": len(images),
                    },
                    status=status.HTTP_200_OK,   # 200 et non 422 : l'user reçoit quelque chose d'utile
                )

            # ─────────────────────────────────────────────────────────────
            # CAS B : équipement(s) détecté(s) → génération de la séance
            # ─────────────────────────────────────────────────────────────

            # Enregistrer les équipements de l'user en DB
            if user_obj:
                db_equipements = Equipement.objects.filter(
                    label_yolo__in=equipements_detectes
                )
                for eq in db_equipements:
                    UserEquipement.objects.get_or_create(
                        id_user=user_obj,
                        id_equipement=eq,
                        defaults={"image": "detect_upload", "detecte_par_ai": True},
                    )

            # Construire la liste des exercices de la séance
            exercices_ids_ordered = []

            # ── a) Exercices de BASE (sans équipement) — minimum MIN_BASE_EXERCISES
            base_exos = self._get_exercices_sans_equipement(niveau, limit=MIN_BASE_EXERCISES)
            base_ids  = [ex["id"] for ex in base_exos]
            exercices_ids_ordered.extend(base_ids)

            # ── b) 1 exercice par équipement détecté ──────────────────────
            exercices_par_equipement = {}  # { label_yolo: exercice_dict }
            for label in equipements_detectes:
                exo = self._get_meilleur_exercice_pour_equipement(label, niveau)
                if exo:
                    exercices_par_equipement[label] = exo
                    if exo["id"] not in exercices_ids_ordered:
                        exercices_ids_ordered.append(exo["id"])

            # ── c) Créer la séance en DB ───────────────────────────────────
            seance_json = None
            if user_obj and exercices_ids_ordered:
                seance_json = self._creer_seance(
                    user_obj,
                    exercices_ids=exercices_ids_ordered,
                    avec_equipement=True,
                )

            # ── d) Construire la réponse complète ─────────────────────────
            exercices_details = self._get_exercices_details(exercices_ids_ordered)

            return Response(
                {
                    "success": True,
                    # Message "équipements détectés" toujours présent
                    "message_detection": f"✅ Équipement(s) détecté(s) : {', '.join(equipements_detectes)}",
                    "equipements_detectes": equipements_detectes,
                    "nb_images_analysees": len(images),
                    # Décomposition de la séance générée
                    "exercices_base": base_exos,
                    "exercices_par_equipement": exercices_par_equipement,
                    "tous_les_exercices": exercices_details,
                    "nb_exercices_total": len(exercices_ids_ordered),
                    "seance": seance_json,
                },
                status=status.HTTP_200_OK,
            )

        except Exception as e:
            logger.exception("Erreur inattendue dans UploadAndDetectView.post")
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    # ══════════════════════════════════════════════════════════════════════
    # MÉTHODES PRIVÉES
    # ══════════════════════════════════════════════════════════════════════

    def _get_exercices_sans_equipement(self, niveau: str, limit: int = 5) -> list[dict]:
        """
        Retourne les exercices qui n'ont AUCUN équipement associé dans
        exercice_equipement, filtrés par niveau si possible.

        Base du choix :
          • Jointure LEFT OUTER sur exercice_equipement → WHERE ee.id IS NULL
            garantit qu'on ne retourne QUE des exercices "mains nues".
          • Tri par niveau correspondant en premier (CASE WHEN), puis par nom.
        """
        query = """
            SELECT
                e.id,
                e.nom,
                e.description,
                e.niveau_difficulte,
                e.duree_estimee,
                e.type,
                e.video,
                c.nom AS categorie_nom
            FROM exercice e
            LEFT JOIN exercice_equipement ee ON ee.exercice_id = e.id
            LEFT JOIN categorie c ON c.id = e.categorie_id
            WHERE ee.id IS NULL
            AND e.niveau_difficulte = %s
            ORDER BY e.nom
            LIMIT %s
        """
        with connection.cursor() as cursor:
            cursor.execute(query, [niveau, limit])
            columns = [col[0] for col in cursor.description]
            return [dict(zip(columns, row)) for row in cursor.fetchall()]

    def _get_meilleur_exercice_pour_equipement(
        self, label_yolo: str, niveau: str
    ) -> dict | None:
        """
        Retourne l'exercice le mieux adapté pour un équipement donné.

        Critère de sélection :
          • Correspondance exacte label_yolo (garantie : labels validés en amont).
          • Niveau de l'utilisateur prioritaire (CASE WHEN dans ORDER BY).
          • On prend le 1er résultat (LIMIT 1).
        """
        query = """
            SELECT
                e.id,
                e.nom,
                e.description,
                e.niveau_difficulte,
                e.duree_estimee,
                e.type,
                e.video,
                c.nom AS categorie_nom,
                eq.nom AS equipement_nom,
                eq.label_yolo
            FROM exercice e
            JOIN exercice_equipement ee ON ee.exercice_id = e.id
            JOIN equipement eq ON eq.id = ee.equipement_id
            LEFT JOIN categorie c ON c.id = e.categorie_id
            WHERE eq.label_yolo = %s
            ORDER BY
                CASE WHEN e.niveau_difficulte = %s THEN 0 ELSE 1 END,
                e.nom
            LIMIT 1
        """
        with connection.cursor() as cursor:
            cursor.execute(query, [label_yolo, niveau])
            columns = [col[0] for col in cursor.description]
            row = cursor.fetchone()
            return dict(zip(columns, row)) if row else None

    def _get_exercices_details(self, ids: list[int]) -> list[dict]:
        """Retourne les détails complets d'une liste d'exercices (ordre préservé)."""
        if not ids:
            return []
        placeholders = ", ".join(["%s"] * len(ids))
        query = f"""
            SELECT
                e.id,
                e.nom,
                e.description,
                e.niveau_difficulte,
                e.duree_estimee,
                e.type,
                e.video,
                c.nom AS categorie_nom
            FROM exercice e
            LEFT JOIN categorie c ON c.id = e.categorie_id
            WHERE e.id IN ({placeholders})
        """
        with connection.cursor() as cursor:
            cursor.execute(query, ids)
            columns = [col[0] for col in cursor.description]
            rows = {row[0]: dict(zip(columns, row)) for row in cursor.fetchall()}
        # Préserve l'ordre défini par ids
        return [rows[i] for i in ids if i in rows]

    def _creer_seance(
        self, user_obj: User, exercices_ids: list[int], avec_equipement: bool
    ) -> dict | None:
        """
        Crée une Seance + SeanceExercice en base.
        Retourne { id_seance, nombre_exercices } ou None en cas d'erreur.
        """
        try:
            seance = Seance.objects.create(
                user=user_obj,
                statut="en_attente",
                avec_equipement=avec_equipement,
            )
            created = 0
            for ordre, ex_id in enumerate(exercices_ids, start=1):
                try:
                    ex = Exercice.objects.get(id=ex_id)
                    SeanceExercice.objects.create(
                        seance=seance,
                        exercice=ex,
                        ordre=ordre,
                    )
                    created += 1
                    logger.debug("Exercice '%s' (id=%d) ajouté ordre=%d", ex.nom, ex_id, ordre)
                except Exercice.DoesNotExist:
                    logger.warning("Exercice id=%d introuvable, ignoré.", ex_id)

            logger.info("Séance id=%d créée avec %d exercices.", seance.id, created)
            return {"id_seance": seance.id, "nombre_exercices": created}
        except Exception as e:
            logger.error("Erreur création séance : %s", e)
            return None


# ──────────────────────────────────────────────────────────────────────────────
# Vues secondaires (inchangées fonctionnellement, mais refactorisées)
# ──────────────────────────────────────────────────────────────────────────────

class ExercicesByEquipementView(APIView):

    def get(self, request, label_yolo):
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT DISTINCT
                        e.id, e.nom, e.description,
                        e.niveau_difficulte, e.duree_estimee, e.type,
                        c.nom AS categorie_nom
                    FROM exercice e
                    JOIN exercice_equipement ee ON e.id = ee.exercice_id
                    JOIN equipement eq ON eq.id = ee.equipement_id
                    LEFT JOIN categorie c ON c.id = e.categorie_id
                    WHERE eq.label_yolo = %s
                    ORDER BY e.nom
                    """,
                    [label_yolo],
                )
                columns = [col[0] for col in cursor.description]
                exercices = [dict(zip(columns, row)) for row in cursor.fetchall()]

            return Response(
                {"equipement": label_yolo, "nb_exercices": len(exercices), "exercices": exercices}
            )
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RoboflowStatusView(APIView):

    def get(self, request):
        try:
            import requests as req
            response = req.get(
                "https://api.roboflow.com",
                params={"api_key": settings.ROBOFLOW_API_KEY},
                timeout=10,
            )
            return Response(
                {
                    "roboflow_api": "accessible" if response.status_code == 200 else "erreur",
                    "models_configures": list(settings.ROBOFLOW_MODELS.keys()),
                    "max_images_upload": getattr(settings, "MAX_UPLOAD_IMAGES", 5),
                }
            )
        except Exception as e:
            return Response({"roboflow_api": "inaccessible", "error": str(e)})
