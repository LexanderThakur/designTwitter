from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "prints a String message"

    def handle(self, *args, **options):
        self.stdout.write("Hello World part 2")
