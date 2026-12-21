from django.db import models
from django.contrib.auth.models import User # I'm importing Django's built-in User so each coffee bag belongs to the user who added it

# Create your models here.
class Coffee(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='coffees') # Links each coffee to the user who logged it, if the user is deleted, their coffees go too

    # Basic info about the bag I'm/the user is pulling shots with
    roaster = models.CharField(max_length=120)
    name = models.CharField(max_length=120)
    origin = models.CharField(max_length=120, blank=True, default='')
    # Dropdown so users can pick Single Origin or Blend (separate from `origin` above, which is where the beans are grown)
    ORIGIN_CHOICES = [
        ('Single Origin', 'Single Origin'),
        ('Blend', 'Blend'),
    ]
    origin_type = models.CharField(
        max_length=20,
        choices=ORIGIN_CHOICES,
        blank=True,  # optional so my older coffees like Vertigo don't break on migrate
        default='',
    )
    roast_level = models.CharField(max_length=50, blank=True, default='')
    tasting_notes = models.TextField(blank=True, default='') # Optional tasting notes from the bag label (e.g., chocolate, berry, citrus)
    roast_date = models.DateField(null=True, blank=True) # DateField with null=True/blank=True so I can skip it if the bag doesn't list a roast date

    # Timestamps so I know when I added or last edited this bag
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.roaster} - {self.name}" # Shows a readable label in Django admin and shell output