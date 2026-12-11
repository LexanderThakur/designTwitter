from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth.hashers import make_password
from pathlib import Path
import json
from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()
from base.models import Tweet


class Command(BaseCommand):
    def _load_json(self, file_path: Path) -> dict:
        if not file_path.is_file():
            raise CommandError(f"Seed file not found: {file_path}")

        try:
            with file_path.open("r", encoding="utf-8") as f:
                return json.load(f)
        except json.JSONDecodeError as err:
            raise CommandError(
                f"Broken JSON at line {err.lineno}, col {err.colno}: {err.msg}"
            )

    def handle(self, *args, **options):

        data_path = Path(__file__).resolve().parent.parent / "data" / "seed_data.json"

        data = self._load_json(data_path)

        with transaction.atomic():
            users = {}
            for u in data["users"]:
                user, _ = User.objects.get_or_create(
                    handle=u["handle"],
                    defaults={
                        "username": u["email"],
                        "handle": u["handle"],
                        "password": make_password(u["password"]),
                        "email": u["email"],
                    },
                )
                users[u["handle"]] = user

            posts = {}
            for item in data["posts"] + data["replies"]:
                post, _ = Tweet.objects.get_or_create(
                    user=users[item["user"]],
                    content=item["content"],
                    defaults={
                        "parent": posts[item["parent"]] if item["parent"] else None,
                        "likes": item["likes"],
                    },
                )
                posts[item["id"]] = post

        self.stdout.write(self.style.SUCCESS("Database seeded!"))
