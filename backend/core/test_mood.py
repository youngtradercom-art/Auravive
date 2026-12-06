from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class MoodTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='tracker',
            email='tracker@example.com',
            password='TestPassword123!',
        )
        self.client.force_authenticate(user=self.user)

    def test_mood_can_be_saved_without_a_date_or_time(self):
        # This used to save the mood but answer with a 500 error.
        response = self.client.post(
            reverse('mood-list'),
            {'mood_type': 'okay', 'note': 'Unwell'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertRegex(response.data['date'], r'^\d{4}-\d{2}-\d{2}$')
        self.assertRegex(response.data['time'], r'^\d{2}:\d{2}:\d{2}')

    def test_mood_keeps_the_date_and_time_it_is_given(self):
        response = self.client.post(
            reverse('mood-list'),
            {
                'mood_type': 'good',
                'date': '2026-12-04',
                'time': '19:58:00',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['date'], '2026-12-04')
        self.assertEqual(response.data['time'], '19:58:00')

    def test_unknown_mood_is_rejected(self):
        response = self.client.post(
            reverse('mood-list'),
            {'mood_type': 'not-a-mood'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('mood_type', response.data)

    def test_stats_work_after_saving_moods(self):
        for mood in ('amazing', 'bad'):
            self.client.post(
                reverse('mood-list'), {'mood_type': mood}, format='json'
            )

        response = self.client.get(reverse('mood-stats'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total'], 2)
        self.assertEqual(response.data['avg_mood'], 3.5)