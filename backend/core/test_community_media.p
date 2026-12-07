import io
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .media_utils import MediaStorageError
from .models import CommunityPost

User = get_user_model()

FAKE_PATH = 'v1700000000/auravive/community/abc123.jpg'
FAKE_URL = 'https://res.cloudinary.com/demo/image/upload/f_auto/abc123'


def make_user(name):
    return User.objects.create_user(
        username=name,
        email=f'{name}@example.com',
        password='TestPassword123!',
    )


def make_image(name='photo.jpg'):
    buffer = io.BytesIO()
    Image.new('RGB', (20, 20), 'blue').save(buffer, 'JPEG')
    return SimpleUploadedFile(
        name, buffer.getvalue(), content_type='image/jpeg'
    )


class CommunityMediaTests(APITestCase):

    def setUp(self):
        self.user = make_user('poster')
        self.client.force_authenticate(user=self.user)
        self.url = reverse('post-list')

    def test_text_post_works_without_any_media(self):
        response = self.client.post(
            self.url, {'content': 'Just words'}, format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIsNone(response.data['image'])
        self.assertIsNone(response.data['video'])

    @patch('core.community_views.media_url', return_value=FAKE_URL)
    @patch('core.community_views.upload_media', return_value=FAKE_PATH)
    def test_photo_is_uploaded_and_its_address_returned(self, upload, _url):
        response = self.client.post(
            self.url,
            {'content': 'With a photo', 'image': make_image()},
            format='multipart',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['image'], FAKE_URL)
        upload.assert_called_once()
        self.assertEqual(upload.call_args[0][1], 'image')
        self.assertEqual(CommunityPost.objects.get().image.name, FAKE_PATH)

    def test_a_photo_and_a_video_together_are_rejected(self):
        response = self.client.post(
            self.url,
            {
                'content': 'Too much',
                'image': make_image(),
                'video': SimpleUploadedFile(
                    'clip.mp4', b'video', content_type='video/mp4'
                ),
            },
            format='multipart',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unsupported_video_format_is_rejected(self):
        response = self.client.post(
            self.url,
            {
                'content': 'Bad file',
                'video': SimpleUploadedFile(
                    'program.exe', b'MZ', content_type='application/octet-stream'
                ),
            },
            format='multipart',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('video', response.data)

    @patch(
        'core.community_views.upload_media',
        side_effect=MediaStorageError('Your file could not be uploaded.'),
    )
    def test_a_storage_failure_gives_a_clear_error_and_saves_nothing(self, _upload):
        response = self.client.post(
            self.url,
            {'content': 'Will fail', 'image': make_image()},
            format='multipart',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('image', response.data)
        self.assertEqual(CommunityPost.objects.count(), 0)

    @patch('core.community_views.delete_media')
    def test_deleting_a_post_removes_its_stored_photo(self, delete):
        post = CommunityPost.objects.create(
            user=self.user, content='Bye', image=FAKE_PATH
        )

        response = self.client.delete(
            reverse('post-detail', kwargs={'pk': post.pk})
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        delete.assert_called_once_with(FAKE_PATH, 'image')
        self.assertFalse(CommunityPost.objects.filter(pk=post.pk).exists())

    def test_old_local_files_do_not_break_the_feed(self):
        # Posts saved before Cloudinary point at files that no longer exist.
        CommunityPost.objects.create(
            user=self.user, content='Old', image='community_posts/old.jpg'
        )

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNone(response.data['results'][0]['image'])