from django.urls import path
# Imports the two APIView classes I just wrote in views.py for this - dejavu again - and now I added the diagnose_brew_log
from .views import BrewLogDetailView, BrewLogListCreateView, PublicBrewLogListView, diagnose_brew_log, equipment_list_create, equipment_delete

# Django specifically looks for this exact list name ('urlpatterns')
urlpatterns = [
    # Handles GET (list my brew logs) and POST to add a new brew log at /api/logs/
    path('', BrewLogListCreateView.as_view(), name='brewlog-list-create'),
    # Handles GET, PUT, and DELETE for one specific brew log by its id at /api/logs/<id>/
    # <int:pk> grabs the integer from the URL and passes it into my view as 'pk'
    path('<int:pk>/', BrewLogDetailView.as_view(), name='brewlog-detail'),
    # POST /api/logs/<id>/diagnose/ -> calls my Gemini serverside and saves ai_diagnosis
    path('<int:pk>/diagnose/', diagnose_brew_log, name='log-diagnose'),
    # GET /api/logs/discover/ -> calls PublicBrewLogListView and returns only is_public=True brews, newest first
    path('discover/', PublicBrewLogListView.as_view(), name='discover-logs'),
    # GET/POST /api/logs/equipment/ -> list or save my profile gear presets
    path('equipment/', equipment_list_create, name='equipment-list-create'),
    # DELETE /api/logs/equipment/<id>/ -> remove a saved gear preset
    path('equipment/<int:pk>/', equipment_delete, name='equipment-delete'),
]