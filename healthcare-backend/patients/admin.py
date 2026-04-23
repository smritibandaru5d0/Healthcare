from django.contrib import admin
from .models import Patient, MedicalReport, ChatSession, ChatMessage


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ['email', 'first_name', 'last_name', 'phone', 'created_at']
    search_fields = ['email', 'first_name', 'last_name']
    list_filter = ['created_at']


@admin.register(MedicalReport)
class MedicalReportAdmin(admin.ModelAdmin):
    list_display = ['patient', 'title', 'report_type', 'uploaded_at']
    search_fields = ['patient__email', 'title']
    list_filter = ['report_type', 'uploaded_at']


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ['patient', 'session_id', 'created_at', 'is_active']
    search_fields = ['patient__email', 'session_id']
    list_filter = ['created_at', 'is_active']


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ['session', 'message_type', 'content_preview', 'created_at']
    search_fields = ['session__session_id', 'content']
    list_filter = ['message_type', 'created_at']
    
    def content_preview(self, obj):
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    content_preview.short_description = 'Content'
