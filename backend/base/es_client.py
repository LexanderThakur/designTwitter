# tweets/es_client.py
from django.conf import settings
from elasticsearch import Elasticsearch

es = Elasticsearch(settings.ELASTICSEARCH_URL)

TWEET_INDEX = "tweets"

TWEET_SETTINGS = {
    "number_of_shards": 1,
    "number_of_replicas": 0,  # Required on a 1-node setup so cluster health stays green
}

TWEET_MAPPINGS = {
    "properties": {
        "content": {
            "type": "text"
        },  # Analyzed (tokenized) for full-text & fuzzy search
        "user_id": {"type": "integer"},  # Exact numeric filtering (e.g., by author)
        "is_reply": {"type": "boolean"},  # Exact filter to include/exclude replies
        "likes": {"type": "integer"},  # Sorting or range filtering
        "created_at": {"type": "date"},  # Sorting by newest
    }
}


def ensure_tweet_index():
    """Creates the index with our mapping if it doesn't exist yet."""
    if not es.indices.exists(index=TWEET_INDEX):
        es.indices.create(
            index=TWEET_INDEX,
            settings=TWEET_SETTINGS,
            mappings=TWEET_MAPPINGS,
        )


def tweet_to_doc(tweet):
    """Converts a Django Tweet model instance into an ES document dict."""
    return {
        "content": tweet.content,
        "user_id": tweet.user_id,  # Uses raw FK column; avoids extra SQL query
        "is_reply": tweet.parent_id is not None,  # Same: parent_id doesn't hit Postgres
        "likes": tweet.likes,
        "created_at": tweet.created_at.isoformat(),
    }
