from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Patient, MedicalReport, ChatSession, ChatMessage


class PatientRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = Patient
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm', 
                  'phone', 'date_of_birth', 'address', 'emergency_contact']

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        patient = Patient.objects.create_user(**validated_data)
        patient.set_password(password)
        patient.save()
        return patient


class PatientLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            user = authenticate(username=email, password=password)
            if not user:
                raise serializers.ValidationError('Invalid credentials')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include email and password')


class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 
                  'date_of_birth', 'address', 'emergency_contact', 'created_at']
        read_only_fields = ['id', 'created_at']


class MedicalReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)

    class Meta:
        model = MedicalReport
        fields = ['id', 'patient', 'patient_name', 'report_type', 'title', 'file', 
                  'uploaded_at', 'extracted_text', 'summary']
        read_only_fields = ['id', 'uploaded_at', 'extracted_text', 'summary']


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id', 'message_type', 'content', 'created_at']
        read_only_fields = ['id', 'created_at']


class ChatSessionSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatSession
        fields = ['id', 'session_id', 'created_at', 'is_active', 'messages']
        read_only_fields = ['id', 'session_id', 'created_at']
