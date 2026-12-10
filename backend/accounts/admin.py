from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = (
        'email', 'username', 'plan_type', 'premium_until',
        'is_active', 'is_staff', 'joined_date',
    )
    list_filter = ('plan_type', 'is_active', 'is_staff', 'is_superuser')
    search_fields = ('email', 'username', 'first_name', 'last_name')
    ordering = ('-joined_date',)

    fieldsets = UserAdmin.fieldsets + (
        ('Auravive profile', {
            'fields': (
                'plan_type', 'premium_until', 'profile_picture', 'bio',
                'date_of_birth', 'email_notifications', 'push_notifications',
            ),
            'description': (
                'Leave "Premium until" empty to give Premium with no end '
                'date. Paid Premium sets this date automatically.'
            ),
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('email', 'plan_type')}),
    )