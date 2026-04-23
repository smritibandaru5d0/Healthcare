from .models import ChatSession, ChatMessage, MedicalReport
import uuid


class QwenService:
    def __init__(self):
        # Simplified AI service without heavy ML dependencies
        self.responses = {
            'default': "I'm a healthcare AI assistant. Based on your medical reports, I can help answer questions about your health. Remember, I'm not a substitute for professional medical advice.",
            'medication': "Regarding medications, please consult with your healthcare provider for personalized advice. They can review your medical history and current medications.",
            'diagnosis': "For diagnosis-related questions, it's important to speak with your doctor who can properly evaluate your symptoms and medical history.",
            'symptoms': "If you're experiencing concerning symptoms, please contact your healthcare provider for proper evaluation and treatment.",
            'treatment': "Treatment decisions should be made in consultation with your healthcare provider who understands your complete medical history.",
        }

    def generate_response(self, patient_id, question, context=""):
        """Generate AI response using simplified logic"""
        try:
            # Get patient's medical reports for context
            medical_context = self.get_medical_context(patient_id)
            
            # Simple keyword-based response generation
            question_lower = question.lower()
            
            if 'medication' in question_lower or 'drug' in question_lower or 'prescription' in question_lower:
                response = self.responses['medication']
            elif 'diagnosis' in question_lower or 'diagnose' in question_lower:
                response = self.responses['diagnosis']
            elif 'symptom' in question_lower or 'pain' in question_lower or 'feel' in question_lower:
                response = self.responses['symptoms']
            elif 'treatment' in question_lower or 'therapy' in question_lower or 'cure' in question_lower:
                response = self.responses['treatment']
            else:
                response = self.responses['default']
            
            # Add medical context if available
            if medical_context and medical_context != "No medical reports available.":
                response += f"\n\nI can see you have {len(MedicalReport.objects.filter(patient_id=patient_id))} medical report(s) in your record. Please consult your healthcare provider for personalized advice based on your complete medical history."
            
            return response

        except Exception as e:
            return f"Error generating response: {str(e)}"

    def get_medical_context(self, patient_id):
        """Get medical reports context for the patient"""
        try:
            reports = MedicalReport.objects.filter(patient_id=patient_id)
            context = "Patient Medical Reports:\n\n"
            
            for report in reports:
                context += f"Report Type: {report.get_report_type_display()}\n"
                context += f"Title: {report.title}\n"
                if report.extracted_text:
                    # Limit text to avoid context overflow
                    text_preview = report.extracted_text[:500] + "..." if len(report.extracted_text) > 500 else report.extracted_text
                    context += f"Content: {text_preview}\n"
                if report.summary:
                    context += f"Summary: {report.summary}\n"
                context += "-" * 50 + "\n"
            
            return context if context != "Patient Medical Reports:\n\n" else "No medical reports available."
            
        except Exception as e:
            return f"Error retrieving medical context: {str(e)}"

    def create_chat_session(self, patient):
        """Create a new chat session"""
        session_id = str(uuid.uuid4())
        return ChatSession.objects.create(
            patient=patient,
            session_id=session_id
        )

    def save_message(self, session, message_type, content):
        """Save chat message"""
        return ChatMessage.objects.create(
            session=session,
            message_type=message_type,
            content=content
        )


# Initialize Qwen service
qwen_service = QwenService()
