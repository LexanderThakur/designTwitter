from django.db import models

# Create your models here.
from django.contrib.auth.models import AbstractUser, BaseUserManager, UserManager

# class UserManager(BaseUserManager):
#     def create_superuser(self, email, password=None, **extra_fields):
#         extra_fields.setdefault("is_staff", True)
#         extra_fields.setdefault("is_superuser", True)
#         extra_fields.setdefault("is_active", True)

#         return self.create_user(email, password, **extra_fields)


# class User(AbstractUser):
#     email = models.EmailField(unique=True)
#     username = models.CharField(max_length=150)

#     USERNAME_FIELD = "email"
#     REQUIRED_FIELDS = []
#     # # previously i had
#     # REQUIRED_FIELDS = [username]

#     objects = UserManager()


class User(AbstractUser):
    handle = models.CharField(max_length=80, unique=True)
    email = models.EmailField(unique=True)
