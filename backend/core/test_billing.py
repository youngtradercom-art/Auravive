import os
from datetime import timedelta
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import SimpleTestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from . import mpesa
from .models import Payment

User = get_user_model()

ENV = {
    'MPESA_ENV': 'sandbox',
    'MPESA_CONSUMER_KEY': 'test-key',
    'MPESA_CONSUMER_SECRET': 'test-secret',
    'MPESA_SHORTCODE': '174379',
    'MPESA_PASSKEY': 'test-passkey',
    'MPESA_CALLBACK_TOKEN': 'test-callback-token',
    'MPESA_CALLBACK_BASE_URL': 'https://api.example.com',
    'MPESA_VERIFY_WITH_QUERY': 'false',
    'PAYMENTS_OPEN': 'true',
    'PREMIUM_PRICE_MONTHLY_KES': '500',
    'PREMIUM_PRICE_YEARLY_KES': '5000',
}

TOKEN = 'test-callback-token'
CHECKOUT_ID = 'ws_CO_123'


def make_user(name, **extra):
    return User.objects.create_user(
        username=name,
        email=f'{name}@example.com',
        password='TestPassword123!',
        **extra
    )


def make_payment(user, **extra):
    data = {
        'user': user,
        'plan': 'premium_monthly',
        'amount': 500,
        'days': 30,
        'phone': '254712345678',
        'checkout_request_id': CHECKOUT_ID,
        'merchant_request_id': 'mr_1',
    }
    data.update(extra)
    return Payment.objects.create(**data)


def callback_body(code=0, amount=500, receipt='QWE123ABCD', checkout_id=CHECKOUT_ID):
    stk = {
        'MerchantRequestID': 'mr_1',
        'CheckoutRequestID': checkout_id,
        'ResultCode': code,
        'ResultDesc': 'The service request is processed successfully.' if code == 0 else 'Request cancelled by user',
    }

    if code == 0:
        stk['CallbackMetadata'] = {
            'Item': [
                {'Name': 'Amount', 'Value': amount},
                {'Name': 'MpesaReceiptNumber', 'Value': receipt},
                {'Name': 'TransactionDate', 'Value': 20261208120000},
                {'Name': 'PhoneNumber', 'Value': 254712345678},
            ]
        }

    return {'Body': {'stkCallback': stk}}


class PhoneTests(SimpleTestCase):

    def test_common_ways_of_writing_a_number_are_understood(self):
        for raw in ('0712 345 678', '+254712345678', '254712345678', '712345678', '0112345678'):
            with self.subTest(raw=raw):
                self.assertIsNotNone(mpesa.normalize_phone(raw))

        self.assertEqual(mpesa.normalize_phone('0712 345 678'), '254712345678')
        self.assertEqual(mpesa.normalize_phone('+254712345678'), '254712345678')

    def test_bad_numbers_are_rejected(self):
        for raw in ('', None, '12345', '0212345678', 'abcdefghij', '2547123456789'):
            with self.subTest(raw=raw):
                self.assertIsNone(mpesa.normalize_phone(raw))


class BillingTestCase(APITestCase):

    def setUp(self):
        cache.clear()

        patcher = patch.dict(os.environ, ENV)
        patcher.start()
        self.addCleanup(patcher.stop)

        self.user = make_user('payer')
        self.client.force_authenticate(user=self.user)

    def callback_url(self, token=TOKEN):
        return reverse('billing-callback', kwargs={'token': token})

    def post_callback(self, body, token=TOKEN):
        self.client.force_authenticate(user=None)
        return self.client.post(self.callback_url(token), body, format='json')


