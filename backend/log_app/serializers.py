from rest_framework import serializers # Gives me Framewrok's ModelSerializer so I don't have to manually convert every field to/from JSON
from .models import BrewLog, EquipmentPreset # Imports my BrewLog model from this same log_app folder - then I added EquipmentPreset

class EquipmentPresetSerializer(serializers.ModelSerializer):
    class Meta:
        # Tells DRF which database table this serializer converts to/from JSON
        model = EquipmentPreset
        # All the fields for the "Add Brew Equipment" form and "My Equipment" cards
        fields = [
            'id',
            'brew_method',
            'equipment_type',
            'accessories',
            'details',
            'created_at',
        ]
        # User can't spoof the id or creation timestamp; 'user' is attached automatically in the view
        read_only_fields = ['id', 'created_at']

class BrewLogSerializer(serializers.ModelSerializer):
    # Pulls the coffee's name right onto the log JSON as read-Only so React doesn't need a second request to show it
    coffee_name = serializers.CharField(source='coffee.name', read_only=True)
    coffee_roaster = serializers.CharField(source='coffee.roaster', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True) # added to show the user that opts to reveal a brew they enjoyed or had comments about publicly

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
            'is_public',
            'equipment',
            'equipment_preset',
            'username',
        ]
        # Users shouldn't be able to overwrite the id, timestamps, or AI diagnosis directly
        # I also left 'user' out completely because I'll attach it automatically in the view from the logged-in token, deja vu
        read_only_fields = ['id', 'ai_diagnosis', 'created_at', 'updated_at']