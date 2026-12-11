from django.db import models

# Create your models here.
from django.contrib.auth import get_user_model

User = get_user_model()


class Tweet(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    content = models.CharField(max_length=255)
    parent = models.ForeignKey(
        "self", blank=True, null=True, on_delete=models.CASCADE, related_name="replies"
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="tweets")
    likes = models.IntegerField(default=0)


class Follow(models.Model):
    follower = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="following"
    )
    followee = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="followers"
    )
    # must be unqiue
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["follower", "followee"], name="follow_link_unique"
            )
        ]


class Like(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    tweet = models.ForeignKey(Tweet, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "tweet"], name="Like link unique")
        ]
