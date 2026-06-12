from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from .models import PerformanceAI,User,Exercice, PartieCorps, Seance, SeanceExercice, Categorie
class ExerciceSerializer(serializers.ModelSerializer):
    video = serializers.SerializerMethodField()

    class Meta:
        model = Exercice
        fields = "__all__"
    def get_video(self, obj):
        request = self.context.get("request")
        if obj.video and request:  # ← ajouter "and request"
            return request.build_absolute_uri(obj.video.url)
        return None
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id_user',
            'nom',
            'prenom',
            'email',
            'mot_de_passe',
            'age',
            'poids',
            'taille',
            'niveau',
            'date_inscription'
        ]
        extra_kwargs = {
            'mot_de_passe': {'write_only': True}
        }

    def create(self, validated_data):
        password = validated_data.pop('mot_de_passe')

        user = User(**validated_data)
        user.mot_de_passe = make_password(password)
        user.save()
        return user

class PerformanceAISerializer(serializers.ModelSerializer):
    class Meta:
        model = PerformanceAI
        fields = "__all__"
    
class CategorieSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Categorie
        fields = ['id', 'nom', 'description']


class PartieCorpsSerializer(serializers.ModelSerializer):
    class Meta:
        model  = PartieCorps
        fields = ['id', 'nom']



class SeanceExerciceSerializer(serializers.ModelSerializer):
    exercice = ExerciceSerializer(read_only=True)

    class Meta:
        model  = SeanceExercice
        fields = ['exercice', 'ordre', 'repos']


class SeanceSerializer(serializers.ModelSerializer):
    exercices_detail = SeanceExerciceSerializer(
        source='seanceexercice_set',
        many=True,
        read_only=True
    )

    class Meta:
        model  = Seance
        fields = [
            'id',
            'date_creation',
            'duree_estimee',
            'avec_equipement',
            'statut',
            'exercices_detail',
        ]