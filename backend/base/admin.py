from django.contrib import admin
from .models import Tweet, Follow

# Register your models here.
admin.site.register(Follow)

admin.site.register(Tweet)
