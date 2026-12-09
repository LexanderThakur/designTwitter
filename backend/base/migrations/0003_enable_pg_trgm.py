from django.contrib.postgres.operations import TrigramExtension
from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("base", "0002_tweet_likes"),
    ]

    operations = [
        TrigramExtension(),
    ]