class PlansTests(BillingTestCase):

    def test_plans_are_listed_when_payments_are_open(self):
        response = self.client.get(reverse('billing-plans'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['payments_open'])
        self.assertEqual(response.data['environment'], 'sandbox')
        self.assertEqual(
            [plan['amount'] for plan in response.data['plans']], [500, 5000]
        )

    def test_nothing_is_offered_when_payments_are_switched_off(self):
        with patch.dict(os.environ, {'PAYMENTS_OPEN': 'false'}):
            response = self.client.get(reverse('billing-plans'))

        self.assertFalse(response.data['payments_open'])
        self.assertEqual(response.data['plans'], [])

    def test_nothing_is_offered_when_credentials_are_missing(self):
        with patch.dict(os.environ, {'MPESA_CONSUMER_KEY': ''}):
            response = self.client.get(reverse('billing-plans'))

        self.assertFalse(response.data['payments_open'])


class CheckoutTests(BillingTestCase):

    def checkout(self, **extra):
        payload = {'plan': 'premium_monthly', 'phone': '0712 345 678'}
        payload.update(extra)
        return self.client.post(reverse('billing-checkout'), payload, format='json')

    def test_login_is_required(self):
        self.client.force_authenticate(user=None)

        self.assertEqual(
            self.checkout().status_code, status.HTTP_401_UNAUTHORIZED
        )

    def test_bad_phone_and_unknown_plan_are_rejected(self):
        self.assertEqual(
            self.checkout(phone='12345').status_code, status.HTTP_400_BAD_REQUEST
        )
        self.assertEqual(
            self.checkout(plan='free_forever').status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Payment.objects.count(), 0)

    def test_checkout_is_refused_while_payments_are_closed(self):
        with patch.dict(os.environ, {'PAYMENTS_OPEN': 'false'}):
            response = self.checkout()

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    @patch('core.mpesa.stk_push', return_value={
        'merchant_request_id': 'mr_1',
        'checkout_request_id': CHECKOUT_ID,
        'message': 'Enter your PIN',
    })
    def test_the_server_decides_the_price(self, push):
        # The page tries to pay KES 1. The server charges the real price.
        response = self.checkout(amount=1)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        payment = Payment.objects.get()
        self.assertEqual(payment.amount, 500)
        self.assertEqual(payment.days, 30)
        self.assertEqual(payment.status, 'pending')
        self.assertEqual(push.call_args[0][0], '254712345678')
        self.assertEqual(push.call_args[0][1], 500)

    @patch('core.mpesa.stk_push', side_effect=mpesa.MpesaError('refused', 'Try again.'))
    def test_a_refused_prompt_is_reported_and_recorded(self, _push):
        response = self.checkout()

        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        self.assertEqual(response.data['error'], 'Try again.')
        self.assertEqual(Payment.objects.get().status, 'failed')

    @patch('core.mpesa.stk_push', return_value={
        'merchant_request_id': 'mr_1',
        'checkout_request_id': CHECKOUT_ID,
        'message': '',
    })
    def test_a_second_attempt_while_one_is_waiting_is_refused(self, _push):
        first = self.checkout()
        second = self.checkout()

        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(second.data['payment_id'], first.data['payment_id'])
        self.assertEqual(Payment.objects.count(), 1)


class CallbackTests(BillingTestCase):

    def test_the_wrong_secret_address_is_refused(self):
        make_payment(self.user)

        response = self.post_callback(callback_body(), token='not-the-secret')

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.user.refresh_from_db()
        self.assertFalse(self.user.is_premium)

    def test_a_successful_payment_gives_thirty_days_of_premium(self):
        payment = make_payment(self.user)

        response = self.post_callback(callback_body())

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['ResultCode'], 0)

        self.user.refresh_from_db()
        payment.refresh_from_db()

        self.assertTrue(self.user.is_premium)
        remaining = self.user.premium_until - timezone.now()
        self.assertGreater(remaining, timedelta(days=29, hours=23))
        self.assertLessEqual(remaining, timedelta(days=30))
        self.assertEqual(payment.status, 'paid')
        self.assertEqual(payment.mpesa_receipt, 'QWE123ABCD')

    def test_a_repeated_callback_does_not_give_premium_twice(self):
        make_payment(self.user)

        self.post_callback(callback_body())
        self.user.refresh_from_db()
        first_end = self.user.premium_until

        self.post_callback(callback_body())
        self.user.refresh_from_db()

        self.assertEqual(self.user.premium_until, first_end)

    def test_paying_early_adds_time_after_the_current_end(self):
        self.user.plan_type = 'premium'
        self.user.premium_until = timezone.now() + timedelta(days=10)
        self.user.save()
        make_payment(self.user)

        self.post_callback(callback_body())
        self.user.refresh_from_db()

        remaining = self.user.premium_until - timezone.now()
        self.assertGreater(remaining, timedelta(days=39, hours=23))
        self.assertLessEqual(remaining, timedelta(days=40))

    def test_a_wrong_amount_does_not_give_premium(self):
        payment = make_payment(self.user)

        self.post_callback(callback_body(amount=1))

        self.user.refresh_from_db()
        payment.refresh_from_db()
        self.assertFalse(self.user.is_premium)
        self.assertEqual(payment.status, 'failed')

    def test_a_decimal_amount_is_accepted(self):
        make_payment(self.user)

        self.post_callback(callback_body(amount=500.0))

        self.user.refresh_from_db()
        self.assertTrue(self.user.is_premium)

    def test_a_cancelled_payment_gives_nothing(self):
        payment = make_payment(self.user)

        self.post_callback(callback_body(code=1032))

        self.user.refresh_from_db()
        payment.refresh_from_db()
        self.assertFalse(self.user.is_premium)
        self.assertEqual(payment.status, 'cancelled')

    def test_unknown_payments_and_odd_bodies_are_accepted_quietly(self):
        for body in (
            callback_body(checkout_id='ws_CO_unknown'),
            {'unexpected': True},
            {},
        ):
            with self.subTest(body=body):
                response = self.post_callback(body)

                self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_a_receipt_cannot_be_used_twice(self):
        other = make_user('other')
        make_payment(other, checkout_request_id='ws_CO_other')
        self.post_callback(callback_body(checkout_id='ws_CO_other'))

        make_payment(self.user)
        self.post_callback(callback_body())

        self.user.refresh_from_db()
        self.assertFalse(self.user.is_premium)

    @patch('core.mpesa.stk_query', return_value={
        'state': 'pending', 'result_code': None, 'result_desc': '',
    })
    def test_premium_waits_when_m_pesa_does_not_confirm(self, _query):
        make_payment(self.user)

        with patch.dict(os.environ, {'MPESA_VERIFY_WITH_QUERY': 'true'}):
            self.post_callback(callback_body())

        self.user.refresh_from_db()
        self.assertFalse(self.user.is_premium)
        self.assertEqual(Payment.objects.get().status, 'pending')

    @patch('core.mpesa.stk_query', return_value={
        'state': 'success', 'result_code': 0, 'result_desc': 'ok',
    })
    def test_premium_is_given_when_m_pesa_confirms(self, _query):
        make_payment(self.user)

        with patch.dict(os.environ, {'MPESA_VERIFY_WITH_QUERY': 'true'}):
            self.post_callback(callback_body())

        self.user.refresh_from_db()
        self.assertTrue(self.user.is_premium)


