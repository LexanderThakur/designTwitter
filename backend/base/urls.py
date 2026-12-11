from django.urls import path
from .views import tweet_views, social_views

urlpatterns = [
    path("tweets/", tweet_views.create_tweet),
    path("tweets/<int:tweet_id>/", tweet_views.tweet_edit),
    path("users/follow/<int:followee_id>/", social_views.follow_user),
    path("users/unfollow/<int:followee_id>/", social_views.unfollow_user),
    path("feed/", tweet_views.feed),
    path("explore/", tweet_views.explore),
    path("tweets/search/", tweet_views.search_tweets),
    path("tweets/my/", tweet_views.my_tweets),
    path("tweets/replies/", tweet_views.replies),
    path("social/like/<int:tweet_id>/", social_views.like_tweet),
    path("social/unlike/<int:tweet_id>/", social_views.unlike_tweet),
]
