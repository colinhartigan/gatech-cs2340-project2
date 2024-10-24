import json
from urllib.parse import parse_qs, urlparse
from django.shortcuts import HttpResponseRedirect
from django_bridge.response import Response
import spotipy
from .auth import spotify_oauth2
from .utils import is_user_already_auth_spotify  # Add this import

# Create your views here.
def index(request):
    return Response(request, "landing_page", {})

def home(request):
    return Response(request, "home", {})

def play(request):
    return Response(request, "play", {})

def account(request):
    return Response(request, "account", {})

def spotify_login(request):
    # Check if the user is already authenticated with Spotify
    if is_user_already_auth_spotify(request.user.username):
        # TODO: Add logic to handle already authenticated users
        return HttpResponseRedirect("/home")  # Or handle the redirect properly

    sp_oauth = spotify_oauth2()
    redirect_url = sp_oauth.get_authorize_url()
    return HttpResponseRedirect(redirect_url)

def spotify_callback(request):
    # Parse the full URL to extract the authorization code
    code = request.GET.get("code")  # Extract authorization code from callback

    sp_oauth = spotify_oauth2()

    # Fetch the access token using the authorization code
    token_info = sp_oauth.get_access_token(code)
    access_token = token_info.get("access_token")

    # Create a Spotipy object using the access token
    sp = spotipy.Spotify(auth=access_token)

    # Fetch the current user's profile information
    user_info = sp.current_user()
    username = user_info["id"]  # Retrieve the Spotify username

    # TODO: Implement logic to set up a user account using this token and username
    # For example: store the user info in the database

    # Print the Spotify username for debugging purposes
    print(f"Spotify username: {username}")

    # Redirect the user to the home page after account setup
    return HttpResponseRedirect("/home")