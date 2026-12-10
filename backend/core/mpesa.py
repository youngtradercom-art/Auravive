"""
M-Pesa Express (STK Push) for Auravive, through Safaricom's Daraja API.

Everything the client supplies comes from environment variables, so no
secret is ever written in the code:

  MPESA_ENV                 sandbox (default) or production
  MPESA_CONSUMER_KEY        from the Daraja app
  MPESA_CONSUMER_SECRET     from the Daraja app
  MPESA_SHORTCODE           Paybill number (or the store number of a Till)
  MPESA_PARTY_B             Till only: the Till number
  MPESA_TRANSACTION_TYPE    CustomerPayBillOnline (default) or
                            CustomerBuyGoodsOnline (Till)
  MPESA_PASSKEY             the Lipa Na M-Pesa Online passkey
  MPESA_CALLBACK_TOKEN      a long random secret that we make up
  MPESA_CALLBACK_BASE_URL   public address of this server (Render supplies
                            its own, so this is normally not needed)
  MPESA_VERIFY_WITH_QUERY   true (default): confirm every payment with M-Pesa
  PAYMENTS_OPEN             true only when customers may really pay
  PREMIUM_PRICE_MONTHLY_KES / PREMIUM_PRICE_YEARLY_KES
"""
import base64
import hashlib
import logging
import os
import re

import httpx
from django.core.cache import cache
from django.utils import timezone

logger = logging.getLogger(__name__)

BASE_URLS = {
    'sandbox': 'https://sandbox.safaricom.co.ke',
    'production': 'https://api.safaricom.co.ke',
}

# Daraja's public test values. They are used only in sandbox mode.
SANDBOX_SHORTCODE = '174379'
SANDBOX_PASSKEY = 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919'

TRANSACTION_TYPES = ('CustomerPayBillOnline', 'CustomerBuyGoodsOnline')
PHONE_PATTERN = re.compile(r'^254[17]\d{8}$')

MESSAGES = {
    1: 'Your M-Pesa balance is too low for this payment.',
    1032: 'You cancelled the payment.',
    1037: 'The M-Pesa request timed out before it was confirmed.',
    2001: 'The M-Pesa PIN was not correct.',
}


class MpesaError(Exception):
    """M-Pesa could not be reached or refused a request."""

    def __init__(
        self,
        message,
        user_message='The payment could not be started. Please try again.',
    ):
        super().__init__(message)
        self.user_message = user_message


# ---------------------------------------------------------------- settings

def _env(name, default=''):
    return os.getenv(name, default).strip()


def _int_env(name):
    try:
        return max(0, int(_env(name, '0') or 0))
    except ValueError:
        return 0


def environment():
    return 'production' if _env('MPESA_ENV', 'sandbox').lower() == 'production' else 'sandbox'


def get_config():
    env = environment()
    sandbox = env == 'sandbox'
    shortcode = _env('MPESA_SHORTCODE', SANDBOX_SHORTCODE if sandbox else '')

    return {
        'environment': env,
        'base_url': BASE_URLS[env],
        'consumer_key': _env('MPESA_CONSUMER_KEY'),
        'consumer_secret': _env('MPESA_CONSUMER_SECRET'),
        'shortcode': shortcode,
        'party_b': _env('MPESA_PARTY_B') or shortcode,
        'passkey': _env('MPESA_PASSKEY', SANDBOX_PASSKEY if sandbox else ''),
        'transaction_type': _env('MPESA_TRANSACTION_TYPE', 'CustomerPayBillOnline'),
        'callback_token': _env('MPESA_CALLBACK_TOKEN'),
        'callback_base': (
            _env('MPESA_CALLBACK_BASE_URL') or _env('RENDER_EXTERNAL_URL')
        ).rstrip('/'),
        'verify_with_query': _env('MPESA_VERIFY_WITH_QUERY', 'true').lower() != 'false',
        'open': _env('PAYMENTS_OPEN', 'false').lower() == 'true',
    }


