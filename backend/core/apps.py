from django.apps import AppConfig


class CoreConfig(AppConfig):
    name = "core"

    def ready(self):
        # Registers the Payment screen in the admin.
        from . import billing_admin  # noqa: F401