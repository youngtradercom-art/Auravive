import cloudinary
import cloudinary.api
from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse

from . import mpesa


@staff_member_required
def media_status(request):
    """Tells staff whether photo and video storage is working."""
    config = cloudinary.config()

    result = {
        'configured': bool(
            config.cloud_name and config.api_key and config.api_secret
        ),
        'cloud_name': config.cloud_name or None,
    }

    if result['configured']:
        try:
            result['credentials_ok'] = (
                cloudinary.api.ping().get('status') == 'ok'
            )
        except Exception as exc:
            result['credentials_ok'] = False
            result['problem'] = f'{exc.__class__.__name__}: {str(exc)[:200]}'
    else:
        result['problem'] = (
            'CLOUDINARY_URL is missing or empty on this server.'
        )

    return JsonResponse(result)


@staff_member_required
def billing_status(request):
    """Tells staff whether M-Pesa is set up. Never shows a secret."""
    config = mpesa.get_config()
    missing = mpesa.missing_settings()

    result = {
        'environment': config['environment'],
        'payments_open': config['open'],
        'ready_to_take_payments': not missing,
        'missing_or_wrong': missing,
        'verify_with_query': config['verify_with_query'],
        'transaction_type': config['transaction_type'],
        'callback_address': config['callback_base'] or None,
        'plans': mpesa.get_plans(),
    }

    if not missing:
        try:
            mpesa.get_access_token(force=True)
            result['credentials_ok'] = True
        except mpesa.MpesaError:
            result['credentials_ok'] = False
            result['problem'] = (
                'Safaricom did not accept the consumer key and secret for '
                f"{config['environment']} mode. Check they belong to that mode."
            )

    return JsonResponse(result)