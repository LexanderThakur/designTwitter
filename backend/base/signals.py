# tweets/signals.py
from django.db import transaction
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from elasticsearch import NotFoundError

from .models import Tweet
from .es_client import es, TWEET_INDEX, tweet_to_doc


@receiver(post_save, sender=Tweet)
def sync_tweet_to_es(sender, instance, **kwargs):
    def _index():
        es.index(
            index=TWEET_INDEX,
            id=str(instance.id),
            document=tweet_to_doc(instance),
        )

    # Only write to ES after Postgres actually commits the transaction
    transaction.on_commit(_index)


@receiver(post_delete, sender=Tweet)
def delete_tweet_from_es(sender, instance, **kwargs):
    def _delete():
        try:
            es.delete(index=TWEET_INDEX, id=str(instance.id))
        except NotFoundError:
            pass  # Ignore if it was already missing from ES

    transaction.on_commit(_delete)
