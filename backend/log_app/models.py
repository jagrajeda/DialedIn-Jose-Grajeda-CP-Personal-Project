from django.db import models
from django.contrib.auth.models import User # Improts Django's built-in User so each brew log belongs to the person who pulled the shot
from coffee_app.models import Coffee  # Imports my Coffee model so every shot links back to the specific bag I used


class BrewLog(models.Model):
    # Links each log to the user who created it, deletes their logs if their account is deleted
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='brew_logs')
    # Links each log to a bag of coffee in coffee_app, deletes the shot logs if that bag is deleted
    coffee = models.ForeignKey(Coffee, on_delete=models.CASCADE, related_name='brew_logs')

    # Basic dial-in parameters I track for espresso or other brew methods
    brew_method = models.CharField(max_length=50, default='Espresso')
    # Using DecimalField instead of FloatField so weights like 22.5g don't get wierd floatingpoint rounding
    dose_grams = models.DecimalField(max_digits=5, decimal_places=2)
    yield_grams = models.DecimalField(max_digits=6, decimal_places=2)
    brew_time_seconds = models.PositiveIntegerField(null=True, blank=True)
    grind_setting = models.CharField(max_length=50, blank=True, default='')
    water_temp_c = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True)

    # Tasting feedback and notes so I can adjust my next shot with 'Optional" 1-5 rating, null=True/blank=True lets me save a shot before scoring it
    rating = models.PositiveSmallIntegerField(null=True, blank=True)
    notes = models.TextField(blank=True, default='')
    # Empty by default. I'll populate this later when I wire up the Gemini diagnostic endpoint - still having trouble here
    ai_diagnosis = models.TextField(blank=True, default='')

    # Timestamps so I know when I pulled or edited the shot
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        # Shows a quick readable label in Django admin and shell output
        return f"{self.coffee.name} - {self.dose_grams}g in / {self.yield_grams}g out"
# Create your models here.
