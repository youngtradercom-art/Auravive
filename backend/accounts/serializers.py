from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'profile_picture', 'bio', 'plan_type', 'premium_until',
            'joined_date', 'last_active',
            'email_notifications', 'push_notifications',
        ]
        # The plan only changes through a confirmed payment or the admin,
        # never through a profile update.
        read_only_fields = [
            'id', 'plan_type', 'premium_until', 'joined_date', 'last_active',
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)

        # A Premium period that has ended must never show as Premium.
        if instance.plan_type == 'premium' and not instance.is_premium:
            data['plan_type'] = 'free'

        return data


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, required=True, validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = [
            'email', 'username', 'password', 'password2',
            'first_name', 'last_name',
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError(
                {"password": "Password fields didn't match."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True)