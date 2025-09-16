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
        indicator_ids = request.query_params.getlist("indicator")
        region_ids = request.query_params.getlist("region")
        industry_ids = request.query_params.getlist("industry")

        # Basic validation: at least two filter types must be present
        active_filters = sum([1 for f in [indicator_ids, region_ids, industry_ids] if f])
        if active_filters < 2:
            return Response(
                {"error": "At least two different filter types are required: indicator, region, or industry."},
                status=400,
            )

        filters = {}
        if indicator_ids:
            filters["indicator_id__in"] = indicator_ids
        if region_ids:
            filters["region_id__in"] = region_ids
        if industry_ids:
            filters["industry_id__in"] = industry_ids

        queryset = PerformanceValue.objects.filter(**filters).select_related('indicator', 'region', 'industry').order_by("year")

        # Determine the grouping field
        group_by_field = None
        multi_select_fields = []
        if len(indicator_ids) > 1: multi_select_fields.append('indicator')
        if len(region_ids) > 1: multi_select_fields.append('region')
        if len(industry_ids) > 1: multi_select_fields.append('industry')

        # For simplicity, we only support multi-select on one dimension at a time for grouping
        if len(multi_select_fields) == 1:
            group_by_field = multi_select_fields[0]
        # If no multi-select, group by the missing field (original logic)
        elif len(multi_select_fields) == 0:
            if not region_ids:
                group_by_field = "region"
            elif not industry_ids:
                group_by_field = "industry"
            elif not indicator_ids:
                group_by_field = "indicator"

        # If there's a clear dimension to group by, create multiple series
        if group_by_field:
            response_data = {}
            for item in queryset:
                key_obj = getattr(item, group_by_field)
                key_name = key_obj.name
                if key_name not in response_data:
                    response_data[key_name] = []
                response_data[key_name].append({"year": item.year, "value": item.value})
            return Response(response_data)

        # Otherwise, return a single series (e.g., all 3 filters are single values)
        else:
            serializer = PerformanceValueSerializer(queryset, many=True)
            series_name = "Performance"
            if queryset.exists():
                # Create a descriptive name for the single series
                sample = queryset.first()
                name_parts = []
                if indicator_ids: name_parts.append(sample.indicator.name)
                if region_ids: name_parts.append(sample.region.name)
                if industry_ids: name_parts.append(sample.industry.name)
                series_name = " - ".join(name_parts)

            return Response({
                "series_name": series_name,
                "series_data": serializer.data
            })
