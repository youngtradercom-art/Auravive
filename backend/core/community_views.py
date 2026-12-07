from rest_framework import serializers

from . import views
from .media_utils import (
    MediaStorageError,
    delete_media,
    media_url,
    upload_media,
)
from .serializers import (
    VIDEO_EXTENSIONS,
    CommunityPostSerializer as BaseCommunityPostSerializer,
    check_upload,
)

MAX_VIDEO_MB = 30


class CommunityPostSerializer(BaseCommunityPostSerializer):
    """Community posts whose photo or video is stored on Cloudinary."""

    class Meta(BaseCommunityPostSerializer.Meta):
        pass

    def validate_video(self, value):
        return check_upload(value, VIDEO_EXTENSIONS, MAX_VIDEO_MB, 'video')

    def validate(self, attrs):
        if attrs.get('image') and attrs.get('video'):
            raise serializers.ValidationError(
                'Please attach either a photo or a video, not both.'
            )

        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['image'] = (
            media_url(instance.image.name, 'image') if instance.image else None
        )
        data['video'] = (
            media_url(instance.video.name, 'video') if instance.video else None
        )
        return data

    def _store_files(self, validated_data):
        """Upload any new files and replace them with their stored paths."""
        uploaded = []

        try:
            for field, kind in (('image', 'image'), ('video', 'video')):
                new_file = validated_data.pop(field, None)

                if new_file:
                    path = upload_media(new_file, kind)
                    uploaded.append((path, kind))
                    validated_data[field] = path
        except MediaStorageError as exc:
            # Do not leave half of a failed post behind.
            for path, kind in uploaded:
                delete_media(path, kind)

            raise serializers.ValidationError(
                {field: [str(exc)]}
            ) from exc

        return validated_data

    def create(self, validated_data):
        return super().create(self._store_files(validated_data))

    def update(self, instance, validated_data):
        return super().update(instance, self._store_files(validated_data))


class CommunityPostViewSet(views.CommunityPostViewSet):
    serializer_class = CommunityPostSerializer

    def perform_destroy(self, instance):
        if instance.image:
            delete_media(instance.image.name, 'image')

        if instance.video:
            delete_media(instance.video.name, 'video')

        super().perform_destroy(instance)