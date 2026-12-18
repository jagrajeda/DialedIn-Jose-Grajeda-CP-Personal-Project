from rest_framework import serializers
from .models import Coffee # imports my Coffee model from this same coffee_app folder


class CoffeeSerializer(serializers.ModelSerializer):
    class Meta:
        # Tells DRF which database table this serializer is based on
        model = Coffee
        # All the fields I want sent back and forth as JSON
        fields = [
            'id',
            'roaster',
            'name',
            'origin',
            'roast_level',
            'tasting_notes',
            'roast_date',
            'created_at',
            'updated_at',
        ]
        # I also left 'user' out of fields completely because I'll set it automatically in the view from the logged-in token
        read_only_fields = ['id', 'created_at', 'updated_at'] # Users shouldn't be able to overwrite the id or timestamps