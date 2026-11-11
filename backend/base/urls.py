from django.urls import path
from .views import tweet_views

urlpatterns = [
    path("tweets/", tweet_views.create_tweet),
    path("tweets/<int:tweet_id>/", tweet_views.tweet_edit),
]
