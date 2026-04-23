from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import login, logout
from django.shortcuts import get_object_or_404
from .models import Patient, MedicalReport, ChatSession, ChatMessage
from .serializers import (
    PatientRegistrationSerializer, PatientLoginSerializer, 
    PatientSerializer, MedicalReportSerializer, ChatSessionSerializer
)
from .utils import extract_text_from_file, clean_medical_text, extract_key_medical_info
from .qwen_service import qwen_service


@api_view(['POST'])
@permission_classes([AllowAny])
def register_patient(request):
    """Register a new patient"""
    serializer = PatientRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        patient = serializer.save()
        token, created = Token.objects.get_or_create(user=patient)
        return Response({
            'user': PatientSerializer(patient).data,
            'token': token.key
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_patient(request):
    """Login patient"""
    serializer = PatientLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        login(request, user)
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'user': PatientSerializer(user).data,
            'token': token.key
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_patient(request):
    """Logout patient"""
    try:
        request.user.auth_token.delete()
    except:
        pass
    logout(request)
    return Response({'message': 'Logged out successfully'}, status=status.HTTP_200_OK)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def patient_profile(request):
    """Get or update patient profile"""
    patient = request.user
    
    if request.method == 'GET':
        serializer = PatientSerializer(patient)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = PatientSerializer(patient, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_medical_report(request):
    """Upload medical report"""
    try:
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate file size (10MB limit)
        if file.size > 10 * 1024 * 1024:
            return Response({'error': 'File size exceeds 10MB limit'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create medical report
        report_data = {
            'patient': request.user.id,
            'report_type': request.data.get('report_type', 'other'),
            'title': request.data.get('title', file.name),
            'file': file
        }
        
        serializer = MedicalReportSerializer(data=report_data)
        if serializer.is_valid():
            report = serializer.save()
            
            # Extract text from file
            try:
                extracted_text = extract_text_from_file(file)
                cleaned_text = clean_medical_text(extracted_text)
                medical_info = extract_key_medical_info(cleaned_text)
                
                # Update report with extracted information
                report.extracted_text = cleaned_text
                report.summary = f"Extracted Information: {medical_info}"
                report.save()
                
                return Response({
                    'report': MedicalReportSerializer(report).data,
                    'extracted_text': cleaned_text,
                    'medical_info': medical_info
                }, status=status.HTTP_201_CREATED)
                
            except Exception as e:
                return Response({
                    'report': MedicalReportSerializer(report).data,
                    'error': f'Text extraction failed: {str(e)}'
                }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_medical_reports(request):
    """Get all medical reports for the patient"""
    reports = MedicalReport.objects.filter(patient=request.user).order_by('-uploaded_at')
    serializer = MedicalReportSerializer(reports, many=True)
    return Response(serializer.data)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def medical_report_detail(request, report_id):
    """Get or delete a specific medical report"""
    report = get_object_or_404(MedicalReport, id=report_id, patient=request.user)
    
    if request.method == 'GET':
        serializer = MedicalReportSerializer(report)
        return Response(serializer.data)
    
    elif request.method == 'DELETE':
        report.delete()
        return Response({'message': 'Report deleted successfully'}, status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_chat_session(request):
    """Create a new chat session"""
    session = qwen_service.create_chat_session(request.user)
    serializer = ChatSessionSerializer(session)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_chat_sessions(request):
    """Get all chat sessions for the patient"""
    sessions = ChatSession.objects.filter(patient=request.user).order_by('-created_at')
    serializer = ChatSessionSerializer(sessions, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_chat_message(request, session_id):
    """Send a message and get AI response"""
    try:
        session = get_object_or_404(ChatSession, session_id=session_id, patient=request.user)
        question = request.data.get('message', '')
        
        if not question:
            return Response({'error': 'Message cannot be empty'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Save user message
        qwen_service.save_message(session, 'user', question)
        
        # Generate AI response
        ai_response = qwen_service.generate_response(request.user.id, question)
        
        # Save AI response
        qwen_service.save_message(session, 'ai', ai_response)
        
        return Response({
            'user_message': question,
            'ai_response': ai_response
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_chat_messages(request, session_id):
    """Get all messages in a chat session"""
    session = get_object_or_404(ChatSession, session_id=session_id, patient=request.user)
    messages = session.messages.all().order_by('created_at')
    
    response_data = []
    for message in messages:
        response_data.append({
            'id': message.id,
            'type': message.message_type,
            'content': message.content,
            'created_at': message.created_at
        })
    
    return Response(response_data)
