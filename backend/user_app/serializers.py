from django.contrib.auth.models import User
from rest_framework import serializers
from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        # only sending these fields back and forth as JSON
        fields = ['espresso_machine', 'grinder', 'preferred_brew_method', 'created_at', 'updated_at']
        # because users shouldn't be able to manually overwrite the timestamps
        read_only_fields = ['created_at', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    # Puts the profle info right inside the user JSON so React gets both in one request
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        # intentionally leaving out 'password' so the hashed password never gets sent in a response
        fields = ['id', 'username', 'email', 'profile']