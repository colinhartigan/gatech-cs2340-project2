import json
import os
from urllib.parse import parse_qs, urlparse

import spotipy
from django.contrib import messages
from django.shortcuts import HttpResponseRedirect
from django_bridge.response import Response
from dotenv import load_dotenv

from .models import SpotifyUser, Story

load_dotenv()


def get_spotify(request, scope=""):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(cache_handler=cache_handler, scope=scope)
    if not auth_manager.validate_token(cache_handler.get_cached_token()):
        return None

    spotify = spotipy.Spotify(auth_manager=auth_manager)
    return spotify

def create_story(request):
    # request: time period
    
    return ...

def send_story(request, story_id):
    story = None
    try:
        story = Story.objects.filter(id=story_id).first()
    except Exception:
        print("REQUESTED STORY DOES NOT EXIST")
        return "Story could not be found"
    
    return Response(request, "story", {"story_info": story.pages})

# Create your views here.
def index(request):
    return Response(request, "landing_page", {})


def home(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    return Response(request, "home", {"user": spotify.me()})


def play(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    return Response(request, "play", {})


def account(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    return Response(request, "account", {"user": spotify.me()})


def spotify_login(request):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(
        cache_handler=cache_handler,
        show_dialog=True,
    )

    if request.GET.get("code"):
        print("got code")
        # Step 2. Being redirected from Spotify auth page
        auth_manager.get_access_token(request.GET.get("code"))
        return HttpResponseRedirect("/home")

    if not auth_manager.validate_token(cache_handler.get_cached_token()):
        print("not signed in")
        # Step 1. Display sign in link when no token
        auth_url = auth_manager.get_authorize_url()
        return HttpResponseRedirect(auth_url)
    print("we good")
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")
    
    try:
        SpotifyUser.objects.filter(user_id=spotify.me()['id']).first()
    except Exception:
        s = SpotifyUser.objects.create(user_id=spotify.me()['id'], display_name=spotify.me()['display_name'])
        s.save()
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

def delete_account(request):
    sp = get_spotify(request, "user-read-private")
    try:
        account = SpotifyUser.objects.filter(user_id=sp.me()['id']).first()
    except Exception:
        return "Account Does not exist"
    
    stories = Story.objects.filter(user_id=account.id)
    
    for s in stories:
        s.delete()
    
    return "Success"