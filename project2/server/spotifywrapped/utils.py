import json
import os
from dotenv import load_dotenv
from spotipy import oauth2

load_dotenv()

def is_user_already_auth_spotify(username):
    # Placeholder logic to check if we already have a user account connected to Spotify
    # This could involve checking a database or session variable
    # Example: return True if username exists in the database and is authenticated
    # Replace this with your actual authentication check
    # For now, returning False for demonstration purposes
    return False  # Replace with actual logic as needed

def spotify_oauth2():
    print("Client ID:", os.environ.get("SPOTIPY_CLIENT_ID"))  # Debugging output
    sp_auth = oauth2.SpotifyOAuth(
        client_id=os.getenv("SPOTIPY_CLIENT_ID"),
        client_secret=os.getenv("SPOTIPY_CLIENT_SECRET"),
        redirect_uri=os.getenv("SPOTIPY_REDIRECT_URI"),  # Should be in .env
        scope="user-library-read",  # Add more scopes as needed
    )
    return sp_auth