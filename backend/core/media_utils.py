"""
Storage for photos and videos on Cloudinary.

Render's disk is wiped on every deploy, so uploads cannot live there. The
database column stores a short path such as "v1700000000/auravive/community/abc"
and the full address is built from it when the post is sent to the app.
"""
import logging
import re

import cloudinary
import cloudinary.uploader

logger = logging.getLogger(__name__)

FOLDER = 'auravive/community'
VERSIONED = re.compile(r'^v\d+/')


class MediaStorageError(Exception):
    """Raised when a file could not be stored. The message is safe to show."""


def is_configured():
    config = cloudinary.config()
    return bool(config.cloud_name and config.api_key and config.api_secret)


def _strip_extension(path):
    head, _, tail = path.rpartition('/')

    if '.' in tail:
        tail = tail.rsplit('.', 1)[0]

    return f'{head}/{tail}' if head else tail


def upload_media(uploaded_file, kind):
    """Upload an image or video and return the short path to save."""
    if kind not in ('image', 'video'):
        raise ValueError('kind must be "image" or "video"')

    if not is_configured():
        raise MediaStorageError(
            'Photo and video uploads are not available right now.'
        )

    try:
        uploaded_file.seek(0)
        result = cloudinary.uploader.upload(
            uploaded_file,
            resource_type=kind,
            folder=FOLDER,
            unique_filename=True,
            overwrite=False,
        )
    except Exception as exc:
        logger.exception('Cloudinary upload failed')
        raise MediaStorageError(
            'Your file could not be uploaded. Please try again.'
        ) from exc

    path = f"v{result['version']}/{result['public_id']}"

    if result.get('format'):
        path = f"{path}.{result['format']}"

    # The database column holds at most 100 characters.
    if len(path) > 100:
        raise MediaStorageError('Your file could not be uploaded.')

    return path


def media_url(name, kind):
    """Build the public address for a stored path, or None if there is none."""
    if not name or not VERSIONED.match(name):
        return None

    cloud_name = cloudinary.config().cloud_name

    if not cloud_name:
        return None

    # f_auto and q_auto let Cloudinary pick the best format and quality for
    # each phone, which saves mobile data.
    transformation = (
        'f_auto,q_auto,w_1200,c_limit' if kind == 'image' else 'f_auto,q_auto'
    )

    return (
        f'https://res.cloudinary.com/{cloud_name}/{kind}/upload/'
        f'{transformation}/{_strip_extension(name)}'
    )


def delete_media(name, kind):
    """Remove a stored file. Never raises, so deleting a post always works."""
    if not name or not VERSIONED.match(name) or not is_configured():
        return

    public_id = _strip_extension(VERSIONED.sub('', name, count=1))

    try:
        cloudinary.uploader.destroy(
            public_id, resource_type=kind, invalidate=True
        )
    except Exception:
        logger.exception('Could not delete %s from Cloudinary', public_id)