import json
import os
import random
from datetime import date, datetime, timedelta
from urllib.parse import parse_qs, urlencode, urlparse

from django.contrib import messages
from django.core.serializers.json import DjangoJSONEncoder
from django.http import HttpResponseBadRequest, HttpResponseNotFound, JsonResponse
from django.shortcuts import HttpResponseRedirect
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django_bridge.response import Response
from dotenv import load_dotenv

from .models import SpotifyUser, Story
from .utils import get_from_url, get_params, request_token

load_dotenv()


@method_decorator(csrf_exempt, name="dispatch")
def create_story(request):
    # request: time period
    if request.method != "POST":
        return HttpResponseBadRequest("Invalid request method")

    try:
        request.session["user_id"]
    except Exception:
        return HttpResponseRedirect("/")

    user = SpotifyUser.objects.filter(id=request.session["user_id"]).first()
    me = get_from_url(user.refresh_token, "me")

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
    top_tracks = get_from_url(
        user.refresh_token, f"me/top/tracks?time_range={time_period}&limit=50"
    )

    pages = {}

    pages["intro"] = {
        "audio": random.choice(
            [track for track in top_tracks["items"] if track["preview_url"]]
        ),
        "user": me,
        "time_period": time_period_humanized,
    }

    # Top Songs Page
    if top_tracks["items"]:

        payload = {
            "tracks": [],
            "audio": {},
        }

        for track in top_tracks["items"][:5]:
            track_data = track
            track_data["album"] = get_from_url(
                user.refresh_token, f"albums/{track['album']['id']}"
            )
            track_data["artists"] = [
                get_from_url(user.refresh_token, f"artists/{i['id']}")
                for i in track["artists"]
            ]
            payload["tracks"].append(track_data)

        payload["audio"] = top_tracks["items"][0]
        pages["top_songs"] = payload

    # Top Artists Page
    top_artists = get_from_url(
        user.refresh_token, f"me/top/artists?time_range={time_period}&limit=50"
    )
    if top_artists["items"][:5]:
        # Get a popular track for each artist
        artists_data = []
        for artist in top_artists["items"][:5]:
            popular_tracks = get_from_url(
                user.refresh_token, f"artists/{artist['id']}/top-tracks"
            )
            popular_track = (
                random.choice(popular_tracks["tracks"])
                if popular_tracks["tracks"]
                else None
            )

            payload = artist
            payload["preview_song"] = popular_track
            artists_data.append(payload)

        pages["top_artists"] = {
            "artists": artists_data,
            "audio": artists_data[0]["preview_song"],
        }

    # Top Genres Page (Aggregated from top artists)
    genres = {}
    real_genres = get_from_url(
        user.refresh_token, "recommendations/available-genre-seeds"
    )["genres"]
    for artist in top_artists["items"]:
        for genre in artist.get("genres", []):
            if not genres.get(genre):
                genres[genre] = 0
            genres[genre] += 1

    genres_sorted = sorted(genres.items(), key=lambda x: x[1], reverse=True)
    genres_others = sum([x[1] for x in genres_sorted[5:]])

    genres_preview = {k: v for k, v in genres_sorted[:5]}
    genres_preview["others"] = genres_others

    genres_sanitized = {k: v for k, v in genres.items() if k in real_genres}

    # get a song from the top sanitized genre
    genre_audio = None

    # get a song from the top genre from the user's top artists
    for artist in top_artists["items"]:
        if genres_sorted[0][0] in artist.get("genres", []):
            popular_tracks = get_from_url(
                user.refresh_token, f"artists/{artist['id']}/top-tracks"
            )
            genre_audio = (
                random.choice(popular_tracks["tracks"])
                if popular_tracks["tracks"]
                else None
            )
            break

    if genres:
        pages["top_genres"] = {
            "genres": genres,
            "preview": genres_preview,
            "audio": genre_audio,
        }

    pages["summary"] = {
        "audio": random.choice(
            [track for track in top_tracks["items"] if track["preview_url"]]
        )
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
        user_id=me["id"],
        user_name=me["display_name"],
        start_date=start_date,
        end_date=end_date,
        pages=pages,  # JSON field
    )
    story.time_created = datetime.now()
    story.save()

    # Return success response
    return JsonResponse({"message": "Story created successfully", "story_id": story.id})


