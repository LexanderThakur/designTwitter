from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import serializers
from drf_spectacular.utils import extend_schema
from rest_framework import status
from django.shortcuts import get_object_or_404
from ..models import Tweet


class TweetCreateSer(serializers.ModelSerializer):
    parent = serializers.PrimaryKeyRelatedField(
        queryset=Tweet.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Tweet
        exclude = ["user"]


@extend_schema(request=TweetCreateSer)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_tweet(request):

    ser = TweetCreateSer(data=request.data)
    if ser.is_valid(raise_exception=True):
        ser.save(user=request.user)
        return Response({"message": "Tweet created"}, status=status.HTTP_201_CREATED)

    return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)


class TweetSer(serializers.ModelSerializer):
    class Meta:
        model = Tweet
        fields = "__all__"
        read_only_fields = ["created_at", "id", "parent", "user"]


@extend_schema(request=TweetSer)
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
