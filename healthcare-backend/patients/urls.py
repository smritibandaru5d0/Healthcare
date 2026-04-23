from django.urls import path
from . import views

urlpatterns = [
    # Authentication endpoints
    path('register/', views.register_patient, name='register_patient'),
    path('login/', views.login_patient, name='login_patient'),
    path('logout/', views.logout_patient, name='logout_patient'),
    
    # Patient profile
    path('profile/', views.patient_profile, name='patient_profile'),
    
    # Medical reports
    path('reports/', views.get_medical_reports, name='get_medical_reports'),
    path('reports/upload/', views.upload_medical_report, name='upload_medical_report'),
    path('reports/<int:report_id>/', views.medical_report_detail, name='medical_report_detail'),
    
    # Chat functionality
    path('chat/sessions/', views.get_chat_sessions, name='get_chat_sessions'),
    path('chat/sessions/create/', views.create_chat_session, name='create_chat_session'),
    path('chat/sessions/<str:session_id>/messages/', views.get_chat_messages, name='get_chat_messages'),
    path('chat/sessions/<str:session_id>/send/', views.send_chat_message, name='send_chat_message'),
]