def get_plans():
    plans = []
    monthly = _int_env('PREMIUM_PRICE_MONTHLY_KES')
    yearly = _int_env('PREMIUM_PRICE_YEARLY_KES')

    if monthly > 0:
        plans.append({
            'id': 'premium_monthly',
            'name': 'Premium, monthly',
            'amount': monthly,
            'days': 30,
        })

    if yearly > 0:
        plans.append({
            'id': 'premium_yearly',
            'name': 'Premium, yearly',
            'amount': yearly,
            'days': 365,
        })

    return plans


def get_plan(plan_id):
    return next((plan for plan in get_plans() if plan['id'] == plan_id), None)


def missing_settings():
    """Names of the settings that are missing or wrong. Never shows values."""
    config = get_config()
    missing = [
        name
        for name, value in (
            ('MPESA_CONSUMER_KEY', config['consumer_key']),
            ('MPESA_CONSUMER_SECRET', config['consumer_secret']),
            ('MPESA_SHORTCODE', config['shortcode']),
            ('MPESA_PASSKEY', config['passkey']),
            ('MPESA_CALLBACK_TOKEN', config['callback_token']),
            ('MPESA_CALLBACK_BASE_URL', config['callback_base']),
        )
        if not value
    ]

    if config['callback_token'] and len(config['callback_token']) < 16:
        missing.append('MPESA_CALLBACK_TOKEN (use at least 16 characters)')

    if config['transaction_type'] not in TRANSACTION_TYPES:
        missing.append(
            'MPESA_TRANSACTION_TYPE (CustomerPayBillOnline or CustomerBuyGoodsOnline)'
        )

    if (
        config['environment'] == 'production'
        and config['callback_base']
        and not config['callback_base'].startswith('https://')
    ):
        missing.append('MPESA_CALLBACK_BASE_URL (must start with https://)')

    if not get_plans():
        missing.append('PREMIUM_PRICE_MONTHLY_KES')

    return missing


def is_configured():
    return not missing_settings()


def is_open():
    """Customers can pay only when set up AND the owner switched it on."""
    return get_config()['open'] and is_configured()


# ------------------------------------------------------------------ helpers

def normalize_phone(raw):
    """Turn 0712 345 678, +254712345678 and the like into 254712345678."""
    digits = re.sub(r'[\s\-().]', '', str(raw or ''))

    if digits.startswith('+'):
        digits = digits[1:]

    if digits.startswith('0'):
        digits = '254' + digits[1:]
    elif re.match(r'^[71]\d{8}$', digits):
        digits = '254' + digits

    return digits if PHONE_PATTERN.match(digits) else None


def classify(result_code):
    if result_code == 0:
        return 'paid'

    if result_code == 1032:
        return 'cancelled'

    if result_code == 1037:
        return 'expired'

    return 'failed'


def friendly_message(status, result_code):
    if status == 'paid':
        return 'Payment received. Premium is now active.'

    if status == 'pending':
        return 'Waiting for your M-Pesa PIN.'

    return MESSAGES.get(result_code, 'The payment was not completed.')


def callback_url():
    config = get_config()
    # No "mpesa" in the address, as a precaution.
    return (
        f"{config['callback_base']}/api/billing/payments/callback/"
        f"{config['callback_token']}/"
    )


def _timestamp():
    # Daraja expects Kenyan time.
    return timezone.localtime().strftime('%Y%m%d%H%M%S')


def _password(config, timestamp):
    raw = f"{config['shortcode']}{config['passkey']}{timestamp}"
    return base64.b64encode(raw.encode()).decode()


def _as_number(value):
    return int(value) if str(value).isdigit() else value


# ------------------------------------------------------------------ calls

