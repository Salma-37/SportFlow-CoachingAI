from rest_framework.decorators import api_view
from rest_framework.response import Response
from ..models import HistoriqueSeance,User,Seance,Performance,PerformanceAI

@api_view(['POST'])
def start_seance(request):
    seance_id = request.data.get("seance_id")
    user_id   = request.data.get("user_id")  # 👈 envoyé depuis le frontend

    if not user_id:
        return Response({"error": "user_id requis"}, status=400)

    try:
        seance = Seance.objects.get(id=seance_id)
        user   = User.objects.get(id_user=user_id)
    except Seance.DoesNotExist:
        return Response({"error": "Séance introuvable"}, status=404)
    except User.DoesNotExist:
        return Response({"error": "Utilisateur introuvable"}, status=404)

    historique = HistoriqueSeance.objects.create(
        seance=seance,
        user=user,
        statut="en cours"
    )

    return Response({"historique_id": historique.id})

@api_view(['POST'])
def finish_seance(request):
    historique_id = request.data.get("historique_id")
    duree         = request.data.get("duree")

    try:
        historique = HistoriqueSeance.objects.get(id=historique_id)
    except HistoriqueSeance.DoesNotExist:
        return Response({"error": "Historique introuvable"}, status=404)

    # 1. Mettre à jour l'historique
    historique.statut      = "terminé"
    historique.duree_reelle = duree
    historique.save()

    # 2. Agréger PerformanceAI → Performance (1 ligne par exercice)
    from django.db.models import Count, Avg
    perfs_ai = PerformanceAI.objects.filter(historique=historique)

    exercice_ids = perfs_ai.values_list('exercice', flat=True).distinct()

    for exercice_id in exercice_ids:
        reps_exercice = perfs_ai.filter(exercice_id=exercice_id)
        total_reps    = reps_exercice.count()
        temps         = total_reps * 3  # ~3 secondes par rep, ajuste selon ton besoin

        Performance.objects.create(
            historique=historique,
            exercice_id=exercice_id,
            repetitions_effectuees=total_reps,
            temps_effectue=temps
        )

    return Response({"message": "Séance terminée", "exercices_enregistres": len(exercice_ids)})
