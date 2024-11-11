from django.db import models
from django.contrib.sessions.models import Session


# Create your models here.
    
        
class Story(models.Model):
    user_id = models.CharField(max_length=60)
    start_date = models.DateField(auto_now=False)
    end_date = models.DateField(auto_now=False)
    visibility = models.BooleanField()
    likes = models.IntegerField()
    
    pages = models.JSONField()

    def __str__(self):
        return f"Story by {self.user_id} from {self.start_date} to {self.end_date}"