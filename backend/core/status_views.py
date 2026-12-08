import cloudinary
import cloudinary.api
from django.contrib.admin.views.decorators import staff_member_required
from django.http import JsonResponse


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