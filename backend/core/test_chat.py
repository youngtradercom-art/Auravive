from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ChatMessage, SupportCircle

User = get_user_model()


def make_user(name, **extra):
    return User.objects.create_user(
        username=name,
        email=f'{name}@example.com',
        password='TestPassword123!',
        **extra
    )


class CircleChatTests(APITestCase):

    def setUp(self):
        cache.clear()

        self.member = make_user('member', first_name='Amina', last_name='Otieno')
        self.other = make_user('other')
        self.outsider = make_user('outsider')

        self.circle = SupportCircle.objects.create(
            name='Test circle',
            description='A circle.',
            category='anxiety',
            icon='heart',
        )
        self.circle.members.add(self.member, self.other)

        self.url = reverse('circle-chat', kwargs={'circle_id': self.circle.id})
        self.client.force_authenticate(user=self.member)

    def send(self, text):
        return self.client.post(self.url, {'content': text}, format='json')

    def add(self, user, text, **extra):
        return ChatMessage.objects.create(
            circle=self.circle, user=user, content=text, **extra
        )

    def test_member_can_send_and_read_messages(self):
        response = self.send('Hello everyone')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['message']['author'], 'Amina O.')
        self.assertTrue(response.data['message']['mine'])

        listing = self.client.get(self.url)

        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertEqual(len(listing.data['messages']), 1)
        self.assertEqual(listing.data['messages'][0]['content'], 'Hello everyone')

    def test_people_outside_the_circle_cannot_read_or_write(self):
        self.client.force_authenticate(user=self.outsider)

        self.assertEqual(
            self.client.get(self.url).status_code, status.HTTP_403_FORBIDDEN
        )
        self.assertEqual(
            self.send('Let me in').status_code, status.HTTP_403_FORBIDDEN
        )
        self.assertEqual(ChatMessage.objects.count(), 0)

    def test_links_emails_and_phone_numbers_are_rejected(self):
        for text in (
            'Visit https://example.com now',
            'Write to me at someone@example.com',
            'Call me on 0712 345 678',
            'See www.example.org',
        ):
            with self.subTest(text=text):
                response = self.send(text)

                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.assertEqual(ChatMessage.objects.count(), 0)

    def test_empty_and_overlong_messages_are_rejected(self):
        self.assertEqual(self.send('   ').status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(
            self.send('a' * 501).status_code, status.HTTP_400_BAD_REQUEST
        )

    def test_crisis_message_is_posted_flagged_and_gets_help(self):
        response = self.send('I want to die')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('crisis_resources', response.data)
        self.assertTrue(response.data['crisis_resources']['helplines'])
        self.assertTrue(ChatMessage.objects.get().needs_review)

    def test_polling_returns_only_newer_messages(self):
        first = self.add(self.other, 'one')
        second = self.add(self.other, 'two')
        third = self.add(self.other, 'three')

        response = self.client.get(self.url, {'after': first.id})

        ids = [m['id'] for m in response.data['messages']]
        self.assertEqual(ids, [second.id, third.id])

    def test_reporting_hides_a_message_for_everyone(self):
        message = self.add(self.other, 'Something unkind')

        report = self.client.post(
            reverse('chat-message-report', kwargs={'message_id': message.id})
        )

        self.assertEqual(report.status_code, status.HTTP_200_OK)

        message.refresh_from_db()
        self.assertTrue(message.is_hidden)

        self.client.force_authenticate(user=self.other)
        listing = self.client.get(self.url)
        self.assertEqual(listing.data['messages'], [])

    def test_hidden_messages_are_announced_to_pollers(self):
        hidden = self.add(self.other, 'Hidden one', is_hidden=True)
        visible = self.add(self.other, 'Visible one')

        response = self.client.get(self.url, {'after': 0})

        self.assertEqual(
            [m['id'] for m in response.data['messages']], [visible.id]
        )
        self.assertIn(hidden.id, response.data['hidden_ids'])

    def test_people_cannot_report_their_own_message(self):
        message = self.add(self.member, 'Mine')

        report = self.client.post(
            reverse('chat-message-report', kwargs={'message_id': message.id})
        )

        self.assertEqual(report.status_code, status.HTTP_400_BAD_REQUEST)