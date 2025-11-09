from rest_framework import serializers
from backend.models import Activity, Member, ActivityMember


class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = ['id', 'first_name', 'last_name', 'nickname']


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
        fields = [
            field.name 
            for field in Activity._meta.get_fields() 
            if field.concrete and not field.many_to_many and not field.one_to_many
        ] + ['members_ids', 'members']
        read_only_fields = ("id",)

    def get_members(self, obj):
        serializer = MemberSerializer(obj.members.all(), many=True)
        return serializer.data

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
