from django.urls import path
from .views import LoginView, LogoutView, ProfileView, RegisterView # Grabs the 4 APIView classes I just wrote in views.py

# Django specifically looks for this exact list name ('urlpatterns'), .as_view() is required for class-based views so Django knows how to turn the class into a callable view
# 'name=' just gives the route a nickname for debugging or reversing URLs later..
urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('profile/', ProfileView.as_view(), name='profile'),
]