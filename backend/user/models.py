from django.db import models


class User(models.Model):
    id_user = models.AutoField(primary_key=True)
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    mot_de_passe = models.TextField()
    age = models.IntegerField(null=True, blank=True)
    poids = models.FloatField(null=True, blank=True)
    taille = models.FloatField(null=True, blank=True)
    niveau = models.CharField(max_length=50, null=True, blank=True)
    date_inscription = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'users'


class Categorie(models.Model):
    nom = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'categorie'


class PartieCorps(models.Model):
    nom = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)  # champ ajouté par l'équipe exercice

    class Meta:
        db_table = 'partie_corps'


class Exercice(models.Model):
    NIVEAUX = [
        ('Débutant', 'Débutant'),
        ('Intermédiaire', 'Intermédiaire'),
        ('Avancé', 'Avancé'),
    ]
    nom = models.CharField(max_length=150)
    description = models.TextField(null=True, blank=True)
    niveau_difficulte = models.CharField(max_length=50, choices=NIVEAUX, null=True, blank=True)
    duree_estimee = models.IntegerField(null=True, blank=True)
    type = models.CharField(max_length=50, null=True, blank=True)
    video = models.FileField(upload_to="exercices/", null=True, blank=True)  # version ton app
    categorie = models.ForeignKey(Categorie, on_delete=models.CASCADE, related_name='exercices_liste')
    parties_corps = models.ManyToManyField(
        PartieCorps,
        through='ExercicePartieCorps',
        related_name='exercices'
    )

    class Meta:
        db_table = 'exercice'


class ExercicePartieCorps(models.Model):
    exercice = models.ForeignKey(Exercice, on_delete=models.CASCADE, null=True)
    partie = models.ForeignKey(PartieCorps, on_delete=models.CASCADE, null=True)

    class Meta:
        db_table = 'exercice_partie_corps'
        unique_together = ('exercice', 'partie')


class PostureReference(models.Model):
    exercice = models.OneToOneField(Exercice, on_delete=models.CASCADE)
    description = models.TextField(null=True, blank=True)
    angles_attendus = models.JSONField(null=True, blank=True)
    points_corporels = models.JSONField(null=True, blank=True)

    class Meta:
        db_table = 'posture_reference'


class Seance(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='seances')
    date_creation = models.DateTimeField(auto_now_add=True)
    duree_estimee = models.IntegerField(null=True, blank=True)
    avec_equipement = models.BooleanField(default=False)
    statut = models.CharField(max_length=50, null=True, blank=True)

    class Meta:
        db_table = 'seance'


class SeanceExercice(models.Model):
    seance = models.ForeignKey(Seance, on_delete=models.CASCADE)
    exercice = models.ForeignKey(Exercice, on_delete=models.CASCADE)
    ordre = models.IntegerField(null=True, blank=True)
    repos = models.IntegerField(null=True, blank=True)

    class Meta:
        db_table = 'seance_exercice'
        unique_together = ('seance', 'exercice')


class HistoriqueSeance(models.Model):
    seance = models.ForeignKey(Seance, on_delete=models.CASCADE, null=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    date_realisation = models.DateTimeField(auto_now_add=True)
    duree_reelle = models.IntegerField(null=True, blank=True)
    statut = models.CharField(max_length=50, null=True, blank=True)

    class Meta:
        db_table = 'historique_seance'


class Performance(models.Model):
    historique = models.ForeignKey(HistoriqueSeance, on_delete=models.CASCADE)
    exercice = models.ForeignKey(Exercice, on_delete=models.CASCADE)
    repetitions_effectuees = models.IntegerField(null=True, blank=True)
    temps_effectue = models.IntegerField(null=True, blank=True)

    class Meta:
        db_table = 'performance'


class PerformanceAI(models.Model):
    historique = models.ForeignKey(HistoriqueSeance, on_delete=models.CASCADE)
    exercice = models.ForeignKey(Exercice, on_delete=models.CASCADE)
    repetition = models.IntegerField()
    score = models.FloatField()
    feedback = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'performance_ai'

class Equipement(models.Model):
    nom = models.CharField(max_length=100)
    label_yolo = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'equipement'

    def __str__(self):
        return self.nom


class UserEquipement(models.Model):
    id_user = models.ForeignKey(User, on_delete=models.CASCADE)
    id_equipement = models.ForeignKey(Equipement, on_delete=models.CASCADE)
    image = models.CharField(max_length=255, null=True, blank=True)
    detecte_par_ai = models.BooleanField(default=False)

    class Meta:
        db_table = 'user_equipement'

class ImageDetection(models.Model):
    image = models.ImageField(upload_to='detections/%Y/%m/%d/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    detected_equipements = models.JSONField(blank=True, null=True)
    
    class Meta:
        db_table = 'image_detection'
        managed = True
    
    def __str__(self):
        return f"Detection #{self.id}"
class ExerciceEquipement(models.Model):
    exercice = models.ForeignKey(Exercice, on_delete=models.CASCADE)
    equipement = models.ForeignKey(Equipement, on_delete=models.CASCADE)

    class Meta:
        db_table = 'exercice_equipement'
        unique_together = ('exercice', 'equipement')