from rest_framework import serializers
from backend.models import Activity, Member, ActivityMember


class ActivitySerializer(serializers.ModelSerializer):
    members_ids = serializers.PrimaryKeyRelatedField(
        many=True, 
        queryset=Member.objects.all(), 
        write_only=True, 
        required=False,
        source='members'
    )
    
    members = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Activity
        fields = ['id', 'title', 'date', 'status', 'members_ids', 'members']
        read_only_fields = ("id",)

    def get_members(self, obj):
        return [
            {
                "id": str(m.id),
                "first_name": m.first_name,
                "last_name": m.last_name,
                "nickname": m.nickname,
            }
            for m in obj.members.all()
        ]

    def create(self, validated_data):
        members = validated_data.pop("members", [])
        activity = Activity.objects.create(**validated_data)
        for member in members:
            ActivityMember.objects.create(activity=activity, member=member)
        return activity

    def update(self, instance, validated_data):
        members = validated_data.pop("members", None)

        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        if members is not None:
            ActivityMember.objects.filter(activity=instance).delete()
            for m in members:
                ActivityMember.objects.create(activity=instance, member=m)
        return instance
