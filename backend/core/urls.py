from django.urls import path
from .views import (
    IndicatorListView,
    RegionListView,
    IndustryListView,
    PerformanceValueAPIView,
)

urlpatterns = [
    path("indicators/", IndicatorListView.as_view(), name="indicator-list"),
    path("regions/", RegionListView.as_view(), name="region-list"),
    path("industries/", IndustryListView.as_view(), name="industry-list"),
    path("performance/", PerformanceValueAPIView.as_view(), name="performance-values"),
]
