from rest_framework import serializers


class SearchRequestSerializer(serializers.Serializer):
    query = serializers.CharField(max_length=500, allow_blank=False, trim_whitespace=True)


class MentionSerializer(serializers.Serializer):
    term = serializers.CharField()
    count = serializers.IntegerField(min_value=0)


class SentimentSerializer(serializers.Serializer):
    positive = serializers.IntegerField(min_value=0, max_value=100)
    neutral = serializers.IntegerField(min_value=0, max_value=100)
    negative = serializers.IntegerField(min_value=0, max_value=100)

    def validate(self, attrs):
        total = attrs["positive"] + attrs["neutral"] + attrs["negative"]
        if total != 100:
            raise serializers.ValidationError("sentiment percentages must add up to 100")
        return attrs


class SourceSerializer(serializers.Serializer):
    title = serializers.CharField()
    url = serializers.URLField()


class SearchResponseSerializer(serializers.Serializer):
    summary = serializers.CharField()
    pros = serializers.ListField(child=serializers.CharField(), allow_empty=True)
    cons = serializers.ListField(child=serializers.CharField(), allow_empty=True)
    sentiment = SentimentSerializer()
    mentions = MentionSerializer(many=True)
    sources = SourceSerializer(many=True)
    stale = serializers.BooleanField(required=False)
    last_refreshed = serializers.DateTimeField(required=False, allow_null=True)


class QueryListSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    text = serializers.CharField()
    created_at = serializers.DateTimeField()
    ai_summary = serializers.CharField(allow_null=True)
    ai_sentiment = SentimentSerializer(allow_null=True)
