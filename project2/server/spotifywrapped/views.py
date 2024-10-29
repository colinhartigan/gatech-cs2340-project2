import json
from urllib.parse import parse_qs, urlparse

from django.contrib import messages
from django.shortcuts import HttpResponseRedirect
from django_bridge.response import Response

import spotipy
from .utils import is_user_already_auth_spotify, spotify_oauth2


# Create your views here.
def index(request):
    return Response(request, "landing_page", {})


def home(request):
    cache_h = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    sp_auth = spotify_oauth2(cache_h)
    sp_auth.refresh_access_token(cache_h.get_cached_token()['refresh_token'])
    print("TOKEN: " + str(cache_h.get_cached_token()))
    sp = spotipy.Spotify(auth_manager=sp_auth)

    try:
        print(sp.get_user_saved_tracks())
    except Exception:
        print("FAILURE\nFAILURE\nFAILURE")
    return Response(request, "home", {})


def play(request):
    return Response(request, "play", {})


def account(request):
    return Response(request, "account", {})


def spotify_login(request):
    if is_user_already_auth_spotify(request.user.username):
        # TODO: add logic to do auth and redirect
        pass
    cache_h = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    sp_auth = spotify_oauth2(cache_h)
    redirect_url = sp_auth.get_authorize_url()
    return HttpResponseRedirect(redirect_url)


def spotify_callback(request):
    full_path = request.get_full_path()
    parsed_url = urlparse(full_path)
    spotify_code = parse_qs(parsed_url.query)["code"][0]
    
    cache_h = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    sp_auth = spotify_oauth2(cache_h)
    if not sp_auth.validate_token(cache_h.get_cached_token()):
        token = sp_auth.get_access_token(spotify_code)
        print("CALLBACK TOKEN: " + str(token))
        print("TOKEN INVALID")
        return HttpResponseRedirect("/spotify-connect")
    
    # TODO: set up a user account from this token
    
    # TODO: set up a redirect to some other page
    return HttpResponseRedirect("/home")
