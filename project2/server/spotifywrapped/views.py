import json
from urllib.parse import parse_qs, urlparse

from django.contrib import messages
from django.shortcuts import HttpResponseRedirect
from django_bridge.response import Response

import spotipy

from .models import SpotifyUser
from .utils import is_user_already_auth_spotify, spotify_oauth2, auth


# Create your views here.
def index(request):
    return Response(request, "landing_page", {})


def home(request):
    user = SpotifyUser.objects.get(user_code=request.session['session_key'])
    if user is not None:
        print(user)
    else:
        print("could not find user")
    
    sp = auth()
    if sp == True:
        print("AUTH SUCCESS!")
    else:
        print("AUTH FAILED")
    
    return Response(request, "home", {})


def play(request):
    return Response(request, "play", {})


def account(request):
    return Response(request, "account", {})


def spotify_login(request):
    if is_user_already_auth_spotify(request.user.username):
        # TODO: add logic to do auth and redirect
        pass

    sp_auth = spotify_oauth2()
    redirect_url = sp_auth.get_authorize_url()
    return HttpResponseRedirect(redirect_url)


def spotify_callback(request):
    full_path = request.get_full_path()
    parsed_url = urlparse(full_path)
    spotify_code = parse_qs(parsed_url.query)["code"][0]
    
    
    sp_auth = spotify_oauth2()
    token = sp_auth.get_access_token(spotify_code)
    if token is None:
        return HttpResponseRedirect("/spotify-connect")
    try:
        user = SpotifyUser.objects.get(user_code=spotify_code)
        request.session['session_key'] = user.user_code
    except SpotifyUser.DoesNotExist:
        user = SpotifyUser.objects.create(user_code=spotify_code, refresh_token=token['refresh_token'])
        request.session['session_key'] = user.user_code
        user.save()
    
    # TODO: set up a user account from this token
    
    # TODO: set up a redirect to some other page
    return HttpResponseRedirect("/home")
