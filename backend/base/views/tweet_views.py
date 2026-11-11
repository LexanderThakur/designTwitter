from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import serializers
from drf_spectacular.utils import extend_schema
from rest_framework import status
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
