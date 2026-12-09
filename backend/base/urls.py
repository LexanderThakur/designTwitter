from django.urls import path
from .views import tweet_views, social_views

from base.views.tweet_views import TweetSearchView

urlpatterns = [
    path("tweets/", tweet_views.create_tweet),
    path("tweets/<int:tweet_id>/", tweet_views.tweet_edit),
    path("users/follow/<int:followee_id>/", social_views.follow_user),
    path("users/unfollow/<int:followee_id>/", social_views.unfollow_user),
    path("feed/", tweet_views.feed),
    path("explore/", tweet_views.explore),
    path("tweets/search/", TweetSearchView.as_view(), name="tweet-search"),
]
