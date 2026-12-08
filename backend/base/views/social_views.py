from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import serializers
from drf_spectacular.utils import extend_schema
from rest_framework import status
from django.shortcuts import get_object_or_404
from ..models import Tweet, Follow

from django.contrib.auth import get_user_model

User = get_user_model()


class FollowSer(serializers.ModelSerializer):
    class Meta:
        model = Follow
        fields = "__all__"


class FollowResponseSer(serializers.Serializer):
    message = serializers.CharField()


@extend_schema(
    request=None,
    responses={200: FollowResponseSer, 201: FollowResponseSer},
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def follow_user(request, followee_id):
    followee = get_object_or_404(User, id=followee_id)
    if followee == request.user:
        return Response(
            {"detail": "You cannot follow yourself"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    _, created = Follow.objects.get_or_create(
        follower=request.user,
        followee=followee,
    )
    if not created:
        return Response(
            {"message": "Already following"},
            status=status.HTTP_200_OK,
        )

    return Response({"message": "Now Following"}, status=status.HTTP_201_CREATED)


@extend_schema(request=None, responses={204: None})
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def unfollow_user(request, followee_id):

    obj = Follow.objects.filter(follower=request.user.id, followee=followee_id)

    if obj.exists():
        obj.delete()

    return Response(status=status.HTTP_204_NO_CONTENT)
