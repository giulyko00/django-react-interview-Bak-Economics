from rest_framework import serializers
from .models import Indicator, Region, Industry, PerformanceValue


class IndicatorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Indicator
        fields = ["id", "name", "code"]


class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ["id", "name", "code"]


class IndustrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Industry
        fields = ["id", "name", "code"]


class PerformanceValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = PerformanceValue
        fields = ["year", "value"]
