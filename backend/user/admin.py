from django.contrib import admin
from .models import User, Exercice, HistoriqueSeance, PerformanceAI, PostureReference

admin.site.register(User)
admin.site.register(Exercice)
admin.site.register(HistoriqueSeance)
admin.site.register(PerformanceAI)
admin.site.register(PostureReference)