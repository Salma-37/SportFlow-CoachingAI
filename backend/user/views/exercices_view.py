from rest_framework.decorators import api_view
from rest_framework.response import Response
from ..models import  Exercice, HistoriqueSeance, PartieCorps, Seance, SeanceExercice,Categorie,User
from ..serializers import ExerciceSerializer,CategorieSerializer,PartieCorpsSerializer,SeanceSerializer
from rest_framework import status

@api_view(['GET'])
def get_seance_exercices(request, seance_id):
    seance_exercices = SeanceExercice.objects.filter(seance_id=seance_id)

    data = [
        {
            "exercice_id": item.exercice.id,
            "exercice_nom": item.exercice.nom,
            "ordre": item.ordre,
            "repos": item.repos
        }
        for item in seance_exercices
    ]

    return Response(data)


@api_view(["GET"])
def exercice_detail(request, pk):
    exercice = Exercice.objects.get(id=pk)
    serializer = ExerciceSerializer(exercice, context={"request": request})
    return Response(serializer.data)

@api_view(['GET'])
def liste_exercices(request):
    exercices = Exercice.objects.all()

    categorie = request.GET.get('type')
    if categorie:
        exercices = exercices.filter(categorie__nom__iexact=categorie)

    niveau = request.GET.get('niveau')
    if niveau:
        exercices = exercices.filter(niveau_difficulte__iexact=niveau)

    search = request.GET.get('search')
    if search:
        exercices = exercices.filter(nom__icontains=search)
    
    serializer = ExerciceSerializer(exercices, many=True, context={'request': request})  # ← ajouter context
    return Response(serializer.data)

@api_view(['GET'])
def detail_exercice(request, pk):
    try:
        exercice = Exercice.objects.get(pk=pk)
    except Exercice.DoesNotExist:
        return Response({'error': 'Exercice non trouvé'}, status=404)
    return Response(ExerciceSerializer(exercice, context={'request': request}).data)  # ← ajouter context

@api_view(['GET'])
def liste_categories(request):
    """GET /api/exercices/categories/"""
    categories = Categorie.objects.all()
    return Response(CategorieSerializer(categories, many=True).data)


@api_view(['GET'])
def liste_parties_corps(request):
    """GET /api/exercices/parties/"""
    parties = PartieCorps.objects.all()
    return Response(PartieCorpsSerializer(parties, many=True).data)
@api_view(['POST'])
def creer_seance(request):
    user_id      = request.data.get('user_id')
    exercice_ids = request.data.get('exercice_ids', [])
    duree        = request.data.get('duree_estimee', None)

    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response({'error': 'Utilisateur non trouvé'}, status=status.HTTP_404_NOT_FOUND)

    # Créer la séance
    seance = Seance.objects.create(
        user=user,
        duree_estimee=duree,
        statut='en_attente'
    )

    # Ajouter les exercices
    exercices_ajoutes = 0
    for ordre, ex_id in enumerate(exercice_ids, start=1):
        try:
            exercice = Exercice.objects.get(pk=ex_id)
            SeanceExercice.objects.create(
                seance=seance,
                exercice=exercice,
                ordre=ordre
            )
            exercices_ajoutes += 1
            print(f"✅ Exercice {exercice.nom} ajouté à la séance {seance.id}")
        except Exercice.DoesNotExist:
            print(f"❌ Exercice {ex_id} non trouvé")

    print(f"✅ Séance {seance.id} créée avec {exercices_ajoutes} exercices")

    return Response({
        'message': 'Séance créée avec succès !',
        'id_seance': seance.id,
        'nombre_exercices': exercices_ajoutes
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def seances_user(request, user_id):
    """GET /api/exercices/seances/1/ → toutes les séances d'un utilisateur"""
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response({'error': 'Utilisateur non trouvé'}, status=status.HTTP_404_NOT_FOUND)

    seances = Seance.objects.filter(user=user).order_by('-date_creation')
    return Response(SeanceSerializer(seances, many=True).data)
