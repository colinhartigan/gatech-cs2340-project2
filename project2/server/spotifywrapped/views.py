import json
from urllib.parse import parse_qs, urlparse

from django.contrib import messages
from django.shortcuts import HttpResponseRedirect
from django_bridge.response import Response

from .utils import is_user_already_auth_spotify, spotify_oauth2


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

    data = {str(request.user.username): token}
    # TODO: set up a user account from this token

    # TODO: set up a redirect to some other page
    return HttpResponseRedirect("/home")
