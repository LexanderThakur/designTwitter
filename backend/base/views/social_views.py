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


@extend_schema(request=FollowSer)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def follow_user(request, followee_id):

    ser = FollowSer(data={"follower": request.user.id, "followee": followee_id})
    if ser.is_valid(raise_exception=True):
        ser.save()

    return Response({"message": "Now Following"}, status=201)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def unfollow_user(request, followee_id):
    obj = Follow.objects.filter(follower=request.user.id, followee=followee_id)
    if obj:
        obj.delete()
    return Response(status=204)
