from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Payment records. Read-only: money records must never be edited by hand."""

    list_display = (
        'id', 'user', 'plan', 'amount', 'status', 'masked_phone',
        'mpesa_receipt', 'environment', 'created_at',
    )
    list_filter = ('status', 'environment', 'plan')
    search_fields = ('mpesa_receipt', 'user__email', 'checkout_request_id')
    date_hierarchy = 'created_at'
    ordering = ('-id',)
    list_select_related = ('user',)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def get_readonly_fields(self, request, obj=None):
        return [field.name for field in self.model._meta.fields]

    @admin.display(description='Phone')
    def masked_phone(self, obj):
        phone = obj.phone or ''
        return f'{phone[:6]}***{phone[-3:]}' if len(phone) > 9 else '***'