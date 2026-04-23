# Healthcare Portal App

A comprehensive healthcare application with React frontend and Django backend, featuring patient registration, medical report management, and AI-powered health assistance using Qwen LLM.

## Features

### Patient Management
- **Patient Registration**: Complete signup form with medical information
- **Secure Authentication**: Token-based authentication system
- **Profile Management**: Update personal and medical information

### Medical Reports
- **File Upload**: Support for PDF, DOC, DOCX, TXT, and image files
- **Text Extraction**: Automatic text extraction from uploaded documents
- **OCR Support**: Extract text from medical images
- **Report Organization**: Categorize and manage medical documents
- **Smart Summarization**: AI-powered analysis of medical reports

### AI Health Assistant
- **Qwen LLM Integration**: Advanced language model for medical Q&A
- **Context-Aware Responses**: AI uses patient's medical history for personalized answers
- **Chat Sessions**: Persistent conversation history
- **Medical Information Extraction**: Automatic extraction of key medical data

## Architecture

### Backend (Django)
- **Django REST Framework**: API endpoints for frontend communication
- **SQLite Database**: Patient data, reports, and chat sessions storage
- **File Processing**: Text extraction and OCR capabilities
- **Qwen Integration**: AI service for medical assistance

### Frontend (React)
- **Ant Design**: Modern UI components
- **React Router**: Client-side routing
- **Axios**: HTTP client for API communication
- **Responsive Design**: Mobile-friendly interface

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd healthcare-backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # Mac/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up database**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create superuser (optional)**
   ```bash
   python manage.py createsuperuser
   ```

6. **Run Django server**
   ```bash
   python manage.py runserver
   ```

   The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd healthcare-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start React app**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Patient registration
- `POST /api/auth/login/` - Patient login
- `POST /api/auth/logout/` - Patient logout
- `GET /api/profile/` - Get patient profile
- `PUT /api/profile/` - Update patient profile

### Medical Reports
- `GET /api/reports/` - Get all patient reports
- `POST /api/reports/upload/` - Upload medical report
- `GET /api/reports/<id>/` - Get specific report
- `DELETE /api/reports/<id>/` - Delete report

### Chat Service
- `GET /api/chat/sessions/` - Get chat sessions
- `POST /api/chat/sessions/create/` - Create new session
- `GET /api/chat/sessions/<id>/messages/` - Get session messages
- `POST /api/chat/sessions/<id>/send/` - Send message

## File Upload Support

### Supported Formats
- **Documents**: PDF, DOC, DOCX, TXT
- **Images**: JPG, JPEG, PNG, TIFF (with OCR)

### File Size Limit
- Maximum file size: 10MB

### Text Processing
- Automatic text extraction from documents
- OCR for image-based reports
- Medical information extraction and summarization

## AI Assistant Features

### Qwen LLM Integration
- Uses Qwen2.5-0.5B-Instruct model for efficient responses
- Context-aware responses based on patient medical history
- Medical disclaimer included in all responses

### Chat Features
- Persistent chat sessions
- Message history
- Real-time AI responses
- Medical context integration

## Security Features

- Token-based authentication
- CORS protection
- File upload validation
- Input sanitization
- SQL injection protection (Django ORM)

## Development Notes

### Environment Variables
For production, consider setting up environment variables for:
- `SECRET_KEY`: Django secret key
- `DEBUG`: Set to False in production
- `DATABASE_URL`: Production database connection

### Production Deployment
- Use PostgreSQL or MySQL for production database
- Configure proper file storage (AWS S3, etc.)
- Set up HTTPS
- Configure proper CORS settings
- Use production-ready web server (Gunicorn)

## Troubleshooting

### Common Issues

1. **Qwen Model Loading Issues**
   - Ensure sufficient system resources
   - Check internet connection for model download
   - Consider using smaller model if needed

2. **File Upload Problems**
   - Check file size limits
   - Verify supported file formats
   - Ensure proper file permissions

3. **CORS Issues**
   - Verify CORS settings in Django
   - Check frontend proxy configuration

4. **Database Issues**
   - Run migrations: `python manage.py migrate`
   - Clear database if needed: `python manage.py flush`

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## License

This project is for educational purposes. Ensure compliance with healthcare regulations when using in production.

## Support

For issues and questions:
- Check the troubleshooting section
- Review API documentation
- Create an issue in the repository

---

**Note**: This application handles sensitive medical data. Ensure proper security measures and compliance with healthcare regulations (HIPAA, GDPR, etc.) when deploying in production.
