import json
import os

from .models import SpotifyUser

from dotenv import load_dotenv
from spotipy import oauth2, Spotify

load_dotenv()


def is_user_already_auth_spotify(username):
    # add logic to check if we already have a user account connected to Spotify
    return False


def spotify_oauth2():
    print(os.environ.get("SPOTIPY_CLIENT_ID"))
    sp_auth = oauth2.SpotifyOAuth(
        client_id=str(os.environ.get("SPOTIPY_CLIENT_ID")),
        client_secret=str(os.environ.get("SPOTIPY_CLIENT_SECRET")),
        redirect_uri="http://127.0.0.1:8000/spotify-callback",
        # TODO: add more scopes as needed
        scope="user-library-read",
    )
    return sp_auth

    

def auth():
    return Spotify(auth_manager=spotify_oauth2())