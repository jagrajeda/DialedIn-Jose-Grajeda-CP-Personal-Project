from django.urls import path
from .views import CoffeeDetailView, CoffeeListCreateView # Imports the two APIView classes I just wrote in views.py

# Django specifically looks for this exact list name ('urlpatterns')
urlpatterns = [
    # Handles GET list my coffees, and POST add a new coffee at /api/coffees/
    path('', CoffeeListCreateView.as_view(), name='coffee-list-create'),
    # Handles GET, PUT, and DELETE for one specific coffee by its id at /api/coffees/<id>/
    # <int:pk> grabs the integer from the URL and passes it into my view as 'pk'
    path('<int:pk>/', CoffeeDetailView.as_view(), name='coffee-detail'),
]