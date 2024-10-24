from django.db import models
from django.contrib.sessions.models import Session


# Create your models here.

class SpotifyUser(models.Model):
    user_code = models.CharField(max_length=150)
    refresh_token = models.CharField(max_length=80)
    def __str__(self):
        return (f"User:\nCode:{self.user_code}\n\nRefresh: {self.refresh_token}")

