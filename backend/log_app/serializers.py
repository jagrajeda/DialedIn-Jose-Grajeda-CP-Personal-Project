from rest_framework import serializers # Gives me Framewrok's ModelSerializer so I don't have to manually convert every field to/from JSON
from .models import BrewLog # Imports my BrewLog model from this same log_app folder


class BrewLogSerializer(serializers.ModelSerializer):
    # Pulls the coffee's name right onto the log JSON as read-Only so React doesn't need a second request to show it
    coffee_name = serializers.CharField(source='coffee.name', read_only=True)
    coffee_roaster = serializers.CharField(source='coffee.roaster', read_only=True)

    class Meta:
        # Tells DRF which database table this serializer is based on
        model = BrewLog
        # All the fields I want sent back and forth as JSON
        fields = [
            'id',
            'coffee',
            'coffee_name',
            'coffee_roaster',
            'brew_method',
            'dose_grams',
            'yield_grams',
            'brew_time_seconds',
            'grind_setting',
            'water_temp_c',
            'rating',
            'notes',
            'ai_diagnosis',
            'created_at',
            'updated_at',
        ]
        # Users shouldn't be able to overwrite the id, timestamps, or AI diagnosis directly
        # I also left 'user' out completely because I'll attach it automatically in the view from the logged-in token, deja vu
        read_only_fields = ['id', 'ai_diagnosis', 'created_at', 'updated_at']