from django.utils import timezone
from django_filters.rest_framework import CharFilter, DjangoFilterBackend, FilterSet
from rest_framework import filters, permissions, serializers, viewsets

from .models import JournalCategory, JournalEntry

VALID_CATEGORY_CODES = {code for code, _ in JournalCategory.CATEGORY_CHOICES}


class CategoryCodeField(serializers.SlugRelatedField):
    """
    Accepts and returns the category code ("daily", "pain", "growth" ...).
    The category row is created the first time a code is used, so a new
    database never needs to be seeded before people can write entries.
    """

    def __init__(self, **kwargs):
        kwargs.setdefault('slug_field', 'name')
        kwargs.setdefault('queryset', JournalCategory.objects.all())
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        if isinstance(data, str) and data in VALID_CATEGORY_CODES:
            category, _ = JournalCategory.objects.get_or_create(name=data)
            return category

        self.fail('does_not_exist', slug_name=self.slug_field, value=str(data))


class JournalEntrySerializer(serializers.ModelSerializer):
    category = CategoryCodeField(required=False, allow_null=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    # The model default is a datetime, which the API cannot turn into a date.
    entry_date = serializers.DateField(default=timezone.localdate)

    class Meta:
        model = JournalEntry
        fields = [
            'id', 'category', 'category_name', 'title', 'content',
            'image', 'video', 'audio', 'entry_date', 'created_at', 'updated_at',
        ]
        # Uploads are switched off until files are stored somewhere permanent
        # (for example Cloudinary). Render's disk is wiped on every deploy.
        read_only_fields = [
            'id', 'image', 'video', 'audio', 'created_at', 'updated_at',
        ]


class JournalEntryFilter(FilterSet):
    # ?category=daily, matching on the category code.
    category = CharFilter(field_name='category__name')

    class Meta:
        model = JournalEntry
        fields = ['category', 'entry_date']


class JournalEntryViewSet(viewsets.ModelViewSet):
    serializer_class = JournalEntrySerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = JournalEntryFilter
    search_fields = ['title', 'content']
    ordering_fields = ['entry_date', 'created_at']

    def get_queryset(self):
        return JournalEntry.objects.filter(
            user=self.request.user
        ).select_related('category')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)