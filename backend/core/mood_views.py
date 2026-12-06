from django.utils import timezone
from rest_framework import serializers

from . import views
from .serializers import MoodSerializer as BaseMoodSerializer


def current_local_time():
    return timezone.localtime().time().replace(microsecond=0)


class MoodSerializer(BaseMoodSerializer):
    # The model's own defaults hand back a datetime, which the API refuses
    # to turn into a date, so saving a mood answered with an error even though
    # it had been saved. These give a proper date and time in Kenya's timezone.
    date = serializers.DateField(default=timezone.localdate)
    time = serializers.TimeField(default=current_local_time)

    class Meta(BaseMoodSerializer.Meta):
        pass


class MoodViewSet(views.MoodViewSet):
    serializer_class = MoodSerializer