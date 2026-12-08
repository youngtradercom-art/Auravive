import os
from django.db import migrations


def create_superuser(apps, schema_editor):
    User = apps.get_model('auth', 'User')
    username = os.environ.get('DJANGO_SUPERUSER_USERNAME', 'kelvin')
    email = os.environ.get('DJANGO_SUPERUSER_EMAIL', 'auravive@gmail.com')
    password = os.environ.get('DJANGO_SUPERUSER_PASSWORD')

    if not password:
        print("SUPERUSER_PASSWORD env var not set. Skipping superuser creation.")
        return

    if not User.objects.filter(username=username).exists():
        User.objects.create_superuser(username=username, email=email, password=password)
        print(f"Superuser '{username}' created successfully.")
    else:
        print(f"Superuser '{username}' already exists.")


def delete_superuser(apps, schema_editor):
    User = apps.get_model('auth', 'User')
    User.objects.filter(username='kelvin').delete()


class Migration(migrations.Migration):
    dependencies = [
        ('core', '0004_chatmessage_chatmessagereport_and_more'),
    ]
    operations = [
        migrations.RunPython(create_superuser, delete_superuser),
    ]