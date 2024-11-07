from django.db import models
from django.contrib.sessions.models import Session


# Create your models here.

class SpotifyUser(models.Model):
    user_id = models.CharField(max_length=80)
    display_name = models.CharField(max_length=40)
    
        
class Story(models.Model):
    user_id = models.CharField(max_length=60)
    start_date = models.DateField(auto_now=False)
    end_date = models.DateField(auto_now=False)
    visibility = models.BooleanField()
    likes = models.IntegerField()
    
    pages = models.JSONField()