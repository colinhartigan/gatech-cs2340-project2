import json
import os
import random
from datetime import datetime, timedelta, date
from urllib.parse import parse_qs, urlparse

import spotipy
from django.contrib import messages
from django.http import HttpResponseBadRequest, JsonResponse, HttpResponseNotFound
from django.shortcuts import HttpResponseRedirect
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django_bridge.response import Response
from django.core.serializers.json import DjangoJSONEncoder
from dotenv import load_dotenv

from .models import Story, SpotifyUser
from .utils import request_token, get_params, get_from_url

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
            "short_term": "4 weeks",
            "medium_term": "6 months",
            "long_term": "1 year",
        }[time_period]
    except (json.JSONDecodeError, KeyError):
        return JsonResponse(
            {"error": "Invalid JSON data or missing 'timePeriod'"}, status=400
        )

    # Use the Recommendations API to get random popular songs
    # recommended_tracks = spotify.recommendations(
    #     seed_genres=["pop", "rock", "hip-hop", "country"], limit=10
    # )
    top_tracks = spotify.current_user_top_tracks(time_range=time_period, limit=5)

    # Select a random track with a preview URL
    recommended_intro_track = random.choice(
        [track for track in top_tracks["items"] if track["preview_url"]]
    )

    pages = [
        {
            "type": "intro",
            "data": {
                "audio": recommended_intro_track,
                "user": spotify.me(),
                "time_period": time_period_humanized,
            },
        }
    ]

    # Top Songs Page
    if top_tracks["items"]:
        # Randomly select an audio URL from the top songs
        top_songs_audio_url = random.choice(
            [
                track["preview_url"]
                for track in top_tracks["items"]
                if track["preview_url"]
            ]
        )

        pages.append(
            {
                "type": "top_songs",
                "data": {
                    "tracks": [
                        {
                            "name": track["name"],
                            "id": track["id"],
                            "album": track[
                                "album"
                            ],  # Complete album data (name, id, images, release date, etc.)
                            "cover_image": track["album"]["images"][0][
                                "url"
                            ],  # Main album cover image
                            "artists": track[
                                "artists"
                            ],  # All artist data (name, id, external_urls, etc.)
                            "available_markets": track[
                                "available_markets"
                            ],  # Markets where track is available
                            "disc_number": track[
                                "disc_number"
                            ],  # Disc number for multi-disc albums
                            "duration_ms": track[
                                "duration_ms"
                            ],  # Duration of the track in milliseconds
                            "explicit": track["explicit"],  # Explicit flag
                            "external_ids": track[
                                "external_ids"
                            ],  # External identifiers like ISRC
                            "external_urls": track[
                                "external_urls"
                            ],  # Spotify URL for the track
                            "href": track["href"],  # API endpoint for this track
                            "is_local": track["is_local"],  # Local file flag
                            "popularity": track[
                                "popularity"
                            ],  # Popularity score (0-100)
                            "audio_url": track.get("preview_url"),  # Preview URL
                            "track_number": track[
                                "track_number"
                            ],  # Track number in the album
                            "type": track["type"],  # Type identifier (e.g., "track")
                            "uri": track["uri"],  # Spotify URI
                        }
                        for track in top_tracks["items"]
                    ],
                    "audio_url": top_songs_audio_url,
                },
            }
        )

    # Top Artists Page
    top_artists = spotify.current_user_top_artists(time_range=time_period, limit=5)
    if top_artists["items"]:
        # Get a popular track for each artist
        artists_data = []
        for artist in top_artists["items"]:
            popular_tracks = spotify.artist_top_tracks(artist["id"])
            popular_track_url = None
            if popular_tracks["tracks"]:
                # Choose the first available preview URL from the popular tracks
                popular_track_url = popular_tracks["tracks"][0].get("preview_url")

            artists_data.append(
                {
                    "id": artist["id"],
                    "name": artist["name"],
                    "genres": artist["genres"],  # Artist genres
                    "followers": artist["followers"],  # Followers count
                    "images": artist["images"],  # List of images for the artist
                    "popularity": artist["popularity"],  # Popularity score
                    "external_urls": artist[
                        "external_urls"
                    ],  # Spotify URL for the artist
                    "href": artist["href"],  # API endpoint for this artist
                    "uri": artist["uri"],  # Spotify URI
                    "audio_url": popular_track_url
                    or "",  # Preview of a popular track from this artist
                }
            )

        pages.append(
            {
                "type": "top_artists",
                "data": {
                    "artists": artists_data,
                    "audio_url": random.choice(
                        [
                            artist["audio_url"]
                            for artist in artists_data
                            if artist["audio_url"]
                        ]
                    ),  # Random audio URL from popular tracks
                },
            }
        )

    # Top Genres Page (Aggregated from top tracks)
    genres = set()
    for track in top_tracks["items"]:
        artist_simple = track["artists"][0]
        artist = spotify.artist(artist_simple["id"])
        for genre in artist.get("genres", []):
            genres.add(genre)

    genre_audio_url = None
    if genres:
        # Choose a random genre from the list
        selected_genre = random.choice(list(genres))

        # Search for a track in that genre and use its preview URL
        genre_tracks = spotify.search(
            q=f"genre:{selected_genre}", type="track", limit=1
        )
        if genre_tracks["tracks"]["items"]:
            genre_audio_url = genre_tracks["tracks"]["items"][0].get("preview_url")

        pages.append(
            {
                "type": "top_genres",
                "data": {
                    "genres": list(genres),
                    "audio_url": genre_audio_url
                    or "genre_audio_url_placeholder",  # Use found audio URL or placeholder
                },
            }
        )

    # Calculate Listening Minutes and add Listening Minutes Page
    total_listening_minutes = sum(
        track["track"]["duration_ms"] / (1000 * 60)
        for track in spotify.current_user_recently_played(limit=50)["items"]
    )
    most_played_track_url = None
    if top_tracks["items"]:
        most_played_track_url = top_tracks["items"][0].get(
            "preview_url"
        )  # First track as most played

    pages.append(
        {
            "type": "listening_mins",
            "data": {
                "total_minutes": round(total_listening_minutes),
                "audio_url": most_played_track_url,
            },
        }
    )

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
    try:
        request.session['user_id']
    except Exception:
        return HttpResponseRedirect("/")
    
    user = SpotifyUser.objects.filter(id=request.session['user_id']).first()
    me = get_from_url(user.refresh_token, "me")
    print(me)
