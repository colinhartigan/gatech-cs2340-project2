from django.contrib.sessions.models import Session
from django.db import models

# Create your models here.


class SpotifyUser(models.Model):
    user_code = models.CharField(max_length=250)
    refresh_token = models.CharField(max_length=250)


class Story(models.Model):
    user_id = models.CharField(max_length=60)
    user_name = models.CharField(max_length=40)
    start_date = models.DateField(auto_now=False)
    end_date = models.DateField(auto_now=False)
    pages = models.JSONField(max_length=1000000)
    time_created = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Story by {self.user_id} from {self.start_date} to {self.end_date}"
