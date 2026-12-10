import hmac
import logging
from datetime import timedelta

from django.http import Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from . import billing, mpesa
from .models import Payment

logger = logging.getLogger(__name__)


class CheckoutThrottle(UserRateThrottle):
    """At most 10 payment attempts an hour for each person."""

    scope = 'billing_checkout'
    rate = '10/hour'


def _masked(phone):
    return f'{phone[:6]}***{phone[-3:]}' if len(phone) > 9 else '***'


def payment_payload(payment, user):
    data = {
        'id': payment.id,
        'status': payment.status,
        'plan': payment.plan,
        'amount': payment.amount,
        'receipt': payment.mpesa_receipt,
        'message': mpesa.friendly_message(payment.status, payment.result_code),
    }

    if payment.status == 'paid':
        data['premium_until'] = user.premium_until

    return data


class PlansView(APIView):
    """What can be bought. Prices come from the server settings only."""

    permission_classes = [AllowAny]

    def get(self, request):
        plans = mpesa.get_plans() if mpesa.is_open() else []

        return Response({
            'payments_open': bool(plans),
            'environment': mpesa.environment(),
            'currency': 'KES',
            'plans': plans,
        })


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not mpesa.is_open():
            return Response(
                {'error': 'Premium payments are not open yet.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # The price comes from the server. Any amount sent by the page is ignored.
        plan = mpesa.get_plan(request.data.get('plan'))

        if not plan:
            return Response(
                {'error': 'Please choose a plan.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        phone = mpesa.normalize_phone(request.data.get('phone'))

        if not phone:
            return Response(
                {'error': 'Enter a valid Safaricom number, for example 0712 345 678.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        throttle = CheckoutThrottle()

        if not throttle.allow_request(request, self):
            return Response(
                {'error': 'Too many payment attempts. Please try again later.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        waiting = Payment.objects.filter(
            user=request.user,
            status='pending',
            created_at__gte=timezone.now() - timedelta(minutes=2),
        ).first()

        if waiting:
            return Response(
                {
                    'error': 'You already have a payment waiting. Enter your M-Pesa PIN or wait a minute.',
                    'payment_id': waiting.id,
                },
                status=status.HTTP_409_CONFLICT,
            )

        payment = Payment.objects.create(
            user=request.user,
            plan=plan['id'],
            amount=plan['amount'],
            days=plan['days'],
            phone=phone,
            environment=mpesa.environment(),
        )

        try:
            result = mpesa.stk_push(
                phone, plan['amount'], f'AURA{payment.id}', 'Premium'
            )
        except mpesa.MpesaError as exc:
            payment.status = 'failed'
            payment.result_desc = str(exc)[:255]
            payment.save(update_fields=['status', 'result_desc', 'updated_at'])
            logger.error(
                'Payment %s could not be started for %s', payment.id, _masked(phone)
            )
            return Response(
                {'error': exc.user_message},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        payment.checkout_request_id = result['checkout_request_id']
        payment.merchant_request_id = result['merchant_request_id']
        payment.save(
            update_fields=[
                'checkout_request_id', 'merchant_request_id', 'updated_at',
            ]
        )

        return Response(
            {
                'payment_id': payment.id,
                'status': 'pending',
                'message': result['message'] or 'Check your phone and enter your M-Pesa PIN.',
            },
            status=status.HTTP_201_CREATED,
        )


class PaymentStatusView(APIView):
    """The page asks this every few seconds while the customer pays."""

    permission_classes = [IsAuthenticated]

    def get(self, request, payment_id):
        payment = get_object_or_404(Payment, pk=payment_id, user=request.user)

        if payment.status == 'pending':
            payment = billing.reconcile(payment)

        request.user.refresh_from_db()
        return Response(payment_payload(payment, request.user))


class PaymentCallbackView(APIView):
    """Where M-Pesa posts the result. Only the right secret address works."""

    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = []

    ACCEPTED = {'ResultCode': 0, 'ResultDesc': 'Accepted'}

    def post(self, request, token):
        expected = mpesa.get_config()['callback_token']

        if not expected or not hmac.compare_digest(
            token.encode(), expected.encode()
        ):
            raise Http404

        body = request.data if isinstance(request.data, dict) else {}
        stk = (body.get('Body') or {}).get('stkCallback') or {}
        items = (stk.get('CallbackMetadata') or {}).get('Item') or []
        metadata = {
            item.get('Name'): item.get('Value')
            for item in items
            if isinstance(item, dict)
        }

        checkout_id = stk.get('CheckoutRequestID')
        payment = (
            Payment.objects.filter(checkout_request_id=checkout_id).first()
            if checkout_id
            else None
        )

        if not payment:
            logger.warning('Callback for an unknown payment was ignored')
            return Response(self.ACCEPTED)

        try:
            result_code = int(stk.get('ResultCode'))
        except (TypeError, ValueError):
            return Response(self.ACCEPTED)

        try:
            billing.handle_callback(
                payment, result_code, stk.get('ResultDesc', ''), metadata, body
            )
        except Exception:
            # Always answer M-Pesa. The status check will settle it later.
            logger.exception('Could not process the callback for payment %s', payment.id)

        return Response(self.ACCEPTED)