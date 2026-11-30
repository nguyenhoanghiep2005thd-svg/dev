from rest_framework import serializers

from .models import ProductView, SearchLog


class TrackViewSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    source = serializers.ChoiceField(
        choices=ProductView.Source.choices, required=False, default=ProductView.Source.DIRECT
    )
    session_key = serializers.CharField(max_length=64, required=False, allow_blank=True)


class SearchLogSerializer(serializers.Serializer):
    keyword = serializers.CharField(max_length=150)
    session_key = serializers.CharField(max_length=64, required=False, allow_blank=True)
    result_count = serializers.IntegerField(required=False, min_value=0, default=0)