class StatusTests(BillingTestCase):

    def url(self, payment):
        return reverse('billing-payment', kwargs={'payment_id': payment.pk})

    def age(self, payment, **delta):
        Payment.objects.filter(pk=payment.pk).update(
            created_at=timezone.now() - timedelta(**delta)
        )

    def test_people_cannot_see_each_others_payments(self):
        other = make_user('other')
        payment = make_payment(other)

        response = self.client.get(self.url(payment))

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    @patch('core.mpesa.stk_query')
    def test_a_new_payment_is_not_checked_straight_away(self, query):
        payment = make_payment(self.user)

        response = self.client.get(self.url(payment))

        self.assertEqual(response.data['status'], 'pending')
        query.assert_not_called()

    @patch('core.mpesa.stk_query', return_value={
        'state': 'success', 'result_code': 0, 'result_desc': 'ok',
    })
    def test_m_pesa_is_asked_when_the_callback_never_arrives(self, _query):
        payment = make_payment(self.user)
        self.age(payment, minutes=1)

        response = self.client.get(self.url(payment))

        self.assertEqual(response.data['status'], 'paid')
        self.user.refresh_from_db()
        self.assertTrue(self.user.is_premium)

    @patch('core.mpesa.stk_query', return_value={
        'state': 'failed', 'result_code': 1032, 'result_desc': 'Cancelled',
    })
    def test_a_cancelled_payment_is_reported(self, _query):
        payment = make_payment(self.user)
        self.age(payment, minutes=1)

        response = self.client.get(self.url(payment))

        self.assertEqual(response.data['status'], 'cancelled')
        self.assertIn('cancelled', response.data['message'])

    @patch('core.mpesa.stk_query', return_value={
        'state': 'pending', 'result_code': None, 'result_desc': '',
    })
    def test_a_payment_with_no_answer_for_a_long_time_expires(self, _query):
        payment = make_payment(self.user)
        self.age(payment, minutes=20)

        response = self.client.get(self.url(payment))

        self.assertEqual(response.data['status'], 'expired')


class PremiumExpiryTests(APITestCase):

    def test_an_ended_premium_period_shows_as_free(self):
        user = make_user(
            'lapsed',
            plan_type='premium',
            premium_until=timezone.now() - timedelta(days=1),
        )
        self.client.force_authenticate(user=user)

        response = self.client.get(reverse('profile'))

        self.assertEqual(response.data['plan_type'], 'free')
        user.refresh_from_db()
        self.assertEqual(user.plan_type, 'free')
        self.assertFalse(user.is_premium)

    def test_premium_given_by_hand_never_expires(self):
        user = make_user('manual', plan_type='premium')
        self.client.force_authenticate(user=user)

        response = self.client.get(reverse('profile'))

        self.assertEqual(response.data['plan_type'], 'premium')
        self.assertTrue(user.is_premium)

    def test_a_current_premium_period_stays_premium(self):
        user = make_user(
            'current',
            plan_type='premium',
            premium_until=timezone.now() + timedelta(days=5),
        )

        self.assertTrue(user.is_premium)