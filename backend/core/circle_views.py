from django.db.models import Count, Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import SupportCircle


class SupportCircleSerializer(serializers.ModelSerializer):
    members_count = serializers.IntegerField(read_only=True)
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = SupportCircle
        fields = [
            'id', 'name', 'description', 'category', 'icon',
            'members_count', 'is_member', 'is_active', 'created_at',
        ]
        read_only_fields = fields

    def get_is_member(self, obj):
        return getattr(obj, 'my_membership', 0) > 0


class SupportCircleViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SupportCircleSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['category']
    search_fields = ['name', 'description']

    def get_permissions(self):
        if self.action in ('join', 'leave'):
            return [permissions.IsAuthenticated()]

        return [permissions.AllowAny()]

    def get_queryset(self):
        user = self.request.user

        queryset = SupportCircle.objects.filter(is_active=True).annotate(
            members_count=Count('members', distinct=True)
        )

        if user.is_authenticated:
            queryset = queryset.annotate(
                my_membership=Count(
                    'members', filter=Q(members=user), distinct=True
                )
            )

        # A fixed order keeps paging stable.
        return queryset.order_by('category', 'name', 'id')

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        circle = self.get_object()
        circle.members.add(request.user)

        return Response({
            'status': 'joined successfully',
            'is_member': True,
            'members_count': circle.members.count(),
        })

    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        circle = self.get_object()
        circle.members.remove(request.user)

        return Response({
            'status': 'left successfully',
            'is_member': False,
            'members_count': circle.members.count(),
        })