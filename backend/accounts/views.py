from django.shortcuts import render

# Create your views here.


from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.response import Response
from rest_framework import serializers

from drf_spectacular.utils import extend_schema
from django.contrib.auth import get_user_model, authenticate
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import AccessToken

User = get_user_model()


class RegisterSer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ["email", "password", "handle"]

    # email = serializers.EmailField()

    # password = serializers.CharField()
    # handle = serializers.CharField()


class AuthResponseSer(serializers.Serializer):
    message = serializers.CharField()
    token = serializers.CharField()


@extend_schema(request=RegisterSer, responses={201: AuthResponseSer})
@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def register(request):

    ser = RegisterSer(data=request.data)
    if ser.is_valid(raise_exception=True):

        user = User.objects.create_user(
            email=ser.data.get("email"),
            username=ser.data.get("email"),
            password=ser.data.get("password"),
            handle=ser.data.get("handle"),
        )

        token = AccessToken.for_user(user)

        return Response(
            {"message": "Created Succesfully", "token": str(token)}, status=201
        )


class LoginSer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()


@extend_schema(request=LoginSer, responses={200: AuthResponseSer})
@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def login(request):

    ser = LoginSer(data=request.data)
    if ser.is_valid(raise_exception=True):

        user = authenticate(
            username=ser.data.get("email"), password=ser.data.get("password")
        )
        if not user:
            return Response({"detail": "Email or Password invalid"}, status=401)

        token = AccessToken.for_user(user)

        return Response(
            {"message": "Logged in  Succesfully", "token": str(token)}, status=200
        )


class MeSer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["username", "handle"]


@extend_schema(request=None, responses={200: MeSer})
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):

    ser = MeSer(request.user)

    return Response(ser.data)
