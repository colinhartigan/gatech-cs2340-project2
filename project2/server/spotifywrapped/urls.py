from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("home", views.home, name="home"),
    path("play/<str:id>", views.play, name="play"),
    path("account", views.account, name="account"),
    # path("account/<str:username>/", views.account_user, name="account"),
    path("spotify-connect", views.spotify_login, name="spotify-login"),
    path("new-login", views.new_login, name="new-login"),
    path("api/story/create", views.create_story, name="create"),
    path("api/account/delete", views.delete_account, name="delete_account"),
    
]
