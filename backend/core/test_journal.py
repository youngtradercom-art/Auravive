from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


def make_user(name):
    return User.objects.create_user(
        username=name,
        email=f'{name}@example.com',
        password='TestPassword123!',
    )


class JournalTests(APITestCase):

    def setUp(self):
        self.user = make_user('writer')
        self.other = make_user('reader')
        self.client.force_authenticate(user=self.user)

    def create(self, **extra):
        payload = {
            'category': 'daily',
            'title': 'A title',
            'content': 'Some words',
            'entry_date': '2026-12-05',
        }
        payload.update(extra)

        return self.client.post(
            reverse('journal-list'), payload, format='json'
        )

    def test_entry_can_be_saved_with_a_category_word(self):
        response = self.create(category='gratitude')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['category'], 'gratitude')

    def test_entry_can_be_saved_without_a_category(self):
        response = self.client.post(
            reverse('journal-list'),
            {'title': 'No category', 'content': 'Words'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIsNone(response.data['category'])

    def test_unknown_category_is_rejected(self):
        response = self.create(category='not-a-category')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('category', response.data)

    def test_entries_can_be_filtered_by_category_word(self):
        self.create(category='daily', title='One')
        self.create(category='pain', title='Two')

        response = self.client.get(
            reverse('journal-list'), {'category': 'pain'}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['title'], 'Two')

    def test_people_only_see_their_own_entries(self):
        self.create()

        self.client.force_authenticate(user=self.other)
        response = self.client.get(reverse('journal-list'))

        self.assertEqual(response.data['count'], 0)

    def test_update_keeps_the_category(self):
        created = self.create(category='growth')

        response = self.client.patch(
            reverse('journal-detail', kwargs={'pk': created.data['id']}),
            {'title': 'Renamed'},
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Renamed')
        self.assertEqual(response.data['category'], 'growth')