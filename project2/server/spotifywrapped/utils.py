import requests, os, base64
from .models import SpotifyUser
from urllib.parse import urlencode, parse_qs
from dotenv import load_dotenv

load_dotenv()

AUTH_URL = 'https://accounts.spotify.com/authorize'
TOKEN_URL = 'https://accounts.spotify.com/api/token'
BASE_URL = 'https://api.spotify.com/v1/'
SCOPE = 'user-top-read user-read-recently-played'

def request_token(auth_code):
    response = requests.post(
        "https://accounts.spotify.com/api/token",
        data={
            "grant_type": "authorization_code",
            "code": auth_code,
            "redirect_uri": os.environ['SPOTIFY_REDIRECT_URI'],
        },
        auth=(os.environ['SPOTIFY_CLIENT_ID'], os.environ['SPOTIFY_CLIENT_SECRET']),
    )
    access_token = response.json()['access_token']
    refresh_token = response.json()['refresh_token']
    print("ACCESS: " + access_token)
    print("REFRESH: " + refresh_token)
    return refresh_token


def fresh_token(refresh_token):
    auth_client = os.environ['SPOTIFY_CLIENT_ID'] + ":" + os.environ['SPOTIFY_CLIENT_SECRET']
    auth_encode = 'Basic ' + base64.b64encode(auth_client.encode()).decode()

    response = requests.post(
        'https://accounts.spotify.com/api/token', 
        data= {
            'grant_type' : 'refresh_token',
            'refresh_token' : refresh_token
        }, 
        headers={
            'Authorization': auth_encode,
        })
    return response.json()['access_token']

def get_from_url(refresh_token, url):
    access_token = fresh_token(refresh_token)
    return requests.get(
            BASE_URL + url,
            headers={
                "Authorization": f"Bearer {access_token}"
            }
        ).json()

def get_params(request):
    params = {
        "client_id": os.environ['SPOTIFY_CLIENT_ID'],
        "response_type": "code",
        "redirect_uri": os.environ['SPOTIFY_REDIRECT_URI'],
        "scope": SCOPE,
        "show_dialog": True,
    }
    return urlencode(params)