def get_access_token(force=False):
    config = get_config()
    fingerprint = hashlib.sha256(
        f"{config['environment']}:{config['consumer_key']}".encode()
    ).hexdigest()[:12]
    cache_key = f'daraja-token-{fingerprint}'

    if not force:
        cached = cache.get(cache_key)

        if cached:
            return cached

    try:
        response = httpx.get(
            f"{config['base_url']}/oauth/v1/generate",
            params={'grant_type': 'client_credentials'},
            auth=(config['consumer_key'], config['consumer_secret']),
            timeout=20,
        )
        response.raise_for_status()
        token = response.json()['access_token']
    except Exception as exc:
        # Log the kind of failure only, never the request itself.
        logger.error('Daraja did not give an access token: %s', exc.__class__.__name__)
        raise MpesaError(
            'Could not get an M-Pesa access token',
            'M-Pesa is not available right now. Please try again shortly.',
        ) from exc

    cache.set(cache_key, token, 50 * 60)
    return token


def _post(path, payload, retry=True):
    config = get_config()
    token = get_access_token()

    try:
        response = httpx.post(
            f"{config['base_url']}{path}",
            json=payload,
            headers={'Authorization': f'Bearer {token}'},
            timeout=30,
        )
    except httpx.HTTPError as exc:
        raise MpesaError(
            f'Network error calling M-Pesa: {exc.__class__.__name__}',
            'Could not reach M-Pesa. Please try again.',
        ) from exc

    # The token may have expired early. Get a new one and try once more.
    if response.status_code == 401 and retry:
        get_access_token(force=True)
        return _post(path, payload, retry=False)

    try:
        data = response.json()
    except ValueError:
        data = {}

    return response.status_code, data


def stk_push(phone, amount, reference, description):
    """Send the payment prompt to the customer's phone."""
    config = get_config()
    timestamp = _timestamp()

    payload = {
        'BusinessShortCode': _as_number(config['shortcode']),
        'Password': _password(config, timestamp),
        'Timestamp': timestamp,
        'TransactionType': config['transaction_type'],
        'Amount': int(amount),
        'PartyA': int(phone),
        'PartyB': _as_number(config['party_b']),
        'PhoneNumber': int(phone),
        'CallBackURL': callback_url(),
        # Daraja limits these to 12 and 13 characters.
        'AccountReference': reference[:12],
        'TransactionDesc': description[:13],
    }

    http_status, data = _post('/mpesa/stkpush/v1/processrequest', payload)

    if (
        http_status == 200
        and str(data.get('ResponseCode')) == '0'
        and data.get('CheckoutRequestID')
    ):
        return {
            'merchant_request_id': data.get('MerchantRequestID', ''),
            'checkout_request_id': data['CheckoutRequestID'],
            'message': data.get('CustomerMessage', ''),
        }

    logger.error(
        'M-Pesa refused the payment request: http=%s code=%s message=%s',
        http_status,
        data.get('errorCode') or data.get('ResponseCode'),
        data.get('errorMessage') or data.get('ResponseDescription'),
    )
    raise MpesaError(
        'M-Pesa refused the payment request',
        'M-Pesa could not send the payment prompt. Please check the number and try again.',
    )


def stk_query(checkout_request_id):
    """
    Ask M-Pesa what happened to a payment prompt.
    Returns {'state': 'success' | 'failed' | 'pending', ...}.
    """
    config = get_config()
    timestamp = _timestamp()

    payload = {
        'BusinessShortCode': _as_number(config['shortcode']),
        'Password': _password(config, timestamp),
        'Timestamp': timestamp,
        'CheckoutRequestID': checkout_request_id,
    }

    _, data = _post('/mpesa/stkpushquery/v1/query', payload)

    if str(data.get('ResponseCode')) == '0' and 'ResultCode' in data:
        try:
            code = int(data['ResultCode'])
        except (TypeError, ValueError):
            code = None

        if code is not None:
            return {
                'state': 'success' if code == 0 else 'failed',
                'result_code': code,
                'result_desc': str(data.get('ResultDesc', ''))[:255],
            }

    # Still being processed, or M-Pesa could not answer yet.
    return {'state': 'pending', 'result_code': None, 'result_desc': ''}