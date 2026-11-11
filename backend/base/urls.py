from django.urls import path
from .views import tweet_views

urlpatterns = [path("tweets/", tweet_views.create_tweet)]
