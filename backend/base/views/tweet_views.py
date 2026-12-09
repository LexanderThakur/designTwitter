import math
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import serializers
from drf_spectacular.utils import (
    extend_schema,
    extend_schema_view,
    inline_serializer,
    OpenApiParameter,
)
from rest_framework import status
from django.shortcuts import get_object_or_404
from ..models import Tweet, Follow
from django.db import connection
from django.contrib.auth import get_user_model

User = get_user_model()


class UserSer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "handle"]


class TweetCreateSer(serializers.ModelSerializer):
    parent = serializers.PrimaryKeyRelatedField(
        queryset=Tweet.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Tweet
        exclude = ["user", "likes"]


class TweetCreateResponseSer(serializers.Serializer):
    message = serializers.CharField()


@extend_schema(request=TweetCreateSer, responses={201: TweetCreateResponseSer})
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_tweet(request):

    ser = TweetCreateSer(data=request.data)
    if ser.is_valid(raise_exception=True):
        ser.save(user=request.user)
        return Response({"message": "Tweet created"}, status=status.HTTP_201_CREATED)

    return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)


class TweetSer(serializers.ModelSerializer):
    user = UserSer()

    class Meta:
        model = Tweet
        fields = "__all__"
        read_only_fields = ["created_at", "id", "parent", "user"]


@extend_schema_view(
    get=extend_schema(responses={200: TweetSer}),
    patch=extend_schema(request=TweetSer, responses={204: None}),
    delete=extend_schema(responses={204: None}),
)
@api_view(["PATCH", "GET", "DELETE"])
@permission_classes([IsAuthenticated])
def tweet_edit(request, tweet_id):

    tweet_obj = get_object_or_404(Tweet, id=tweet_id)
    if request.user != tweet_obj.user:
        return Response(
            {"detail": "You can only edit your tweet"}, status=status.HTTP_403_FORBIDDEN
        )

    if request.method == "GET":
        ser = TweetSer(tweet_obj)
        return Response(ser.data, status=200)

    if request.method == "PATCH":
        ser = TweetSer(tweet_obj, data=request.data, partial=True)

        if ser.is_valid(raise_exception=True):
            ser.save()
        return Response(status=204)
    if request.method == "DELETE":
        tweet_obj = Tweet.objects.get(id=tweet_id)
        if tweet_obj:
            tweet_obj.delete()

        return Response(status=204)


#

# so i want posts of follwoing accounts sorted by recent and then paginated


# select tweet from tweet t join follow f
# on t.user in (select followee from follow where follower = request.user)
# order by created_at
# limit 10
# skip page-1 * 10


#


def dictfetchall(cursor):
    columns = [col[0] for col in cursor.description]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]


class FeedQuerySerializer(serializers.Serializer):
    page = serializers.IntegerField(required=False, default=1)


@extend_schema(
    parameters=[FeedQuerySerializer],
    responses={
        200: inline_serializer(
            name="FeedResponse",
            fields={
                "results": TweetSer(many=True),
                "count": serializers.IntegerField(),
                "total_pages": serializers.IntegerField(),
            },
        )
    },
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def feed(request):
    page = max(1, int(request.query_params.get("page", 1)))
    page_size = 10
    skip = (page - 1) * page_size

    qs = Tweet.objects.filter(user__followers__follower=request.user).exclude(
        user=request.user
    )
    total_count = qs.count()
    total_pages = math.ceil(total_count / page_size)
    tweets = qs.order_by("-created_at", "-id")[skip : skip + page_size]

    ser = TweetSer(tweets, many=True)

    return Response(
        {"results": ser.data, "count": total_count, "total_pages": total_pages}
    )


@extend_schema(
    parameters=[FeedQuerySerializer],
    responses={
        200: inline_serializer(
            name="ExploreResponse",
            fields={
                "results": TweetSer(many=True),
                "count": serializers.IntegerField(),
                "total_pages": serializers.IntegerField(),
            },
        )
    },
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def explore(request):
    page = max(1, int(request.query_params.get("page", 1)))

    page_size = 10
    skip = (page - 1) * page_size

    qs = (
        Tweet.objects.all()
        .exclude(user__followers__follower=request.user)
        .exclude(user=request.user)
    )
    total_count = qs.count()
    total_pages = math.ceil(total_count / page_size)
    tweets = qs.order_by("-created_at", "-id")[skip : skip + page_size]

    ser = TweetSer(tweets, many=True)

    return Response(
        {"results": ser.data, "count": total_count, "total_pages": total_pages}
    )


class TweetSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Tweet
        fields = ["id", "username", "content", "parent", "likes", "created_at"]


# tweets/views.py
from rest_framework.views import APIView
from rest_framework.response import Response

# from .serializers import TweetSerializer
from base.es_client import es, TWEET_INDEX


class TweetSearchQuerySerializer(serializers.Serializer):
    q = serializers.CharField(required=True, help_text="Search text in tweet content")
    top_level = serializers.BooleanField(
        required=False, default=False, help_text="Exclude replies when true"
    )
    following_only = serializers.BooleanField(
        required=False,
        default=False,
        help_text="Only search tweets from followed accounts",
    )


class TweetSearchView(APIView):
    @extend_schema(
        parameters=[TweetSearchQuerySerializer],
        responses={200: TweetSer(many=True)},
    )
    def get(self, request):
        q = request.query_params.get("q", "").strip()
        if not q:
            return Response([])

        filters = []

        if request.query_params.get("top_level") == "true":
            filters.append({"term": {"is_reply": False}})

        if (
            request.query_params.get("following_only") == "true"
            and request.user.is_authenticated
        ):
            following_ids = list(
                Follow.objects.filter(follower=request.user).values_list(
                    "followee_id", flat=True
                )
            )
            if not following_ids:
                return Response([])
            filters.append({"terms": {"user_id": following_ids}})

        res = es.search(
            index=TWEET_INDEX,
            size=20,
            source=False,
            query={
                "bool": {
                    "must": [
                        {
                            "match": {
                                "content": {
                                    "query": q,
                                    "fuzziness": "AUTO",
                                }
                            }
                        }
                    ],
                    "filter": filters,
                }
            },
        )

        tweet_ids = [int(hit["_id"]) for hit in res["hits"]["hits"]]
        if not tweet_ids:
            return Response([])

        tweets_by_id = Tweet.objects.select_related("user").in_bulk(tweet_ids)
        ordered_tweets = [tweets_by_id[tid] for tid in tweet_ids if tid in tweets_by_id]

        serializer = TweetSer(ordered_tweets, many=True, context={"request": request})
        return Response(serializer.data)
