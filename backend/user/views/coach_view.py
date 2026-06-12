from rest_framework.decorators import api_view
from rest_framework.response import Response
from ..models import HistoriqueSeance, Exercice, PostureReference, PerformanceAI
from user.coach.factory import CoachFactory

coach_instances = {}

@api_view(['POST'])
def update_coach(request):
    exercice_id   = request.data.get("exercice_id")
    historique_id = request.data.get("historique_id")
    angles        = request.data.get("angles")

    if not exercice_id or not angles:
        return Response({"error": "missing data"}, status=400)
    if not historique_id:
        return Response({"error": "historique_id manquant"}, status=400)

    exercice_id   = int(exercice_id)
    historique_id = int(historique_id)

    try:
        exercice   = Exercice.objects.get(id=exercice_id)
        historique = HistoriqueSeance.objects.get(id=historique_id)
    except Exercice.DoesNotExist:
        return Response({"error": "exercice not found"}, status=404)
    except HistoriqueSeance.DoesNotExist:
        return Response({"error": "historique not found"}, status=404)

    # PostureReference optionnelle — config peut être None
    try:
        posture = PostureReference.objects.get(exercice=exercice)
        config  = posture.angles_attendus or {}
    except PostureReference.DoesNotExist:
        config = {}

    coach_key = (historique_id, exercice_id)
    if coach_key not in coach_instances:
        coach = CoachFactory.create(exercice.nom, config)
        if coach is None:
            return Response({
                "feedback": f"Exercice '{exercice.nom}' non supporté par le coach",
                "new_rep": False,
                "count": 0,
                "score": 0
            })
        coach_instances[coach_key] = coach

    coach  = coach_instances[coach_key]
    result = coach.update(angles)

    if result["new_rep"]:
        PerformanceAI.objects.create(
            historique=historique,
            exercice=exercice,
            repetition=result["count"],
            score=result["score"],
            feedback=result["feedback"]
        )

    return Response(result)