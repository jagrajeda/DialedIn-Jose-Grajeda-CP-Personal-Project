from django.db import models
from django.contrib.auth.models import User

# Create your models here.

class UserProfile(models.Model):
    # Links oneToOne with Django's builtin User. and deletes the profile if the User is deleted
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')

    # Optional espresso gear fields so AI diagnostics know what hardware the user owns
    espresso_machine = models.CharField(max_length=100, blank=True, default='')
    grinder = models.CharField(max_length=100, blank=True, default='')
    preferred_brew_method = models.CharField(max_length=50, blank=True, default='Espresso')

    # to automatically record when the profile was created and last modified
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Profile"

