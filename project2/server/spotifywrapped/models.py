from django.db import models
from django.contrib.sessions.models import Session


# Create your models here.

class SpotifyUser(models.Model):
    user_id = models.CharField(max_length=80)
    display_name = models.CharField(max_length=40)
    def __str__(self):
        return f"ID: {self.user_id}\n Name: {self.display_name}"
    
        
class Story(models.Model):
    user_id = models.CharField(max_length=60)
    start_date = models.DateField(auto_now=False)
    end_date = models.DateField(auto_now=False)
    visibility = models.BooleanField()
    likes = models.IntegerField()
    
    pages = models.JSONField()