import json
import os
import random
from datetime import date, datetime, timedelta
from urllib.parse import parse_qs, urlparse

import spotipy
from django.contrib import messages
from django.core.serializers.json import DjangoJSONEncoder
from django.http import HttpResponseBadRequest, HttpResponseNotFound, JsonResponse
from django.shortcuts import HttpResponseRedirect
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django_bridge.response import Response
from dotenv import load_dotenv

from .models import Story

load_dotenv()


def get_spotify(request, scope=""):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(cache_handler=cache_handler, scope=scope)
    if not auth_manager.validate_token(cache_handler.get_cached_token()):
        return None

    spotify = spotipy.Spotify(auth_manager=auth_manager)
    return spotify


@method_decorator(csrf_exempt, name="dispatch")
def create_story(request):
    # request: time period
    if request.method != "POST":
        return HttpResponseBadRequest("Invalid request method")

    spotify = get_spotify(request)
    if not spotify:
        return HttpResponseRedirect("/")

    # Parse JSON body for time period
    try:
        data = json.loads(request.body)
        time_period = data.get("timePeriod")
        time_period_humanized = {
            "short_term": "month",
            "medium_term": "6 months",
            "long_term": "year",
        }[time_period]
    except (json.JSONDecodeError, KeyError):
        return JsonResponse(
            {"error": "Invalid JSON data or missing 'timePeriod'"}, status=400
        )

    # Use the Recommendations API to get random popular songs
    # recommended_tracks = spotify.recommendations(
    #     seed_genres=["pop", "rock", "hip-hop", "country"], limit=10
    # )
    top_tracks = spotify.current_user_top_tracks(time_range=time_period, limit=50)

    # Select a random track with a preview URL
    recommended_intro_track = random.choice(
        [track for track in top_tracks["items"] if track["preview_url"]]
    )

    pages = {}

    pages["intro"] = {
        "audio": recommended_intro_track,
        "user": spotify.me(),
        "time_period": time_period_humanized,
    }

    # Top Songs Page
    if top_tracks["items"]:
        # Randomly select an audio URL from the top songs
        top_songs_audio = random.choice(
            [track for track in top_tracks["items"] if track["preview_url"]]
        )

        payload = {
            "tracks": [],
            "audio": top_songs_audio,
        }

        for track in top_tracks["items"][:5]:
            track_data = track
            track_data["album"] = spotify.album(track["album"]["id"])
            track_data["artists"] = [spotify.artist(i["id"]) for i in track["artists"]]
            payload["tracks"].append(track_data)

        pages["top_songs"] = payload

    # Top Artists Page
    top_artists = spotify.current_user_top_artists(time_range=time_period, limit=50)
    if top_artists["items"]:
        # Get a popular track for each artist
        artists_data = []
        for artist in top_artists["items"][:5]:
            popular_tracks = spotify.artist_top_tracks(artist["id"])
            popular_track = (
                popular_tracks["tracks"][0] if popular_tracks["tracks"] else None
            )

            payload = artist
            payload["preview_song"] = popular_track
            artists_data.append(payload)

        pages["top_artists"] = {
            "artists": artists_data,
            "audio": random.choice(
                [
                    artist["preview_song"]
                    for artist in artists_data
                    if artist["preview_song"]
                ]
            ),  # Random audio URL from popular tracks
        }

    # Top Genres Page (Aggregated from top artists)
    genres = {}
    real_genres = spotify.recommendation_genre_seeds()["genres"]
    for artist in top_artists["items"]:
        for genre in artist.get("genres", []):
            if not genres.get(genre):
                genres[genre] = 0
            genres[genre] += 1

    genres_sanitized = {k: v for k, v in genres.items() if k in real_genres}

    if genres:
        # find a track from the top tracks with the genre
        # top_genre = max(genres, key=genres.get)
        # genre_tracks = []

        # for artist in top_artists["items"]:
        #     if top_genre in artist.get("genres", []):
        #         genre_tracks.append()

        # if genre_tracks:
        #     genre_audio = random.choice(
        #         [track for track in genre_tracks if track["preview_url"]]
        #     )

        pages["top_genres"] = {
            "genres": genres,
            "sanitized_genres": genres_sanitized,
            # "audio": genre_audio,
        }

    # Save story in the database
    start_date = None
    end_date = datetime.now()
    if time_period == "short_term":
        start_date = datetime.now() - timedelta(weeks=4)
    elif time_period == "medium_term":
        start_date = datetime.now() - timedelta(weeks=24)
    elif time_period == "long_term":
        start_date = datetime.now() - timedelta(weeks=52)

    # print(start_date, end_date, pages)
    story = Story.objects.create(
        user_id=spotify.me()["id"],
        user_name=spotify.me()["display_name"],
        start_date=start_date,
        end_date=end_date,
        pages=pages,  # JSON field
    )
    story.save()

    # Return success response
    return JsonResponse({"message": "Story created successfully", "story_id": story.id})


# Create your views here.
def index(request):
    return Response(request, "landing_page", {})


def home(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    story_list = Story.objects.filter(user_id=spotify.me()["id"])
    stories = create_story_list(story_list, 3)

    other_story_list = Story.objects.exclude(user_id=spotify.me()["id"])
    other_stories = create_story_list(other_story_list, 3)

    return Response(
        request,
        "home",
        {"user": spotify.me(), "stories": stories, "other_stories": other_stories},
    )


def play(request, story_id):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    story = None
    try:
        story = Story.objects.filter(id=story_id).first()
        if story is None:
            raise Exception("No such story")
    except Exception:
        print("REQUESTED STORY DOES NOT EXIST")
        return HttpResponseNotFound("Requested story does not exist")

    return Response(request, "play", {"story_data": story.pages})


def account(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    return Response(request, "account", {"user": spotify.me()})


def spotify_login(request):
    cache_handler = spotipy.cache_handler.DjangoSessionCacheHandler(request)
    auth_manager = spotipy.oauth2.SpotifyOAuth(
        cache_handler=cache_handler,
        show_dialog=True,
        scope="user-top-read user-read-recently-played",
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
    # Step 3. Signed in, redirect
    return HttpResponseRedirect("/home")


def logout(request):
    request.session.clear()
    return HttpResponseRedirect("/")


def delete_account(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    try:
        stories = Story.objects.filter(user_id=spotify.me()["id"])

        for s in stories:
            s.delete()
    except Exception:
        return JsonResponse({"error": "Account not found"})

    request.session.clear()

    return JsonResponse({"message": "Account deleted"})


def my_stories(request):
    if not (spotify := get_spotify(request)):
        return HttpResponseRedirect("/")

    story_list = Story.objects.filter(user_id=spotify.me()["id"])
    stories = create_story_list(story_list, 50)

    return Response(request, "me", {"user": spotify.me(), "stories": stories})


def create_story_list(story_list, max_len):
    stories = []

    for n in range(min(len(story_list), max_len)):
        i = random.randint(0, min(len(story_list), max_len) - 1)
        top_artists = story_list[i].pages[2]["data"]["artists"]
        artist_names = []
        for artist in top_artists:
            artist_names.append(artist["name"])
        top_songs = story_list[i].pages[1]["data"]["tracks"]
        cover = top_songs[random.randint(0, 4)]["album"]["images"][0]["url"]
        stories.append(
            {
                "id": story_list[i].id,
                "user_id": story_list[i].user_id,
                "user_name": story_list[i].user_name,
                "start_date": story_list[i].start_date.strftime("%m/%d/%Y"),
                "end_date": story_list[i].end_date.strftime("%m/%d/%Y"),
                "top_artists": artist_names,
                "album_cover": cover,
            }
        )
    return stories
