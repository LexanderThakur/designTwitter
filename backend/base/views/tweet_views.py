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
from ..models import Follow, Like, Tweet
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
    is_liked = serializers.BooleanField(read_only=True, default=False)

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
    page_size = 4
    skip = (page - 1) * page_size

    tweet_table = Tweet._meta.db_table
    follow_table = Follow._meta.db_table
    like_table = Like._meta.db_table

    tweets = list(
        Tweet.objects.raw(
            f"""
            SELECT t.*,
                   (l.id IS NOT NULL) AS is_liked,
                   COUNT(*) OVER() AS total_count
            FROM {tweet_table} t
            INNER JOIN {follow_table} f
              ON f.followee_id = t.user_id AND f.follower_id = %s
            LEFT JOIN {like_table} l
              ON l.tweet_id = t.id AND l.user_id = %s
            WHERE t.parent_id IS NULL
              AND t.user_id <> %s
            ORDER BY t.created_at DESC, t.id DESC
            LIMIT %s OFFSET %s
            """,
            [request.user.id, request.user.id, request.user.id, page_size, skip],
        ).prefetch_related("user")
    )

    total_count = tweets[0].total_count if tweets else 0
    total_pages = math.ceil(total_count / page_size)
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

    page_size = 4
    skip = (page - 1) * page_size

    tweet_table = Tweet._meta.db_table
    follow_table = Follow._meta.db_table
    like_table = Like._meta.db_table

    tweets = list(
        Tweet.objects.raw(
            f"""
            SELECT t.*,
                   (l.id IS NOT NULL) AS is_liked,
                   COUNT(*) OVER() AS total_count
            FROM {tweet_table} t
            LEFT JOIN {follow_table} f
              ON f.followee_id = t.user_id AND f.follower_id = %s
            LEFT JOIN {like_table} l
              ON l.tweet_id = t.id AND l.user_id = %s
            WHERE f.id IS NULL
              AND t.user_id <> %s
              AND t.parent_id IS NULL
            ORDER BY t.created_at DESC, t.id DESC
            LIMIT %s OFFSET %s
            """,
            [request.user.id, request.user.id, request.user.id, page_size, skip],
        ).prefetch_related("user")
    )

    total_count = tweets[0].total_count if tweets else 0
    total_pages = math.ceil(total_count / page_size)
    ser = TweetSer(tweets, many=True)

    return Response(
        {"results": ser.data, "count": total_count, "total_pages": total_pages}
    )


@extend_schema(
    parameters=[
        inline_serializer(
            name="page",
            fields={"page": serializers.IntegerField(required=False, default=1)},
        )
    ],
    responses={
        200: inline_serializer(
            name="MyTweetsResponse",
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
def my_tweets(request):
    page = max(1, int(request.query_params.get("page", 1)))

    page_size = 4
    skip = (page - 1) * page_size

    tweet_table = Tweet._meta.db_table
    like_table = Like._meta.db_table

    tweets = list(
        Tweet.objects.raw(
            f"""
            SELECT t.*,
                   (l.id IS NOT NULL) AS is_liked,
                   COUNT(*) OVER() AS total_count
            FROM {tweet_table} t
            LEFT JOIN {like_table} l
              ON l.tweet_id = t.id AND l.user_id = %s
            WHERE t.user_id = %s
            ORDER BY t.created_at DESC, t.id DESC
            LIMIT %s OFFSET %s
            """,
            [request.user.id, request.user.id, page_size, skip],
        ).prefetch_related("user")
    )

    total_count = tweets[0].total_count if tweets else 0
    total_pages = math.ceil(total_count / page_size)
    ser = TweetSer(tweets, many=True)
    return Response(
        {"results": ser.data, "count": total_count, "total_pages": total_pages}
    )


@extend_schema(
    parameters=[
        inline_serializer(
            name="tweet", fields={"tweet": serializers.IntegerField(required=True)}
        )
    ],
    responses={
        200: inline_serializer(
            name="RepliesResponse", fields={"results": TweetSer(many=True)}
        )
    },
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def replies(request):
    tweet_id = request.query_params.get("tweet", None)

    if not tweet_id:
        return Response({"replies": []}, status=200)

    tweet_table = Tweet._meta.db_table
    like_table = Like._meta.db_table

    tweets = list(
        Tweet.objects.raw(
            f"""
            SELECT t.*,
                   (l.id IS NOT NULL) AS is_liked
            FROM {tweet_table} t
            LEFT JOIN {like_table} l
              ON l.tweet_id = t.id AND l.user_id = %s
            WHERE t.parent_id = %s
            ORDER BY t.created_at DESC, t.id DESC
            """,
            [request.user.id, tweet_id],
        ).prefetch_related("user")
    )

    ser = TweetSer(tweets, many=True)
    return Response({"replies": ser.data}, status=200)


from django.contrib.postgres.search import (
    SearchVector,
    SearchQuery,
    SearchRank,
    TrigramWordSimilarity,
)
from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema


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


@extend_schema(
    parameters=[TweetSearchQuerySerializer],
    responses={200: TweetSer(many=True)},
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def search_tweets(request):
    query_ser = TweetSearchQuerySerializer(data=request.query_params)
    query_ser.is_valid(raise_exception=True)

    q = query_ser.validated_data["q"].strip()
    if not q:
        return Response([])

    qs = Tweet.objects.select_related("user")

    if query_ser.validated_data["top_level"]:
        qs = qs.filter(parent__isnull=True)

    if query_ser.validated_data["following_only"]:
        qs = qs.filter(user__followers__follower=request.user)

    vector = SearchVector("content", config="english")
    query = SearchQuery(q, config="english", search_type="websearch")

    tweets = (
        qs.annotate(
            search=vector,
            rank=SearchRank(vector, query),
            similarity=TrigramWordSimilarity(q, "content"),
        )
        .filter(Q(search=query) | Q(content__trigram_word_similar=q))
        .order_by("-rank", "-similarity", "-created_at")[:20]
    )

    ser = TweetSer(tweets, many=True)
    return Response(ser.data)
