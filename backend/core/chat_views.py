import re

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from .models import ChatMessage, ChatMessageReport, SupportCircle
from .safety import CRISIS_HELP_LINES, EMERGENCY_NUMBERS, is_crisis_message

MAX_LENGTH = 500
PAGE_SIZE = 50
POLL_LIMIT = 100

LINK_PATTERN = re.compile(
    r'(https?://|www\.|\S+@\S+\.\S+|\b[\w-]+\.(?:com|net|org|info|co\.ke|ke)\b)',
    re.IGNORECASE,
)
PHONE_PATTERN = re.compile(r'(?:\+?\d[\s\-().]*){9,}')

UNSAFE_TEXT = (
    "For everyone's safety, please don't share links, email addresses or "
    "phone numbers in chat."
)


class ChatThrottle(UserRateThrottle):
    """At most 20 chat messages per minute for each person."""

    scope = 'chat_send'
    rate = '20/min'


def author_name(user):
    first = (user.first_name or '').strip()
    last = (user.last_name or '').strip()

    if first and last:
        return f'{first} {last[0]}.'

    return first or user.username


def serialize_message(message, viewer):
    return {
        'id': message.id,
        'author': author_name(message.user),
        'mine': message.user_id == viewer.id,
        'content': message.content,
        'created_at': message.created_at,
    }


class CircleChatView(APIView):
    permission_classes = [IsAuthenticated]

    def _circle_for_member(self, request, circle_id):
        circle = get_object_or_404(SupportCircle, pk=circle_id, is_active=True)

        if not circle.members.filter(id=request.user.id).exists():
            raise PermissionDenied('Join this support circle to use its chat.')

        return circle

    def get(self, request, circle_id):
        circle = self._circle_for_member(request, circle_id)

        visible = ChatMessage.objects.filter(
            circle=circle, is_hidden=False
        ).select_related('user')

        after = request.query_params.get('after')
        hidden_ids = []

        if after is None:
            messages = list(visible.order_by('-id')[:PAGE_SIZE])
            messages.reverse()
        else:
            try:
                after_id = int(after)
            except ValueError:
                return Response(
                    {'error': 'Invalid "after" value.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            messages = list(
                visible.filter(id__gt=after_id).order_by('id')[:POLL_LIMIT]
            )

            # Tell the page about messages hidden since it last asked.
            hidden_ids = list(
                ChatMessage.objects.filter(
                    circle=circle,
                    is_hidden=True,
                    id__gt=max(0, after_id - 200),
                ).values_list('id', flat=True)[:200]
            )

        return Response({
            'messages': [serialize_message(m, request.user) for m in messages],
            'hidden_ids': hidden_ids,
        })

    def post(self, request, circle_id):
        circle = self._circle_for_member(request, circle_id)

        throttle = ChatThrottle()

        if not throttle.allow_request(request, self):
            wait = throttle.wait()
            headers = {'Retry-After': str(int(wait))} if wait else {}

            return Response(
                {'error': 'You are sending messages too quickly. Please slow down.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
                headers=headers,
            )

        content = request.data.get('content', '')

        if not isinstance(content, str) or not content.strip():
            return Response(
                {'error': 'Please write a message.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        content = content.strip()

        if len(content) > MAX_LENGTH:
            return Response(
                {'error': f'Messages can be up to {MAX_LENGTH} characters.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if LINK_PATTERN.search(content) or PHONE_PATTERN.search(content):
            return Response(
                {'error': UNSAFE_TEXT},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # A message that suggests a crisis is posted (the person is reaching
        # out), flagged for staff to see first, and the sender is shown help.
        crisis = is_crisis_message(content)

        message = ChatMessage.objects.create(
            circle=circle,
            user=request.user,
            content=content,
            needs_review=crisis,
        )

        payload = {'message': serialize_message(message, request.user)}

        if crisis:
            payload['crisis_resources'] = {
                'emergency': EMERGENCY_NUMBERS,
                'helplines': CRISIS_HELP_LINES,
            }

        return Response(payload, status=status.HTTP_201_CREATED)


class ChatMessageReportView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, message_id):
        message = get_object_or_404(
            ChatMessage.objects.select_related('circle'), pk=message_id
        )

        if not message.circle.members.filter(id=request.user.id).exists():
            raise PermissionDenied('Join this support circle to use its chat.')

        if message.user_id == request.user.id:
            return Response(
                {'detail': 'You cannot report your own message.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ChatMessageReport.objects.get_or_create(
            message=message, reporter=request.user
        )

        # Hide it straight away, and leave the decision to the moderators.
        if not message.is_hidden:
            message.is_hidden = True
            message.save(update_fields=['is_hidden'])

        return Response({
            'detail': 'Thank you. The message was sent to the moderators.'
        })