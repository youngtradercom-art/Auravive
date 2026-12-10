"""
Records payment results and gives Premium. Every function here is safe to
call many times for the same payment: Premium is only ever given once.
"""
import logging
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from . import mpesa
from .models import Payment

logger = logging.getLogger(__name__)

ASK_MPESA_AFTER = timedelta(seconds=20)
ASK_AGAIN_EVERY = timedelta(seconds=8)
GIVE_UP_AFTER = timedelta(minutes=15)


def grant_premium(payment, receipt=None):
    """Extend Premium. Must be called inside a transaction."""
    User = get_user_model()
    user = User.objects.select_for_update().get(pk=payment.user_id)
    now = timezone.now()

    # Paying early adds time after the current end date.
    if user.is_premium and user.premium_until and user.premium_until > now:
        start = user.premium_until
    else:
        start = now

    user.premium_until = start + timedelta(days=payment.days)
    user.plan_type = 'premium'
    user.save(update_fields=['plan_type', 'premium_until'])

    payment.status = 'paid'
    payment.applied_at = now
    payment.mpesa_receipt = receipt or None


def _problem_with(payment, receipt, paid_amount):
    if payment.user_id is None:
        return 'The account no longer exists.'

    if paid_amount is not None:
        try:
            if int(float(paid_amount)) != payment.amount:
                return 'The amount paid did not match the price.'
        except (TypeError, ValueError):
            return 'The amount paid could not be read.'

    if (
        receipt
        and Payment.objects.filter(mpesa_receipt=receipt)
        .exclude(pk=payment.pk)
        .exists()
    ):
        return 'This M-Pesa receipt was already used.'

    return None


def settle_payment(
    payment_id, result_code, result_desc='', receipt=None,
    paid_amount=None, raw=None,
):
    with transaction.atomic():
        payment = Payment.objects.select_for_update().get(pk=payment_id)

        # Premium was already given for this payment.
        if payment.applied_at:
            return payment

        if raw is not None:
            payment.raw_callback = raw

        payment.result_code = result_code
        payment.result_desc = (result_desc or '')[:255]
        outcome = mpesa.classify(result_code)

        if outcome == 'paid':
            problem = _problem_with(payment, receipt, paid_amount)

            if problem:
                payment.status = 'failed'
                payment.result_desc = problem
                logger.error('Payment %s was not accepted: %s', payment.pk, problem)
            else:
                grant_premium(payment, receipt)
        else:
            payment.status = outcome

        payment.save()
        return payment


def handle_callback(payment, result_code, result_desc, metadata, raw):
    """Process the result that M-Pesa posted to our callback address."""
    if result_code == 0 and mpesa.get_config()['verify_with_query']:
        try:
            answer = mpesa.stk_query(payment.checkout_request_id)
        except mpesa.MpesaError:
            logger.warning('Payment %s could not be confirmed yet', payment.pk)
            return payment

        if answer['state'] != 'success':
            logger.warning('Payment %s was not confirmed by M-Pesa', payment.pk)
            return payment

    return settle_payment(
        payment.pk,
        result_code,
        result_desc,
        receipt=metadata.get('MpesaReceiptNumber'),
        paid_amount=metadata.get('Amount'),
        raw=raw,
    )


def reconcile(payment, force=False):
    """Ask M-Pesa what happened to a payment that is still waiting."""
    if payment.status != 'pending' or not payment.checkout_request_id:
        return payment

    now = timezone.now()
    age = now - payment.created_at

    if not force:
        if age < ASK_MPESA_AFTER:
            return payment

        if payment.last_checked_at and now - payment.last_checked_at < ASK_AGAIN_EVERY:
            return payment

    Payment.objects.filter(pk=payment.pk).update(last_checked_at=now)

    try:
        answer = mpesa.stk_query(payment.checkout_request_id)
    except mpesa.MpesaError:
        answer = {'state': 'pending'}

    if answer['state'] in ('success', 'failed'):
        return settle_payment(
            payment.pk, answer['result_code'], answer['result_desc']
        )

    if age > GIVE_UP_AFTER:
        Payment.objects.filter(pk=payment.pk, status='pending').update(
            status='expired', result_desc='No answer from M-Pesa.'
        )

    payment.refresh_from_db()
    return payment


def reconcile_user_payments(user):
    """Check a customer's recent waiting payments (for example on login)."""
    if not mpesa.is_configured():
        return

    since = timezone.now() - timedelta(hours=24)
    waiting = Payment.objects.filter(
        user=user, status='pending', created_at__gte=since
    )[:3]

    for payment in waiting:
        reconcile(payment)