# Create your views here.
def index(request):
    return Response(request, "landing_page", {})


def home(request):
    try:
        request.session["user_id"]
    except Exception:
        return HttpResponseRedirect("/")

    user = SpotifyUser.objects.filter(id=request.session["user_id"]).first()
    me = get_from_url(user.refresh_token, "me")
    story_list = Story.objects.filter(user_id=me["id"]).order_by("time_created")
    stories = create_story_list(story_list, 3)
    other_story_list = Story.objects.exclude(user_id=me["id"]).order_by("time_created")
    other_stories = create_story_list(other_story_list, 3)

    return Response(
        request,
        "home",
        {"user": me, "stories": stories, "other_stories": other_stories},
    )


def play(request, story_id):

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
    try:
        request.session["user_id"]
    except Exception:
        return HttpResponseRedirect("/")

    user = SpotifyUser.objects.filter(id=request.session["user_id"]).first()
    me = get_from_url(user.refresh_token, "me")

    return Response(request, "account", {"user": me})


def spotify_login(request):
    if request.GET.get("code"):
        code = request.GET["code"]
        if SpotifyUser.objects.filter(user_code=code).first() is None:
            refresh_token = request_token(code)
            user = SpotifyUser.objects.create(
                user_code=code, refresh_token=refresh_token
            )
            user.save()
            request.session["user_id"] = user.id
        else:
            request.session["user_id"] = (
                SpotifyUser.objects.filter(user_code=code).first().id
            )
        return HttpResponseRedirect("/home")

    params = get_params(request)
    return HttpResponseRedirect(f"https://accounts.spotify.com/en/authorize?{params}")


def logout(request):
    request.session.clear()
    return HttpResponseRedirect("/")


def delete_account(request):
    try:
        request.session["user_id"]
    except Exception:
        return HttpResponseRedirect("/")

    user = SpotifyUser.objects.filter(id=request.session["user_id"]).first()
    me = get_from_url(user.refresh_token, "me")

    try:
        stories = Story.objects.filter(user_id=me["id"])

        for s in stories:
            s.delete()
    except Exception:
        return JsonResponse({"error": "Account not found"})

    request.session.clear()

    return JsonResponse({"message": "Account deleted"})


def my_stories(request):
    try:
        request.session["user_id"]
    except Exception:
        return HttpResponseRedirect("/")

    user = SpotifyUser.objects.filter(id=request.session["user_id"]).first()
    me = get_from_url(user.refresh_token, "me")

    story_list = Story.objects.filter(user_id=me["id"]).order_by("time_created")
    stories = create_story_list(story_list, 50)

    return Response(request, "me", {"user": me, "stories": stories})


def create_story_list(story_list, max_len):
    stories = []
    for n in range(len(story_list) - 1, max(-1, len(story_list) - 1 - max_len), -1):
        time_period = story_list[n].pages["intro"]["time_period"]
        top_artists = story_list[n].pages["top_artists"]["artists"]
        artist_names = []
        for artist in top_artists:
            artist_names.append(artist["name"])
        top_songs = story_list[n].pages["top_songs"]["tracks"]
        cover = top_songs[random.randint(0, 4)]["album"]["images"][0]["url"]
        stories.append(
            {
                "id": story_list[n].id,
                "user_id": story_list[n].user_id,
                "user_name": story_list[n].user_name,
                "start_date": story_list[n].start_date.strftime("%m/%d/%Y"),
                "end_date": story_list[n].end_date.strftime("%m/%d/%Y"),
                "time_period": time_period,
                "top_artists": artist_names,
                "album_cover": cover,
                "created_at": story_list[n].time_created.strftime("%m/%d/%Y"),
            }
        )
    return stories


def delete_story(request, story_id):
    try:
        request.session["user_id"]
    except Exception:
        return HttpResponseRedirect("/")

    user = SpotifyUser.objects.filter(id=request.session["user_id"]).first()
    me = get_from_url(user.refresh_token, "me")

    try:
        story = Story.objects.filter(id=story_id).first()
        if story is None:
            raise Exception("No such story")
        if story.user_id != me["id"]:
            raise Exception("Not authorized to delete this story")
        story.delete()
    except Exception:
        return JsonResponse({"error": "Story not found"})

    return JsonResponse({"message": "Story deleted"})
