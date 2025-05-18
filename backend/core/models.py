from django.db import models


class Definition(models.Model):
    name = models.CharField(max_length=255, unique=True)
    code = models.CharField(max_length=255, unique=True)

    def __str__(self):
        return self.name

    class Meta:
        abstract = True


class Indicator(Definition):
    pass


class Region(Definition):
    pass


class Industry(Definition):
    pass


class PerformanceValue(models.Model):
    year = models.IntegerField()
    value = models.FloatField()
    indicator = models.ForeignKey(Indicator, on_delete=models.CASCADE)
    region = models.ForeignKey(Region, on_delete=models.CASCADE)
    industry = models.ForeignKey(Industry, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.indicator} - {self.year} - {self.industry} - {self.region}"

    class Meta:
        unique_together = (("year", "indicator", "region", "industry"),)
        ordering = ["year"]
        verbose_name = "Performance Value"
        verbose_name_plural = "Performance Values"
