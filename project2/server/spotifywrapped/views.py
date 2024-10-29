import json
from urllib.parse import parse_qs, urlparse

import spotipy
from django.contrib import messages
from django.shortcuts import HttpResponseRedirect
from django_bridge.response import Response
from dotenv import load_dotenv

load_dotenv()

current_username = "semicolin"

# Create your views here.
def index(request):
    return Response(request, "landing_page", {})


def home(request):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(cache_handler=cache_handler)
    if not auth_manager.validate_token(cache_handler.get_cached_token()):
        return HttpResponseRedirect("/")

    spotify = spotipy.Spotify(auth_manager=auth_manager)
    me = spotify.me()
    global current_username
    current_username = me['display_name']
    print(me)
    
    return Response(request, "home", {})


def play(request):
    return Response(request, "play", {})


def account(request):
    return Response(request, "account", {})


def spotify_login(request):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(
        scope="user-read-currently-playing playlist-modify-private",
        cache_handler=cache_handler,
        show_dialog=True,
        redirect_uri="http://127.0.0.1:8000/spotify-connect",
    )

    if request.GET.get("code"):
        print("got code")
        # Step 2. Being redirected from Spotify auth page
        auth_manager.get_access_token(request.GET.get("code"))
        return HttpResponseRedirect("/")

    if not auth_manager.validate_token(cache_handler.get_cached_token()):
        print("not signed in")
        # Step 1. Display sign in link when no token
        auth_url = auth_manager.get_authorize_url()
        return HttpResponseRedirect(auth_url)
    print("we good")
    # Step 3. Signed in, redirect
    return HttpResponseRedirect("/home")


def new_login(request):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(
        scope="user-read-currently-playing playlist-modify-private",
        cache_handler=cache_handler,
        show_dialog=True,
        redirect_uri="http://127.0.0.1:8000/spotify-connect",
    )
    auth_url = auth_manager.get_authorize_url()
    return HttpResponseRedirect(auth_url)

def get_username(request):
    return {"user": current_username,}