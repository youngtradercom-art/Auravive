from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views
from . import ai_views
from . import billing_views
from . import chat_views
from . import circle_views
from . import community_views
from . import journal_views
from . import mood_views


router = DefaultRouter()

router.register(r'moods', mood_views.MoodViewSet, basename='mood')
router.register(r'journals', journal_views.JournalEntryViewSet, basename='journal')
router.register(r'goals', views.GoalViewSet, basename='goal')
router.register(r'mindfulness', views.MindfulnessActivityViewSet, basename='mindfulness')
router.register(r'mindfulness-sessions', views.MindfulnessSessionViewSet, basename='mindfulness-session')
router.register(r'posts', community_views.CommunityPostViewSet, basename='post')
router.register(r'circles', circle_views.SupportCircleViewSet, basename='circle')
router.register(r'resources', views.ResourceViewSet, basename='resource')
router.register(r'courses', views.CourseViewSet, basename='course')
router.register(r'psychologists', views.PsychologistViewSet, basename='psychologist')
router.register(r'bookings', views.BookingViewSet, basename='booking')


urlpatterns = [
    path('', include(router.urls)),

    path(
        'billing/plans/',
        billing_views.PlansView.as_view(),
        name='billing-plans'
    ),

    path(
        'billing/checkout/',
        billing_views.CheckoutView.as_view(),
        name='billing-checkout'
    ),

    path(
        'billing/payments/<int:payment_id>/',
        billing_views.PaymentStatusView.as_view(),
        name='billing-payment'
    ),

    path(
        'billing/payments/callback/<str:token>/',
        billing_views.PaymentCallbackView.as_view(),
        name='billing-callback'
    ),

    path(
        'circles/<int:circle_id>/chat/',
        chat_views.CircleChatView.as_view(),
        name='circle-chat'
    ),

    path(
        'chat/messages/<int:message_id>/report/',
        chat_views.ChatMessageReportView.as_view(),
        name='chat-message-report'
    ),

    path(
        'ai/chat/',
        ai_views.AIChatView.as_view(),
        name='ai-chat'
    ),

    path(
        'ai/sessions/',
        ai_views.AISessionListCreateView.as_view(),
        name='ai-sessions'
    ),

    path(
        'ai/sessions/<int:session_id>/messages/',
        ai_views.AISessionMessagesView.as_view(),
        name='ai-session-messages'
    ),

    path(
        'ai/sessions/<int:session_id>/',
        ai_views.AISessionDetailView.as_view(),
        name='ai-session-detail'
    ),

    path(
        'ai/book-psychologist/',
        ai_views.AIBookPsychologistView.as_view(),
        name='ai-book-psychologist'
    ),
]