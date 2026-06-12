from rest_framework.decorators import api_view
from rest_framework.response import Response
from ..models import User
from ..serializers import UserSerializer
from django.contrib.auth.hashers import make_password
from django.contrib.auth.hashers import check_password

@api_view(['POST'])
def signup(request):
    data = request.data

    if not data.get('email'):
        return Response({"error": "email requis"}, status=400)

    if User.objects.filter(email=data['email']).exists():
        return Response({"error": "Email déjà utilisé"}, status=400)

    user = User.objects.create(
        nom=data.get('nom'),
        prenom=data.get('prenom'),
        email=data.get('email'),
        mot_de_passe=data.get('mot_de_passe'),
        age=data.get('age'),
        poids=data.get('poids'),
        taille=data.get('taille'),
        niveau=data.get('niveau'),
    )

    return Response({"message": user.mot_de_passe})


@api_view(['POST'])
def login(request):
    data = request.data

    try:
        user = User.objects.get(email=data['email'])
    except User.DoesNotExist:
        return Response({"error": "Email incorrect"}, status=400)

    if data['mot_de_passe'] != user.mot_de_passe:
        return Response({"error": "Mot de passe incorrect"}, status=400)

    return Response({
        "message": "Login success",
        "user": UserSerializer(user).data
    })