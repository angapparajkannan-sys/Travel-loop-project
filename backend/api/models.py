from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings

# Custom User Model (email as username)
class User(AbstractUser):
    email = models.EmailField(unique=True)
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    # Fix reverse accessor clashes
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='api_user_set',
        blank=True,
        help_text='The groups this user belongs to.',
        verbose_name='groups',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='api_user_set',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions',
    )

    def __str__(self):
        return self.email

# City (predefined list, can be extended)
class City(models.Model):
    name = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    cost_index = models.IntegerField(default=50, help_text="1 = cheap, 100 = expensive")
    popularity_score = models.IntegerField(default=0)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.name}, {self.country}"

# UserProfile (links to User)
class UserProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    saved_cities = models.ManyToManyField(City, blank=True)
    language_pref = models.CharField(max_length=10, default='en')
    profile_photo = models.URLField(blank=True)

    def __str__(self):
        return f"{self.user.email}'s profile"

# Trip
class Trip(models.Model):
    name = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField()
    description = models.TextField(blank=True)
    cover_photo_url = models.URLField(blank=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='trips')

    def __str__(self):
        return self.name

# Stop (a city within a trip)
class Stop(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='stops')
    city = models.ForeignKey(City, on_delete=models.CASCADE)
    start_date = models.DateField()
    end_date = models.DateField()
    order_index = models.IntegerField(default=0)

    class Meta:
        ordering = ['order_index']

    def __str__(self):
        return f"{self.city.name} in {self.trip.name}"

# Activity (predefined things to do in a city)
class Activity(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    activity_type = models.CharField(max_length=50, choices=[
        ('sightseeing', 'Sightseeing'),
        ('food', 'Food & Drink'),
        ('adventure', 'Adventure'),
        ('culture', 'Culture'),
        ('shopping', 'Shopping'),
    ])
    estimated_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    duration_hours = models.IntegerField(default=1)
    city = models.ForeignKey(City, on_delete=models.CASCADE, related_name='activities')
    image_url = models.URLField(blank=True)

    def __str__(self):
        return self.name

# TripActivity (activities scheduled at a specific stop)
class TripActivity(models.Model):
    stop = models.ForeignKey(Stop, on_delete=models.CASCADE, related_name='trip_activities')
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE)
    scheduled_time = models.DateTimeField()
    actual_cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    def __str__(self):
        return f"{self.activity.name} at {self.stop.city.name}"

# Budget (per trip)
class Budget(models.Model):
    trip = models.OneToOneField(Trip, on_delete=models.CASCADE, related_name='budget')
    transport_est = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stay_est = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    meals_est = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    activities_est = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    currency = models.CharField(max_length=3, default='USD')

    def total_estimated(self):
        return self.transport_est + self.stay_est + self.meals_est + self.activities_est

# PackingItem
class PackingItem(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='packing_items')
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, choices=[
        ('clothing', 'Clothing'),
        ('documents', 'Documents'),
        ('electronics', 'Electronics'),
        ('other', 'Other'),
    ])
    is_packed = models.BooleanField(default=False)

    def __str__(self):
        return self.name

# TripNote
class TripNote(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='notes')
    stop = models.ForeignKey(Stop, on_delete=models.CASCADE, null=True, blank=True)
    note_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Note for {self.trip.name}"

# SharedItinerary
class SharedItinerary(models.Model):
    trip = models.OneToOneField(Trip, on_delete=models.CASCADE, related_name='shared_link')
    share_token = models.CharField(max_length=100, unique=True)
    is_public = models.BooleanField(default=True)
    view_count = models.IntegerField(default=0)

    def __str__(self):
        return f"Share token for {self.trip.name}"