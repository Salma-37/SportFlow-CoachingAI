from django.urls import path
from .views.auth_view import signup, login
from .views.coach_view import update_coach
from .views.hist_view import finish_seance, start_seance
from .views.exercices_view import get_seance_exercices, exercice_detail
from .views.detect_view import UploadAndDetectView, ExercicesByEquipementView, RoboflowStatusView
from user.views.dashboard_views import dashboard, historique, performances, profil
from user.views.exercices_view import (
    liste_exercices, detail_exercice, liste_categories,
    liste_parties_corps, creer_seance, seances_user
)

urlpatterns = [
    path("register/", signup, name="register"),
    path("login/", login, name="login"),
    path('coach/update/', update_coach),
    path('seance/<int:seance_id>/exercices/', get_seance_exercices),
    path("exercice/<int:pk>/", exercice_detail),
    path('finish-seance/', finish_seance),
    path('start-seance/', start_seance),
    path("dashboard/", dashboard, name="dashboard"),
    path("historique/", historique, name="historique"),
    path("performances/", performances, name="performances"),
    path("profil/", profil, name="profil"),
    path('exercices/', liste_exercices),
    path('exercices/categories/', liste_categories),
    path('exercices/parties/', liste_parties_corps),
    path('exercices/seance/creer/', creer_seance),
    path('exercices/seances/<int:user_id>/', seances_user),
    path('exercices/<int:pk>/', detail_exercice),
    # ── Detection Roboflow ──
    path('detection/upload/', UploadAndDetectView.as_view(), name='upload-detect'),
    path('detection/exercices/<str:label_yolo>/', ExercicesByEquipementView.as_view(), name='exercices-by-equipement'),
    path('detection/status/', RoboflowStatusView.as_view(), name='roboflow-status'),
]