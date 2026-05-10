from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, UserProfile, City, Trip, Stop, Activity, TripActivity, Budget, PackingItem, TripNote, SharedItinerary

# Custom User admin to handle email as username
class CustomUserAdmin(UserAdmin):
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('username', 'first_name', 'last_name')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'username', 'password1', 'password2'),
        }),
    )
    list_display = ('email', 'username', 'is_staff')
    search_fields = ('email', 'username')
    ordering = ('email',)

# Register the custom User model
admin.site.register(User, CustomUserAdmin)

# Register other models
admin.site.register(UserProfile)
admin.site.register(City)
admin.site.register(Trip)
admin.site.register(Stop)
admin.site.register(Activity)
admin.site.register(TripActivity)
admin.site.register(Budget)
admin.site.register(PackingItem)
admin.site.register(TripNote)
admin.site.register(SharedItinerary)