#    story_list = Story.objects.filter(user_id=spotify.me()['id'])
#    stories = create_story_list(story_list, 3)
#    
#    other_story_list = Story.objects.exclude(user_id=spotify.me()['id'])
#    other_stories = create_story_list(other_story_list, 3)
#    
#    return Response(request, "home", {"user": spotify.me(), "stories": stories, "other_stories": other_stories})
    return HttpResponseRedirect("/")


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
    if request.GET.get("code"):
        code = request.GET['code']
        if SpotifyUser.objects.filter(user_code=code).first() is None:
            refresh_token = request_token(code)
            user = SpotifyUser.objects.create(user_code=code, refresh_token=refresh_token)
            user.save()
            request.session['user_id'] = user.id
        else:
            request.session['user_id'] = SpotifyUser.objects.filter(user_code=code).first().id
        return HttpResponseRedirect("/home")
    # https://accounts.spotify.com/en/authorize?client_id=4f72965250834da3895afeb6abe635c1&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A8000%2Fspotify-connect&scope=user-top-read+user-read-recently-played&show_dialog=True
    # https://accounts.spotify.com/en/authorize?client_id=4f72965250834da3895afeb6abe635c1&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A8000%2Fspotify-connect&scope=user-top-read+user-read-recently-played
    params = get_params(request)
    return HttpResponseRedirect(f"https://accounts.spotify.com/en/authorize?{params}")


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

    story_list = Story.objects.filter(user_id=spotify.me()['id'])
    stories = create_story_list(story_list, 50)

    
    return Response(request, "me", {"user": spotify.me(), "stories": stories})


def create_story_list(story_list, max_len):
    stories = []
    
    for n in range(min(len(story_list), max_len)):
        i = random.randint(0,min(len(story_list), max_len)-1)
        top_artists = story_list[i].pages[2]['data']['artists']
        artist_names = []
        for artist in top_artists:
            artist_names.append(artist['name'])
        top_songs = story_list[i].pages[1]['data']['tracks']
        cover= top_songs[random.randint(0,4)]['cover_image']
        stories.append(
            {
                "id":story_list[i].id,
                "user_id": story_list[i].user_id,
                "user_name": story_list[i].user_name, 
                "start_date": story_list[i].start_date.strftime("%m/%d/%Y"), 
                "end_date": story_list[i].end_date.strftime("%m/%d/%Y"),
                "top_artists": artist_names,
                "album_cover": cover,
            }
        )
    return stories