from django.core.management.base import BaseCommand
from user.models import User, Seance, SeanceExercice, Exercice


class Command(BaseCommand):
    help = "Crée une séance par défaut avec les exercices de test"

    def add_arguments(self, parser):
        parser.add_argument(
            '--user-id',
            type=int,
            default=None,
            help="ID du user (id_user). Si omis, utilise le premier user trouvé."
        )

    def handle(self, *args, **options):
        # ── 1. Trouver le user ────────────────────────────────────────────
        user_id = options['user_id']
        if user_id:
            try:
                user = User.objects.get(id_user=user_id)
            except User.DoesNotExist:
                self.stderr.write(self.style.ERROR(f"❌ User {user_id} introuvable."))
                return
        else:
            user = User.objects.first()
            if not user:
                self.stderr.write(self.style.ERROR(
                    "❌ Aucun user en base. Créez d'abord un user."
                ))
                return

        self.stdout.write(f"👤 User : {user.prenom} {user.nom} (id={user.id_user})")

        # ── 2. Vérifier que les exercices existent ────────────────────────
        exercices = Exercice.objects.all()
        if not exercices.exists():
            self.stderr.write(self.style.ERROR(
                "❌ Aucun exercice en base. Exécutez d'abord le SQL de seed."
            ))
            return

        self.stdout.write(f"🏋️  Exercices trouvés : {[e.nom for e in exercices]}")

        # ── 3. Créer la séance par défaut ─────────────────────────────────
        seance, created = Seance.objects.get_or_create(
            user=user,
            statut="default",
            defaults={
                "duree_estimee": 30,
                "avec_equipement": False,
            }
        )

        if created:
            self.stdout.write(self.style.SUCCESS(f"✅ Séance créée (id={seance.id})"))
        else:
            self.stdout.write(self.style.WARNING(f"⚠️  Séance default déjà existante (id={seance.id})"))

        # ── 4. Lier les exercices à la séance ─────────────────────────────
        for ordre, exercice in enumerate(exercices, start=1):
            se, se_created = SeanceExercice.objects.get_or_create(
                seance=seance,
                exercice=exercice,
                defaults={"ordre": ordre, "repos": 30}
            )
            status = "ajouté" if se_created else "déjà lié"
            self.stdout.write(f"   → {exercice.nom} ({status})")

        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS("══════════════════════════════════"))
        self.stdout.write(self.style.SUCCESS(f"  seance_id = {seance.id}"))
        self.stdout.write(self.style.SUCCESS("══════════════════════════════════"))
        self.stdout.write("Utilisez cet ID dans votre appel POST /start_seance/")
