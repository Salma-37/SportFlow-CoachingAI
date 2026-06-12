from rest_framework.decorators import api_view
from rest_framework.response    import Response
from django.db.models           import Sum, Count, Q
from ..models import (
    User, HistoriqueSeance, Performance,
    PerformanceAI, Seance, Exercice, Categorie,
)


def get_user_from_request(request):
    """Lit user_id depuis les query params (GET) ou le body (POST)."""
    user_id = (
        request.query_params.get("user_id") or
        request.data.get("user_id")
    )
    if not user_id:
        return None, Response({"error": "user_id requis"}, status=400)
    try:
        return User.objects.get(id_user=user_id), None
    except User.DoesNotExist:
        return None, Response({"error": "Utilisateur introuvable"}, status=404)


# ══════════════════════════════════════════════════
#  DASHBOARD PRINCIPAL
# ══════════════════════════════════════════════════
@api_view(["GET"])
def dashboard(request):
    user, err = get_user_from_request(request)
    if err: return err

    # Stats globales
    stats = HistoriqueSeance.objects.filter(user=user).aggregate(
        total=Count("id"),
        terminees=Count("id", filter=Q(statut="terminé")),
        temps=Sum("duree_reelle"),
    )
    total     = stats["total"]     or 0
    terminees = stats["terminees"] or 0
    temps     = stats["temps"]     or 0
    taux      = round(terminees / total * 100, 1) if total > 0 else 0

    # 5 dernières séances
    historique = HistoriqueSeance.objects.filter(user=user).order_by(
        "-date_realisation"
    )[:5]

    # Performances par exercice (pour graphique progression)
    performances = (
        Performance.objects
        .filter(historique__user=user)
        .select_related("exercice", "historique")
        .order_by("historique__date_realisation")
    )

    return Response({
        "user": {
            "id_user":  user.id_user,
            "prenom":   user.prenom,
            "nom":      user.nom,
            "email":    user.email,
            "niveau":   user.niveau,
            "poids":    user.poids,
            "taille":   user.taille,
            "age":      user.age,
        },
        "stats": {
            "total_seances":     total,
            "seances_terminees": terminees,
            "temps_total_min":   temps,
            "taux_completion":   taux,
        },
        "historique": [
            {
                "id":               h.id,
                "seance_id":        h.seance_id,
                "date_realisation": h.date_realisation,
                "duree_reelle":     h.duree_reelle,
                "statut":           h.statut,
            }
            for h in historique
        ],
        "performances": [
            {
                "exercice":              p.exercice.nom,
                "repetitions_effectuees": p.repetitions_effectuees,
                "temps_effectue":        p.temps_effectue,
                "date":                  p.historique.date_realisation,
            }
            for p in performances
        ],
    })


# ══════════════════════════════════════════════════
#  HISTORIQUE COMPLET
# ══════════════════════════════════════════════════
@api_view(["GET"])
def historique(request):
    user, err = get_user_from_request(request)
    if err: return err

    hist = HistoriqueSeance.objects.filter(user=user).order_by("-date_realisation")

    return Response([
        {
            "id":               h.id,
            "seance_id":        h.seance_id,
            "date_realisation": h.date_realisation,
            "duree_reelle":     h.duree_reelle,
            "statut":           h.statut,
            "performances": [
                {
                    "exercice":               p.exercice.nom,
                    "repetitions_effectuees": p.repetitions_effectuees,
                    "temps_effectue":         p.temps_effectue,
                }
                for p in Performance.objects.filter(historique=h).select_related("exercice")
            ],
        }
        for h in hist
    ])


# ══════════════════════════════════════════════════
#  PERFORMANCES
# ══════════════════════════════════════════════════
@api_view(["GET"])
def performances(request):
    user, err = get_user_from_request(request)
    if err: return err

    perfs = (
        Performance.objects
        .filter(historique__user=user)
        .select_related("exercice", "historique")
        .order_by("historique__date_realisation")
    )

    return Response([
        {
            "exercice":               p.exercice.nom,
            "repetitions_effectuees": p.repetitions_effectuees,
            "temps_effectue":         p.temps_effectue,
            "date":                   p.historique.date_realisation,
        }
        for p in perfs
    ])


# ══════════════════════════════════════════════════
#  PROFIL
# ══════════════════════════════════════════════════
@api_view(["GET", "PUT"])
def profil(request):
    user, err = get_user_from_request(request)
    if err: return err

    if request.method == "GET":
        return Response({
            "id_user": user.id_user,
            "prenom":  user.prenom,
            "nom":     user.nom,
            "email":   user.email,
            "age":     user.age,
            "poids":   user.poids,
            "taille":  user.taille,
            "niveau":  user.niveau,
        })

    # PUT — mise à jour
    for field in ["prenom", "nom", "age", "poids", "taille", "niveau"]:
        val = request.data.get(field)
        if val is not None:
            setattr(user, field, val)
    user.save()
    return Response({"message": "Profil mis à jour"})