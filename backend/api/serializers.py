from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import UserProfile

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'first_name', 'last_name')

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('email', 'password', 'name')

    def create(self, validated_data):
        name = validated_data.pop('name')
        email = validated_data['email']
        user = User.objects.create_user(
            email=email,
            password=validated_data['password'],
            username=email  # Use email as username to avoid conflicts
        )
        # Create UserProfile if it doesn't exist
        UserProfile.objects.get_or_create(user=user)
        return user