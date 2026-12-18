"""
URL configuration for dialedin_proj project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin # built in from django admin site
from django.urls import include, path # nclude lets me plug in each app's own urls.py so this main file doesn't get bloated

urlpatterns = [
    path('admin/', admin.site.urls),  # nuilt-in Django admin dashboard
    path('api/users/', include('user_app.urls')),  # this routes anything starting with api/users/ to my user_app/urls.py file
    path('api/coffees/', include('coffee_app.urls')), # this routes anything starting with api/coffees/ to my coffee_app/urls.py file
    path('api/logs/', include('log_app.urls')), # routes anything starting with api/logs/ to my log_app/urls.py file
]
