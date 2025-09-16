from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Indicator, Region, Industry, PerformanceValue
from .serializers import (
    IndicatorSerializer,
    RegionSerializer,
    IndustrySerializer,
    PerformanceValueSerializer,
)


class IndicatorListView(generics.ListAPIView):
    queryset = Indicator.objects.all()
    serializer_class = IndicatorSerializer


class RegionListView(generics.ListAPIView):
    queryset = Region.objects.all()
    serializer_class = RegionSerializer


class IndustryListView(generics.ListAPIView):
    queryset = Industry.objects.all()
    serializer_class = IndustrySerializer


class PerformanceValueAPIView(APIView):
    def get(self, request, *args, **kwargs):
        indicator_id = request.query_params.get("indicator")
        region_id = request.query_params.get("region")
        industry_id = request.query_params.get("industry")

        # Basic validation: at least two selectors must be present
        if [indicator_id, region_id, industry_id].count(None) > 1:
            return Response(
                {"error": "At least two filters are required: indicator, region, or industry."},
                status=400,
            )

        filters = {}
        if indicator_id:
            filters["indicator_id"] = indicator_id
        if region_id:
            filters["region_id"] = region_id
        if industry_id:
            filters["industry_id"] = industry_id

        queryset = PerformanceValue.objects.filter(**filters).order_by("year")

        # First assignment: all 3 selectors are present
        if indicator_id and region_id and industry_id:
            serializer = PerformanceValueSerializer(queryset, many=True)
            return Response({
                "series_name": "Performance",
                "series_data": serializer.data
            })

        # Second assignment: one selector is missing
        response_data = {}
        group_by_field = None

        if not region_id:
            group_by_field = "region"
        elif not industry_id:
            group_by_field = "industry"
        elif not indicator_id:
            # This case is not explicitly requested, but we can support it
            group_by_field = "indicator"

        if group_by_field:
            # Group data by the missing field's name
            for item in queryset:
                key_obj = getattr(item, group_by_field)
                key_name = key_obj.name
                if key_name not in response_data:
                    response_data[key_name] = []
                response_data[key_name].append({"year": item.year, "value": item.value})

        return Response(response_data)
