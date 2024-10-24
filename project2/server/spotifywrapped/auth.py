import os
from django.shortcuts import HttpResponseRedirect
from django.urls import reverse
import spotipy
from spotipy.oauth2 import SpotifyOAuth

# Set up OAuth for Django web application
def spotify_oauth2():
    print("Client ID:", os.getenv("SPOTIPY_CLIENT_ID"))
    print("Client Secret:", os.getenv("SPOTIPY_CLIENT_SECRET"))
    print("Redirect URI:", os.getenv("SPOTIPY_REDIRECT_URI"))  # Check this
    return SpotifyOAuth(
        client_id=os.getenv("SPOTIPY_CLIENT_ID"),
        client_secret=os.getenv("SPOTIPY_CLIENT_SECRET"),
        redirect_uri=os.getenv("SPOTIPY_REDIRECT_URI"),
        scope="user-read-private user-read-email"
    )

# Redirect the user to Spotify for login
def spotify_login(request):
    sp_oauth = spotify_oauth2()
    auth_url = sp_oauth.get_authorize_url()
    return HttpResponseRedirect(auth_url)

# Handle the callback from Spotify and process the code
def spotify_callback(request):
    code = request.GET.get("code")  # Extract authorization code from callback
    sp_oauth = spotify_oauth2()

    # Fetch the access token using the authorization code
    token_info = sp_oauth.get_access_token(code, as_dict=False)  # Return token as string

    # Create Spotify client using the access token
    sp = spotipy.Spotify(auth=token_info['access_token'])

    # Fetch the current user's information from Spotify
    user_info = sp.current_user()
    print(f"User info: {user_info}")

    return HttpResponseRedirect(reverse("home"))  # Redirect to home after authentication